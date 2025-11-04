from collections.abc import Generator
from typing import Annotated

import jwt
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer
from jwt.exceptions import InvalidTokenError
from pydantic import ValidationError
from sqlmodel import Session

from app.core import security
from app.core.config import settings
from app.core.db import engine
from app.core.windows_auth import get_windows_username
from app.models import TokenPayload, User

reusable_oauth2 = OAuth2PasswordBearer(
    tokenUrl=f"{settings.API_V1_STR}/login/access-token"
)


def get_db() -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_db)]
TokenDep = Annotated[str, Depends(reusable_oauth2)]


def get_current_user(session: SessionDep, token: TokenDep) -> User:
    try:
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[security.ALGORITHM]
        )
        token_data = TokenPayload(**payload)
    except (InvalidTokenError, ValidationError):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Could not validate credentials",
        )
    user = session.get(User, token_data.sub)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return user


def get_current_user_windows_auth(session: SessionDep, request: Request) -> User:
    """
    Get current user using Windows Authentication
    """
    try:
        username = get_windows_username(request)
        
        # Look up user in database by email/username
        # For Windows auth, we'll use the username as the email for simplicity
        # In a real implementation, you might need to map Windows users to app users
        from app import crud
        user = crud.get_user_by_email(session=session, email=username)
        
        # If user doesn't exist, create them (auto-provisioning)
        if not user:
            from app.models import UserCreate
            # Create a user with a random password since they'll be using Windows auth
            import secrets
            random_password = secrets.token_urlsafe(32)
            user_create = UserCreate(
                email=username,
                password=random_password,
                full_name=username,
                is_active=True
            )
            user = crud.create_user(session=session, user_create=user_create)
        
        if not user.is_active:
            raise HTTPException(status_code=400, detail="Inactive user")
            
        return user
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Windows authentication required",
            headers={"WWW-Authenticate": "Negotiate"},
        )


CurrentUser = Annotated[User, Depends(get_current_user)]
CurrentUserWindowsAuth = Annotated[User, Depends(get_current_user_windows_auth)]


def get_current_active_superuser(current_user: CurrentUser) -> User:
    if not current_user.is_superuser:
        raise HTTPException(
            status_code=403, detail="The user doesn't have enough privileges"
        )
    return current_user


def get_current_active_superuser_windows_auth(current_user: CurrentUserWindowsAuth) -> User:
    if not current_user.is_superuser:
        raise HTTPException(
            status_code=403, detail="The user doesn't have enough privileges"
        )
    return current_user


SuperUser = Annotated[User, Depends(get_current_active_superuser)]
SuperUserWindowsAuth = Annotated[User, Depends(get_current_active_superuser_windows_auth)]