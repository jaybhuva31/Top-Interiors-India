"""Main FastAPI entry point configuring routers, CORS, static uploads, and DB bootstrap."""

from contextlib import asynccontextmanager
import logging
from pathlib import Path
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.exc import SQLAlchemyError
from app.config import get_settings
from app.database import Base, SessionLocal, engine, verify_database_connection
from app.routers import (
    auth,
    dashboard,
    favorites,
    inquiries,
    listing,
    magazine,
    membership,
    meta,
    profile,
    referrals,
    reviews,
    rfqs,
    support_tickets,
    tenders,
    uploads,
)
from app.seed import seed_database

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("imi.api")
settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Verify MySQL connectivity, create missing tables, and seed initial metadata."""
    Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
    logger.info("Initializing MySQL connection: %s", settings.database_target_summary)

    try:
        verify_database_connection()
        Base.metadata.create_all(bind=engine)
        db = SessionLocal()
        try:
            seed_database(db)
        finally:
            db.close()
        logger.info("MySQL database verified and initialized successfully.")
    except SQLAlchemyError as exc:
        logger.error(
            "MySQL connection failed for %s: %s. Check DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME or DATABASE_URL.",
            settings.database_target_summary,
            exc.__class__.__name__,
        )
        raise

    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="Python FastAPI + MySQL backend for Top Interiors India.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_origin_regex=settings.CORS_ORIGIN_REGEX or None,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

upload_path = Path(settings.UPLOAD_DIR)
upload_path.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(upload_path)), name="uploads")

app.include_router(auth.router)
app.include_router(meta.router)
app.include_router(dashboard.router)
app.include_router(profile.router)
app.include_router(listing.router)
app.include_router(tenders.router)
app.include_router(rfqs.router)
app.include_router(inquiries.router)
app.include_router(reviews.router)
app.include_router(favorites.router)
app.include_router(referrals.router)
app.include_router(membership.router)
app.include_router(magazine.router)
app.include_router(support_tickets.router)
app.include_router(uploads.router)


@app.get("/api/health", tags=["Health"])
def health_check():
    """Health check endpoint verifying FastAPI and MySQL database connectivity."""
    try:
        verify_database_connection()
        return {
            "status": "ok",
            "service": settings.APP_NAME,
            "database": "connected",
            "target": settings.database_target_summary,
        }
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection failed: {exc.__class__.__name__}",
        )
