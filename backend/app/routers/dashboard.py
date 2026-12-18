"""Vendor dashboard statistics and recent activity powered by real database values."""

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import Inquiry, RFQApplication, Review, User, VendorListing

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return real listing analytics and recent activities for the current vendor."""
    listing = db.query(VendorListing).filter(VendorListing.user_id == current_user.id).first()
    if not listing:
        return {
            "has_listing": False,
            "stats": None,
            "recent_inquiries": [],
            "recent_reviews": [],
        }

    total_inquiries = (
        db.query(func.count(Inquiry.id))
        .filter(Inquiry.vendor_listing_id == listing.id)
        .scalar()
        or 0
    )
    new_inquiries = (
        db.query(func.count(Inquiry.id))
        .filter(Inquiry.vendor_listing_id == listing.id, Inquiry.status == "new")
        .scalar()
        or 0
    )
    total_reviews = (
        db.query(func.count(Review.id))
        .filter(Review.vendor_listing_id == listing.id)
        .scalar()
        or 0
    )
    avg_rating = (
        db.query(func.avg(Review.rating))
        .filter(Review.vendor_listing_id == listing.id)
        .scalar()
    )
    applied_tenders = (
        db.query(func.count(RFQApplication.id))
        .filter(RFQApplication.vendor_listing_id == listing.id)
        .scalar()
        or 0
    )

    recent_inquiries = (
        db.query(Inquiry)
        .filter(Inquiry.vendor_listing_id == listing.id)
        .order_by(Inquiry.created_at.desc())
        .limit(5)
        .all()
    )
    recent_reviews = (
        db.query(Review)
        .filter(Review.vendor_listing_id == listing.id)
        .order_by(Review.created_at.desc())
        .limit(5)
        .all()
    )

    return {
        "has_listing": True,
        "listing": {
            "id": listing.id,
            "company_name": listing.company_name,
            "listing_type": listing.listing_type,
            "city": listing.city,
            "state": listing.state,
            "is_published": listing.is_published,
            "membership_plan": current_user.membership_plan,
        },
        "stats": {
            "impressions": listing.views_count,
            "phone_calls": listing.calls_count,
            "whatsapp_leads": listing.whatsapp_count,
            "total_inquiries": total_inquiries,
            "new_inquiries": new_inquiries,
            "total_reviews": total_reviews,
            "average_rating": round(float(avg_rating), 1) if avg_rating is not None else 0.0,
            "applied_tenders": applied_tenders,
        },
        "recent_inquiries": [
            {
                "id": inq.id,
                "sender_name": inq.sender_name,
                "subject": inq.subject,
                "status": inq.status,
                "created_at": inq.created_at.isoformat(),
            }
            for inq in recent_inquiries
        ],
        "recent_reviews": [
            {
                "id": rev.id,
                "author_name": rev.author.full_name if rev.author else "User",
                "rating": rev.rating,
                "comment": rev.comment,
                "created_at": rev.created_at.isoformat(),
            }
            for rev in recent_reviews
        ],
    }
