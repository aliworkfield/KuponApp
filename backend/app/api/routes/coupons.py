import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import select

from app import crud
from app.api.deps import CurrentUser, SessionDep
from app.models import Coupon, CouponCreate, CouponPublic, CouponUpdate, CouponsPublic, Message

router = APIRouter(prefix="/coupons", tags=["coupons"])


@router.get("/", response_model=CouponsPublic)
def read_coupons(
    session: SessionDep, current_user: CurrentUser, skip: int = 0, limit: int = 100
) -> Any:
    """
    Retrieve coupons.
    """
    if current_user.is_superuser:
        count_statement = select(Coupon)
        count = session.exec(count_statement).count()
        statement = select(Coupon).offset(skip).limit(limit)
        coupons = session.exec(statement).all()
    else:
        count_statement = select(Coupon).where(Coupon.owner_id == current_user.id)
        count = session.exec(count_statement).count()
        statement = (
            select(Coupon)
            .where(Coupon.owner_id == current_user.id)
            .offset(skip)
            .limit(limit)
        )
        coupons = session.exec(statement).all()

    return CouponsPublic(data=coupons, count=count)


@router.post("/", response_model=CouponPublic)
def create_coupon(
    *, session: SessionDep, current_user: CurrentUser, coupon_in: CouponCreate
) -> Any:
    """
    Create new coupon.
    """
    # Check if coupon code already exists
    existing_coupon = crud.get_coupon_by_code(session=session, code=coupon_in.code)
    if existing_coupon:
        raise HTTPException(
            status_code=400,
            detail="The coupon with this code already exists in the system.",
        )
    
    coupon = crud.create_coupon(session=session, coupon_in=coupon_in, owner_id=current_user.id)
    return coupon


@router.get("/{id}", response_model=CouponPublic)
def read_coupon(
    *, session: SessionDep, current_user: CurrentUser, id: uuid.UUID
) -> Any:
    """
    Get coupon by ID.
    """
    coupon = crud.get_coupon(session=session, id=id)
    if not coupon:
        raise HTTPException(status_code=404, detail="Coupon not found")
    
    if not current_user.is_superuser and (coupon.owner_id != current_user.id):
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    return coupon


@router.put("/{id}", response_model=CouponPublic)
def update_coupon(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    id: uuid.UUID,
    coupon_in: CouponUpdate,
) -> Any:
    """
    Update a coupon.
    """
    coupon = crud.get_coupon(session=session, id=id)
    if not coupon:
        raise HTTPException(status_code=404, detail="Coupon not found")
    
    if not current_user.is_superuser and (coupon.owner_id != current_user.id):
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    coupon = crud.update_coupon(session=session, db_coupon=coupon, coupon_in=coupon_in)
    return coupon


@router.delete("/{id}")
def delete_coupon(
    *, session: SessionDep, current_user: CurrentUser, id: uuid.UUID
) -> Message:
    """
    Delete a coupon.
    """
    coupon = crud.get_coupon(session=session, id=id)
    if not coupon:
        raise HTTPException(status_code=404, detail="Coupon not found")
    
    if not current_user.is_superuser and (coupon.owner_id != current_user.id):
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    crud.delete_coupon(session=session, id=id)
    return Message(message="Coupon deleted successfully")