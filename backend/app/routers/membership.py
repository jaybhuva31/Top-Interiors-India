"""Vendor membership plans and upgrade endpoints."""

from datetime import datetime, timedelta, timezone
import secrets
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import MembershipOrder, User
from app.schemas import MembershipUpgradeRequest

router = APIRouter(prefix="/api/membership", tags=["Membership"])

PLANS = [
    {
        "key": "free",
        "name": "Free",
        "badge": "SELECTED PLAN",
        "original_price": 7999,
        "discount_label": "100% OFF",
        "price": 0,
        "billing_label": "Free / limited period",
        "included": [
            "Vendor Profile",
            "Category Listing",
            "Company Info",
            "Direct Inquiry Form",
            "Submit Quotation to Open Inquiry",
        ],
        "excluded": [
            "Direct Call / WhatsApp",
            "Product / Service Photos",
            "Priority Placement",
        ],
    },
    {
        "key": "professional",
        "name": "Professional",
        "badge": "MOST POPULAR",
        "original_price": 20000,
        "discount_label": "40% OFF",
        "price": 12000,
        "billing_label": "₹12,000/year",
        "included": [
            "Everything in Free",
            "Direct Call / WhatsApp",
            "Product / Service Photos (Up to 15 MB)",
            "Priority Placement",
        ],
        "excluded": [
            "Placement on Top (Highest Priority)",
            "Trusted Vendor Badge",
            "Social Media & Blog Feature",
        ],
    },
    {
        "key": "premium",
        "name": "Premium",
        "badge": "BEST VALUE",
        "original_price": 40000,
        "discount_label": "37.5% OFF",
        "price": 25000,
        "billing_label": "₹25,000/year",
        "included": [
            "Everything in Professional",
            "Placement on Top (Highest Priority)",
            "Trusted Vendor Badge",
            "Social Media Feature (1 post/reel)",
            "Website Feature (1 Blog post)",
        ],
        "excluded": [],
    },
]


@router.get("")
def get_membership_info(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return current membership plan, available tiers, and payment history."""
    orders = (
        db.query(MembershipOrder)
        .filter(MembershipOrder.user_id == current_user.id)
        .order_by(MembershipOrder.created_at.desc())
        .all()
    )
    return {
        "current_plan": current_user.membership_plan,
        "expires_at": current_user.membership_expires_at.isoformat() if current_user.membership_expires_at else None,
        "plans": PLANS,
        "orders": [
            {
                "id": o.id,
                "plan_key": o.plan_key,
                "amount": float(o.amount),
                "payment_status": o.payment_status,
                "transaction_ref": o.transaction_ref,
                "valid_until": o.valid_until.isoformat(),
                "created_at": o.created_at.isoformat(),
            }
            for o in orders
        ],
    }


@router.post("/upgrade", status_code=status.HTTP_201_CREATED)
def upgrade_membership(
    payload: MembershipUpgradeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Upgrade or switch the vendor's membership plan and record the 365-day order."""
    plan_map = {p["key"]: p for p in PLANS}
    chosen = plan_map[payload.plan_key]
    valid_until = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(days=365)

    current_user.membership_plan = chosen["key"]
    current_user.membership_expires_at = valid_until if chosen["key"] != "free" else None

    order = MembershipOrder(
        user_id=current_user.id,
        plan_key=chosen["key"],
        amount=chosen["price"],
        payment_status="paid",
        transaction_ref=f"PAY-{secrets.token_hex(4).upper()}",
        valid_until=valid_until,
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    return {
        "current_plan": current_user.membership_plan,
        "valid_until": valid_until.isoformat(),
        "transaction_ref": order.transaction_ref,
        "message": f"Membership updated to {chosen['name']} plan.",
    }
