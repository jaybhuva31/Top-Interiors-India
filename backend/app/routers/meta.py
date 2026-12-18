"""Metadata endpoints: categories, Indian states/cities, brands/tags, and live search."""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import Category, CategoryRequest, User, VendorListing
from app.schemas import CategoryRequestCreate
from app.seed import INDIAN_STATES_CITIES, POPULAR_BRANDS, POPULAR_TAGS

router = APIRouter(prefix="/api/meta", tags=["Metadata"])


@router.get("/categories")
def list_categories(db: Session = Depends(get_db)):
    """Return all active vendor categories."""
    categories = db.query(Category).filter(Category.is_active.is_(True)).order_by(Category.name.asc()).all()
    return [
        {"id": c.id, "name": c.name, "slug": c.slug, "group_name": c.group_name}
        for c in categories
    ]


@router.get("/locations")
def list_locations():
    """Return supported Indian states and cities mapping."""
    return {
        "states": sorted(INDIAN_STATES_CITIES.keys()),
        "cities_by_state": INDIAN_STATES_CITIES,
    }


@router.get("/options")
def list_listing_options():
    """Return preset brands and tags for the Manage Listing form."""
    return {"brands": POPULAR_BRANDS, "tags": POPULAR_TAGS}


@router.post("/category-requests", status_code=status.HTTP_201_CREATED)
def submit_category_request(
    payload: CategoryRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Save a user's request for a new vendor category."""
    req = CategoryRequest(
        user_id=current_user.id,
        requested_name=payload.requested_name.strip(),
        reason=payload.reason.strip(),
        status="pending",
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return {
        "id": req.id,
        "requested_name": req.requested_name,
        "status": req.status,
        "message": "Category request submitted for admin review.",
    }


@router.get("/search-suggestions")
def search_suggestions(q: str = Query(default="", max_length=100), db: Session = Depends(get_db)):
    """Return grouped autocomplete suggestions for Header 'Search Listings'."""
    term = q.strip().lower()
    categories = db.query(Category).filter(Category.is_active.is_(True)).all()
    all_cities = sorted({city for cities in INDIAN_STATES_CITIES.values() for city in cities})

    matched_cats = [
        {"id": c.id, "name": c.name}
        for c in categories
        if not term or term in c.name.lower()
    ][:5]

    matched_cities = [
        {"name": city}
        for city in all_cities
        if not term or term in city.lower()
    ][:5]

    listing_query = db.query(VendorListing).filter(VendorListing.is_published.is_(True))
    if term:
        listing_query = listing_query.filter(VendorListing.company_name.ilike(f"%{term}%"))
    matched_vendors = [
        {"id": v.id, "company_name": v.company_name, "city": v.city}
        for v in listing_query.limit(4).all()
    ]

    return {
        "categories": matched_cats,
        "cities": matched_cities,
        "vendors": matched_vendors,
    }
