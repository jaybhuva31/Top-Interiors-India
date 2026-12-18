"""My Favorites bookmarking endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import Favorite, Review, User, VendorListing

router = APIRouter(prefix="/api/favorites", tags=["Favorites"])


@router.get("")
def list_favorites(
    state: str = Query(default=""),
    city: str = Query(default=""),
    category_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return bookmarked vendor listings filtered by State, City, and Category."""
    query = (
        db.query(Favorite)
        .join(VendorListing)
        .filter(Favorite.user_id == current_user.id)
    )
    if state.strip():
        query = query.filter(VendorListing.state == state.strip())
    if city.strip():
        query = query.filter(VendorListing.city == city.strip())
    if category_id:
        query = query.filter(VendorListing.category_id == category_id)

    favs = query.order_by(Favorite.created_at.desc()).all()
    items = []
    for f in favs:
        v = f.vendor_listing
        agg = (
            db.query(func.avg(Review.rating), func.count(Review.id))
            .filter(Review.vendor_listing_id == v.id)
            .first()
        )
        items.append(
            {
                "id": v.id,
                "company_name": v.company_name,
                "category_name": v.category.name if v.category else "General",
                "city": v.city,
                "state": v.state,
                "area": v.area,
                "logo_url": v.logo_url,
                "banner_url": v.banner_url,
                "about": v.about,
                "contact_no": v.contact_no,
                "is_demo": v.is_demo,
                "avg_rating": round(float(agg[0] or 0.0), 1),
                "review_count": agg[1] or 0,
            }
        )
    return {"count": len(items), "items": items}


@router.post("/{listing_id}", status_code=status.HTTP_201_CREATED)
def add_favorite(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Bookmark a vendor listing."""
    listing = db.query(VendorListing).filter(VendorListing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vendor listing not found.")

    existing = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id, Favorite.vendor_listing_id == listing_id)
        .first()
    )
    if existing:
        return {"favorited": True, "message": "Already in favorites."}

    db.add(Favorite(user_id=current_user.id, vendor_listing_id=listing_id))
    db.commit()
    return {"favorited": True, "message": "Added to My Favorites."}


@router.delete("/{listing_id}")
def remove_favorite(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Remove a vendor listing from favorites."""
    fav = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id, Favorite.vendor_listing_id == listing_id)
        .first()
    )
    if not fav:
        return {"favorited": False, "message": "Not in favorites."}
    db.delete(fav)
    db.commit()
    return {"favorited": False, "message": "Removed from My Favorites."}
