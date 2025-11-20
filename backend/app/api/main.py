# app/api/main.py
from fastapi import APIRouter
from app.api.routes import coupons, items, login, private, users, utils
from app.core.config import settings

api_router = APIRouter()

api_prefix = "/api/v1"

api_router.include_router(login.router, prefix=api_prefix, tags=["login"])
api_router.include_router(users.router, prefix=api_prefix, tags=["users"])
api_router.include_router(utils.router, prefix=api_prefix, tags=["utils"])
api_router.include_router(items.router, prefix=api_prefix, tags=["items"])
api_router.include_router(coupons.router, prefix=api_prefix, tags=["coupons"])

# optional private routes in local
if settings.ENVIRONMENT == "local":
    api_router.include_router(private.router, prefix=api_prefix, tags=["private"])
