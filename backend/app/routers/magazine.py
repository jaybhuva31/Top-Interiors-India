"""TII Magazine subscription, single issue ordering, and payment history endpoints."""

import secrets
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import MagazineOrder, User
from app.schemas import MagazineOrderRequest

router = APIRouter(prefix="/api/magazine", tags=["Magazine"])


@router.get("")
def get_magazine_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return active magazine subscriptions/orders and payment history."""
    orders = (
        db.query(MagazineOrder)
        .filter(MagazineOrder.user_id == current_user.id)
        .order_by(MagazineOrder.created_at.desc())
        .all()
    )
    serialized = [
        {
            "id": o.id,
            "plan_type": o.plan_type,
            "edition_label": o.edition_label,
            "amount": float(o.amount),
            "payment_status": o.payment_status,
            "transaction_ref": o.transaction_ref,
            "created_at": o.created_at.isoformat(),
        }
        for o in orders
    ]
    return {"orders": serialized}


@router.post("/order", status_code=status.HTTP_201_CREATED)
def create_magazine_order(
    payload: MagazineOrderRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a yearly print subscription or single-issue magazine order."""
    amount = 999.0 if payload.plan_type == "yearly" else 399.0
    edition = "Yearly Print Subscription (4 Editions)" if payload.plan_type == "yearly" else payload.edition_label

    order = MagazineOrder(
        user_id=current_user.id,
        plan_type=payload.plan_type,
        edition_label=edition,
        amount=amount,
        payment_status="paid",
        transaction_ref=f"MAG-{secrets.token_hex(4).upper()}",
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    return {
        "order": {
            "id": order.id,
            "plan_type": order.plan_type,
            "edition_label": order.edition_label,
            "amount": float(order.amount),
            "payment_status": order.payment_status,
            "transaction_ref": order.transaction_ref,
            "created_at": order.created_at.isoformat(),
        },
        "message": f"Order confirmed ({order.transaction_ref}).",
    }
