"""Main FastAPI entry point configuring routers, CORS, static uploads, and DB bootstrap."""

from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from app.config import get_settings
from app.database import Base, SessionLocal, engine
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

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Ensure upload directory exists, create tables, and seed initial metadata."""
    Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="Python FastAPI + MySQL backend recreating the Top Interiors India Vendor Dashboard.",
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
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"status": "ok", "service": settings.APP_NAME, "database": "connected"}
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection failed: {exc}",
        )
