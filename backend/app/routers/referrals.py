"""Referral program statistics and shareable referral link endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import User, VendorListing

router = APIRouter(prefix="/api/referrals", tags=["Referrals"])


@router.get("")
def get_referral_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return the user's unique referral code and real referral conversion counts."""
    referred_users = db.query(User).filter(User.referred_by_user_id == current_user.id).all()
    referred_ids = [u.id for u in referred_users]

    listings_created = 0
    paid_memberships = 0
    if referred_ids:
        listings_created = (
            db.query(VendorListing)
            .filter(VendorListing.user_id.in_(referred_ids))
            .count()
        )
        paid_memberships = sum(1 for u in referred_users if u.membership_plan in ("professional", "premium"))

    return {
        "referral_code": current_user.referral_code,
        "accounts_referred": len(referred_users),
        "listings_created": listings_created,
        "paid_memberships": paid_memberships,
    }
