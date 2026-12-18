"""Vendor listing CRUD (Manage Listing) and public Vendor Directory endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user, get_optional_user
from app.models import Category, Favorite, Review, User, VendorListing
from app.schemas import VendorListingPayload

router = APIRouter(prefix="/api", tags=["Vendor Listings"])


def _serialize_listing(listing: VendorListing, is_favorited: bool = False, avg_rating: float = 0.0, review_count: int = 0) -> dict:
    return {
        "id": listing.id,
        "user_id": listing.user_id,
        "listing_type": listing.listing_type,
        "company_name": listing.company_name,
        "gstin": listing.gstin,
        "established_since": listing.established_since,
        "parent_company": listing.parent_company,
        "legal_doc_url": listing.legal_doc_url,
        "logo_url": listing.logo_url,
        "banner_url": listing.banner_url,
        "gallery_urls": listing.gallery_urls or [],
        "about": listing.about,
        "contact_no": listing.contact_no,
        "email": listing.email,
        "address": listing.address,
        "state": listing.state,
        "city": listing.city,
        "area": listing.area,
        "zipcode": listing.zipcode,
        "website": listing.website,
        "category_id": listing.category_id,
        "category_name": listing.category.name if listing.category else None,
        "brands": listing.brands or [],
        "tags": listing.tags or [],
        "business_hours": listing.business_hours or {},
        "social_links": listing.social_links or {},
        "is_published": listing.is_published,
        "is_demo": listing.is_demo,
        "membership_plan": listing.user.membership_plan if listing.user else "free",
        "owner_role": listing.user.role if listing.user else "Vendor/Supplier",
        "views_count": listing.views_count,
        "calls_count": listing.calls_count,
        "whatsapp_count": listing.whatsapp_count,
        "is_favorited": is_favorited,
        "avg_rating": round(float(avg_rating), 1),
        "review_count": review_count,
        "created_at": listing.created_at.isoformat(),
        "updated_at": listing.updated_at.isoformat(),
    }


@router.get("/listing/me")
def get_my_listing(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return the authenticated vendor's own listing, or null if not yet created."""
    listing = db.query(VendorListing).filter(VendorListing.user_id == current_user.id).first()
    if not listing:
        return {"listing": None}
    return {"listing": _serialize_listing(listing)}


@router.post("/listing", status_code=status.HTTP_201_CREATED)
def create_my_listing(
    payload: VendorListingPayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create the current user's vendor listing."""
    if db.query(VendorListing).filter(VendorListing.user_id == current_user.id).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="You already have a vendor listing. Use update instead.",
        )

    cat = db.query(Category).filter(Category.id == payload.category_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Selected category does not exist.")

    gallery = payload.gallery_urls if current_user.membership_plan in ("professional", "premium") else []

    listing = VendorListing(
        user_id=current_user.id,
        listing_type=payload.listing_type,
        company_name=payload.company_name.strip(),
        gstin=payload.gstin.strip() if payload.gstin else None,
        established_since=payload.established_since,
        parent_company=payload.parent_company.strip() if payload.parent_company else None,
        legal_doc_url=payload.legal_doc_url,
        logo_url=payload.logo_url,
        banner_url=payload.banner_url,
        gallery_urls=gallery,
        about=payload.about.strip(),
        contact_no=payload.contact_no.strip(),
        email=payload.email.strip().lower(),
        address=payload.address.strip(),
        state=payload.state.strip(),
        city=payload.city.strip(),
        area=payload.area.strip(),
        zipcode=payload.zipcode.strip(),
        website=payload.website.strip() if payload.website else None,
        category_id=payload.category_id,
        brands=payload.brands,
        tags=payload.tags,
        business_hours=payload.business_hours,
        social_links=payload.social_links,
        is_published=payload.is_published,
        is_demo=False,
    )
    db.add(listing)
    db.commit()
    db.refresh(listing)
    return {"listing": _serialize_listing(listing), "message": "Vendor listing created successfully."}


@router.put("/listing")
def update_my_listing(
    payload: VendorListingPayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update the authenticated vendor's existing listing."""
    listing = db.query(VendorListing).filter(VendorListing.user_id == current_user.id).first()
    if not listing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vendor listing not found.")

    listing.listing_type = payload.listing_type
    listing.company_name = payload.company_name.strip()
    listing.gstin = payload.gstin.strip() if payload.gstin else None
    listing.established_since = payload.established_since
    listing.parent_company = payload.parent_company.strip() if payload.parent_company else None
    listing.legal_doc_url = payload.legal_doc_url
    listing.logo_url = payload.logo_url
    listing.banner_url = payload.banner_url
    if current_user.membership_plan in ("professional", "premium"):
        listing.gallery_urls = payload.gallery_urls
    listing.about = payload.about.strip()
    listing.contact_no = payload.contact_no.strip()
    listing.email = payload.email.strip().lower()
    listing.address = payload.address.strip()
    listing.state = payload.state.strip()
    listing.city = payload.city.strip()
    listing.area = payload.area.strip()
    listing.zipcode = payload.zipcode.strip()
    listing.website = payload.website.strip() if payload.website else None
    listing.category_id = payload.category_id
    listing.brands = payload.brands
    listing.tags = payload.tags
    listing.business_hours = payload.business_hours
    listing.social_links = payload.social_links
    listing.is_published = payload.is_published

    db.commit()
    db.refresh(listing)
    return {"listing": _serialize_listing(listing), "message": "Vendor listing updated successfully."}


@router.delete("/listing")
def delete_my_listing(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete the current user's vendor listing."""
    listing = db.query(VendorListing).filter(VendorListing.user_id == current_user.id).first()
    if not listing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vendor listing not found.")
    db.delete(listing)
    db.commit()
    return {"message": "Vendor listing deleted."}


@router.get("/listings")
def browse_listings(
    state: str = Query(default=""),
    city: str = Query(default=""),
    category_id: int | None = Query(default=None),
    q: str = Query(default=""),
    role: str = Query(default=""),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Search and paginate published vendor/architect directory listings."""
    query = db.query(VendorListing).join(User).filter(VendorListing.is_published.is_(True))
    if state.strip():
        query = query.filter(VendorListing.state == state.strip())
    if city.strip():
        normalized_city = "Bengaluru" if city.strip().lower() == "bangalore" else city.strip()
        query = query.filter(VendorListing.city == normalized_city)
    if category_id:
        query = query.filter(VendorListing.category_id == category_id)
    if role.strip():
        query = query.filter(User.role == role.strip())
    if q.strip():
        pattern = f"%{q.strip()}%"
        query = query.filter(
            (VendorListing.company_name.ilike(pattern))
            | (VendorListing.about.ilike(pattern))
            | (VendorListing.city.ilike(pattern))
        )

    total = query.count()
    items = (
        query.order_by(VendorListing.is_demo.asc(), VendorListing.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    fav_ids = set()
    if current_user:
        fav_ids = {
            f.vendor_listing_id
            for f in db.query(Favorite).filter(Favorite.user_id == current_user.id).all()
        }

    results = []
    for item in items:
        agg = (
            db.query(func.avg(Review.rating), func.count(Review.id))
            .filter(Review.vendor_listing_id == item.id)
            .first()
        )
        avg_r, cnt_r = (agg[0] or 0.0), (agg[1] or 0)
        results.append(_serialize_listing(item, item.id in fav_ids, avg_r, cnt_r))

    return {"total": total, "page": page, "page_size": page_size, "items": results}


@router.get("/listings/{listing_id}")
def get_listing_detail(
    listing_id: int,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Fetch a single published listing and increment view impression count."""
    listing = db.query(VendorListing).filter(VendorListing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Listing not found.")

    if not current_user or current_user.id != listing.user_id:
        listing.views_count += 1
        db.commit()
        db.refresh(listing)

    is_fav = False
    if current_user:
        is_fav = (
            db.query(Favorite)
            .filter(Favorite.user_id == current_user.id, Favorite.vendor_listing_id == listing.id)
            .first()
            is not None
        )

    agg = (
        db.query(func.avg(Review.rating), func.count(Review.id))
        .filter(Review.vendor_listing_id == listing.id)
        .first()
    )
    return _serialize_listing(listing, is_fav, agg[0] or 0.0, agg[1] or 0)


@router.post("/listings/{listing_id}/track-contact")
def track_contact_action(
    listing_id: int,
    channel: str = Query(..., pattern="^(call|whatsapp)$"),
    db: Session = Depends(get_db),
):
    """Record a phone call or WhatsApp click on a vendor listing."""
    listing = db.query(VendorListing).filter(VendorListing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Listing not found.")
    if channel == "call":
        listing.calls_count += 1
    else:
        listing.whatsapp_count += 1
    db.commit()
    return {"calls_count": listing.calls_count, "whatsapp_count": listing.whatsapp_count}
