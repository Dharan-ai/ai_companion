from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import get_settings

settings = get_settings()

# Supabase (and most providers) hand you a plain "postgresql://" string. SQLAlchemy needs
# to know which driver to use for it -- we use psycopg (v3), which has far more reliable
# prebuilt binary wheels across platforms than the older psycopg2-binary.
db_url = settings.database_url
if db_url.startswith("postgresql://"):
    db_url = db_url.replace("postgresql://", "postgresql+psycopg://", 1)

connect_args = {"check_same_thread": False} if db_url.startswith("sqlite") else {}

engine = create_engine(db_url, connect_args=connect_args, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_all_tables():
    from app import db_models  # noqa: F401 -- ensure models are registered on Base
    Base.metadata.create_all(bind=engine)
