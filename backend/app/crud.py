import uuid
from typing import Any

from sqlmodel import Session, select

from app.core.security import get_password_hash, verify_password
from app.models import Coupon, CouponCreate, CouponUpdate, Item, ItemCreate, User, UserCreate, UserUpdate


def create_user(*, session: Session, user_create: UserCreate) -> User:
    db_obj = User.model_validate(
        user_create, update={"hashed_password": get_password_hash(user_create.password)}
    )
    session.add(db_obj)
    session.commit()
    session.refresh(db_obj)
    return db_obj


def update_user(*, session: Session, db_user: User, user_in: UserUpdate) -> Any:
    user_data = user_in.model_dump(exclude_unset=True)
    extra_data = {}
    if "password" in user_data:
        password = user_data["password"]
        hashed_password = get_password_hash(password)
        extra_data["hashed_password"] = hashed_password
    db_user.sqlmodel_update(user_data, update=extra_data)
    session.add(db_user)
    session.commit()
    session.refresh(db_user)
    return db_user


def get_user_by_email(*, session: Session, email: str) -> User | None:
    statement = select(User).where(User.email == email)
    session_user = session.exec(statement).first()
    return session_user


def authenticate(*, session: Session, email: str, password: str) -> User | None:
    db_user = get_user_by_email(session=session, email=email)
    if not db_user:
        return None
    if not verify_password(password, db_user.hashed_password):
        return None
    return db_user


def create_item(*, session: Session, item_in: ItemCreate, owner_id: uuid.UUID) -> Item:
    db_item = Item.model_validate(item_in, update={"owner_id": owner_id})
    session.add(db_item)
    session.commit()
    session.refresh(db_item)
    return db_item


# Coupon CRUD operations
def create_coupon(*, session: Session, coupon_in: CouponCreate, owner_id: uuid.UUID) -> Coupon:
    db_coupon = Coupon.model_validate(coupon_in, update={"owner_id": owner_id})
    session.add(db_coupon)
    session.commit()
    session.refresh(db_coupon)
    return db_coupon


def get_coupon(*, session: Session, id: uuid.UUID) -> Coupon | None:
    return session.get(Coupon, id)


def get_coupon_by_code(*, session: Session, code: str) -> Coupon | None:
    statement = select(Coupon).where(Coupon.code == code)
    return session.exec(statement).first()


def get_coupons(*, session: Session, skip: int = 0, limit: int = 100) -> list[Coupon]:
    statement = select(Coupon).offset(skip).limit(limit)
    return session.exec(statement).all()


def update_coupon(*, session: Session, db_coupon: Coupon, coupon_in: CouponUpdate) -> Coupon:
    coupon_data = coupon_in.model_dump(exclude_unset=True)
    db_coupon.sqlmodel_update(coupon_data)
    session.add(db_coupon)
    session.commit()
    session.refresh(db_coupon)
    return db_coupon


def delete_coupon(*, session: Session, id: uuid.UUID) -> None:
    coupon = session.get(Coupon, id)
    if coupon:
        session.delete(coupon)
        session.commit()