from sqlmodel import SQLModel, Session, create_engine, select
from app.core.config import settings
from app.models import User, UserCreate
from app import crud
from sqlalchemy import text

engine = create_engine(
    str(settings.SQLALCHEMY_DATABASE_URI),
    echo=False,
    pool_pre_ping=True,
)

# --- Optional connection test ---
with engine.connect() as conn:
    print("✅ Database connected:", conn.execute(text("SELECT 1")).scalar())

def init_db(session: Session) -> None:
    # Tables should be created via Alembic migrations
    user = session.exec(
        select(User).where(User.email == settings.FIRST_SUPERUSER)
    ).first()
    if not user:
        user_in = UserCreate(
            email=settings.FIRST_SUPERUSER,
            password=settings.FIRST_SUPERUSER_PASSWORD,
            is_superuser=True,
        )
        user = crud.create_user(session=session, user_create=user_in)

def get_session():
    """Yield a SQLModel Session for dependency injection."""
    with Session(engine) as session:
        yield session
