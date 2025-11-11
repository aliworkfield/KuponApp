from datetime import datetime, timedelta
from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import HTMLResponse
from fastapi.security import OAuth2PasswordRequestForm



import os       #####
import getpass
from datetime import datetime
from fastapi import APIRouter, Depends
from sqlmodel import Session, select
from app.models import User
from app.core.db import get_session

from app import crud
from app.api.deps import CurrentUser, CurrentUserWindowsAuth, SessionDep
from app.core import security
from app.core.config import settings
from app.core.security import get_password_hash, create_access_token
from app.models import Message, NewPassword, Token, User, UserPublic
from app.utils import (
    generate_password_reset_token,
    generate_reset_password_email,
    send_email,
    verify_password_reset_token,
)

router = APIRouter(tags=["login"])


@router.post("/login/access-token")
def login_access_token(
    session: SessionDep, form_data: Annotated[OAuth2PasswordRequestForm, Depends()]
) -> Token:
    """
    OAuth2 compatible token login, get an access token for future requests
    """
    user = crud.authenticate(
        session=session, email=form_data.username, password=form_data.password
    )
    if not user:
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    elif not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return Token(
        access_token=security.create_access_token(
            user.id, expires_delta=access_token_expires
        )
    )


@router.get("/login/windows-auth")
def login_windows_auth(
    current_user: CurrentUserWindowsAuth
) -> Token:
    """
    Windows Authentication login, get an access token for future requests
    """
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return Token(
        access_token=security.create_access_token(
            current_user.id, expires_delta=access_token_expires
        )
    )


@router.post("/login/test-token", response_model=UserPublic)
def test_token(current_user: CurrentUser) -> Any:
    """
    Test access token
    """
    return current_user


@router.post("/password-recovery/{email}")
def recover_password(email: str, session: SessionDep) -> Message:
    """
    Password Recovery
    """
    user = crud.get_user_by_email(session=session, email=email)

    if not user:
        raise HTTPException(
            status_code=404,
            detail="The user with this email does not exist in the system.",
        )
    password_reset_token = generate_password_reset_token(email=email)
    email_data = generate_reset_password_email(
        email_to=user.email, email=email, token=password_reset_token
    )
    send_email(
        email_to=user.email,
        subject=email_data.subject,
        html_content=email_data.html_content,
    )
    return Message(message="Password recovery email sent")


@router.post("/reset-password/")
def reset_password(session: SessionDep, body: NewPassword) -> Message:
    """
    Reset password
    """
    email = verify_password_reset_token(token=body.token)
    if not email:
        raise HTTPException(status_code=400, detail="Invalid token")
    user = crud.get_user_by_email(session=session, email=email)
    if not user:
        raise HTTPException(
            status_code=404,
            detail="The user with this email does not exist in the system.",
        )
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    hashed_password = get_password_hash(body.new_password)
    user.hashed_password = hashed_password
    session.add(user)
    session.commit()
    return Message(message="Password updated successfully")



@router.get("/api/test/pingT")
async def ping():
    """Simple test endpoint"""
    return {"message": "Backend is alive!  YENİ"}

@router.get("/api/test/user")
async def get_windows_user(request: Request):
    """
    Returns the current Windows user running the backend process.
    """
    try:
        # Try different methods to get username depending on the environment
        username = (
            os.getenv("USERNAME")
            or os.getenv("USER")
            or getpass.getuser()
            or "UnknownUser"
        )
        domain = os.getenv("USERDOMAIN", "LocalMachine")
        return {"domain": domain, "username": username, "full": f"{domain}\\{username}"}
    except Exception as e:
        return {"error": str(e)}
    

    
    # ------------------------

@router.get("/login/window")
async def login_windows(db: Session = Depends(get_session)):
    print("[1] Route entered")

    username = os.getenv("USERNAME") or getpass.getuser()
    domain = os.getenv("USERDOMAIN", "LocalMachine")
    print(f"[2] User detected: {domain}\\{username}")

    print("[3] Running query...")
    stmt = select(User).where(User.username == username)
    user = db.exec(stmt).first()
    print(f"[4] Query complete. User found: {bool(user)}")

    if not user:
        print("[5] Creating new user...")
        user = User(
            email=f"{username}@{domain}.local",
            hashed_password="windows_auth",
            domain=domain,
            username=username,
            full_name=username,
            is_active=True,
            is_superuser=False,
            role="user",
            last_login=datetime.utcnow(),
        )
        db.add(user)
        print("[6] Before commit...")
        db.commit()
        print("[7] Commit done, refreshing...")
        db.refresh(user)
        print("[8] User created.")
    else:
        print("[9] Updating existing user...")
        user.last_login = datetime.utcnow()
        db.add(user)
        db.commit()
        db.refresh(user)
        print("[10] User updated.")

    # ✅ Create JWT token (same as normal login)
    access_token_expires = timedelta(minutes=60)
    access_token = create_access_token(
        subject=str(user.id),
        expires_delta=access_token_expires,
    )

    print("[11] Returning JWT response...")
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": str(user.id),
            "domain": user.domain,
            "username": user.username,
            "full_name": user.full_name,
            "role": user.role,
            "last_login": user.last_login,
        },
    }
