"""SQLAlchemy engine, session factory, and declarative base."""

import ssl
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker
from app.config import get_settings

settings = get_settings()

connect_args = {"connect_timeout": 10}
if settings.effective_db_ssl:
    if settings.DB_SSL_CA and settings.DB_SSL_CA.strip().startswith("-----BEGIN"):
        ctx = ssl.create_default_context()
        ctx.load_verify_locations(cadata=settings.DB_SSL_CA)
        connect_args["ssl"] = ctx
    elif settings.DB_SSL_CA:
        connect_args["ssl"] = {"ca": settings.DB_SSL_CA}
    else:
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        connect_args["ssl"] = ctx

engine = create_engine(
    settings.sqlalchemy_database_uri,
    connect_args=connect_args,
    pool_pre_ping=True,
    pool_recycle=1800,
    pool_size=5,
    max_overflow=10,
    echo=False,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def verify_database_connection() -> None:
    """Execute a lightweight query to verify MySQL reachability."""
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))


def get_db():
    """Yield a scoped database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
