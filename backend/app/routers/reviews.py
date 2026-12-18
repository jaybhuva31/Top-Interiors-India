"""Business reviews (received & sent) and vendor replies."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import Review, User, VendorListing
from app.schemas import ReviewCreateRequest, ReviewReplyRequest

router = APIRouter(prefix="/api/reviews", tags=["Reviews"])


def _serialize_review(review: Review) -> dict:
    return {
        "id": review.id,
        "vendor_listing_id": review.vendor_listing_id,
        "vendor_name": review.vendor_listing.company_name if review.vendor_listing else "Vendor",
        "author_name": review.author.full_name if review.author else "User",
        "rating": review.rating,
        "comment": review.comment,
        "vendor_reply": review.vendor_reply,
        "created_at": review.created_at.isoformat(),
    }


@router.get("/received")
def list_received_reviews(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List reviews received on the current user's vendor listing."""
    listing = db.query(VendorListing).filter(VendorListing.user_id == current_user.id).first()
    if not listing:
        return {"items": []}
    rows = (
        db.query(Review)
        .filter(Review.vendor_listing_id == listing.id)
        .order_by(Review.created_at.desc())
        .all()
    )
    return {"items": [_serialize_review(r) for r in rows]}


@router.get("/sent")
def list_sent_reviews(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List reviews written by the current user."""
    rows = (
        db.query(Review)
        .filter(Review.author_user_id == current_user.id)
        .order_by(Review.created_at.desc())
        .all()
    )
    return {"items": [_serialize_review(r) for r in rows]}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_review(
    payload: ReviewCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Submit a review for a vendor listing."""
    listing = db.query(VendorListing).filter(VendorListing.id == payload.vendor_listing_id).first()
    if not listing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vendor listing not found.")
    if listing.user_id == current_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You cannot review your own listing.")

    review = Review(
        vendor_listing_id=listing.id,
        author_user_id=current_user.id,
        rating=payload.rating,
        comment=payload.comment.strip(),
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return {"review": _serialize_review(review), "message": "Review submitted."}


@router.put("/{review_id}/reply")
def reply_to_review(
    review_id: int,
    payload: ReviewReplyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Add or update the vendor owner's reply to a received review."""
    listing = db.query(VendorListing).filter(VendorListing.user_id == current_user.id).first()
    if not listing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Listing not found.")

    review = (
        db.query(Review)
        .filter(Review.id == review_id, Review.vendor_listing_id == listing.id)
        .first()
    )
    if not review:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review not found.")

    review.vendor_reply = payload.vendor_reply.strip()
    db.commit()
    db.refresh(review)
    return {"review": _serialize_review(review), "message": "Reply saved."}
