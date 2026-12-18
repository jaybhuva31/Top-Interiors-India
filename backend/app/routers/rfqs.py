"""Get Quotation (RFQ) creation, active quotes, and history endpoints."""

import secrets
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import Category, RFQ, User
from app.schemas import RFQCreateRequest, RFQStatusUpdate

router = APIRouter(prefix="/api/rfqs", tags=["Get Quotation (RFQ)"])


def _serialize_own_rfq(rfq: RFQ) -> dict:
    return {
        "id": rfq.id,
        "rfq_number": rfq.rfq_number,
        "category_id": rfq.category_id,
        "category_name": rfq.category.name if rfq.category else "General",
        "scope_of_work": rfq.scope_of_work,
        "city": rfq.city,
        "state": rfq.state,
        "delivery_address": rfq.delivery_address,
        "pincode": rfq.pincode,
        "estimated_budget": float(rfq.estimated_budget),
        "apply_till": rfq.apply_till.isoformat(),
        "delivery_date": rfq.delivery_date.isoformat(),
        "attachments": rfq.attachments or [],
        "status": rfq.status,
        "applications_count": len(rfq.applications),
        "applications": [
            {
                "id": a.id,
                "vendor_name": a.vendor_listing.company_name if a.vendor_listing else "Vendor",
                "quoted_amount": float(a.quoted_amount),
                "proposal_note": a.proposal_note,
                "status": a.status,
                "created_at": a.created_at.isoformat(),
            }
            for a in rfq.applications
        ],
        "created_at": rfq.created_at.isoformat(),
    }


@router.get("")
def list_my_rfqs(
    tab: str = Query(default="active", pattern="^(active|history)$"),
    status_filter: str = Query(default="all", pattern="^(all|action_pending|winner|cancelled|open)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List RFQs created by the current user for Active quotes or History tabs."""
    query = db.query(RFQ).filter(RFQ.requester_user_id == current_user.id)
    if tab == "active":
        query = query.filter(RFQ.status.in_(["open", "action_pending"]))
    elif status_filter != "all":
        query = query.filter(RFQ.status == status_filter)

    rfqs = query.order_by(RFQ.created_at.desc()).all()
    return {"items": [_serialize_own_rfq(r) for r in rfqs]}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_rfq(
    payload: RFQCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Publish a new quotation request (RFQ)."""
    cat = db.query(Category).filter(Category.id == payload.category_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid business category.")
    if payload.delivery_date < payload.apply_till:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Delivery date cannot be earlier than the Vendor Apply Till date.",
        )

    rfq = RFQ(
        rfq_number=f"RFQ-{secrets.token_hex(3).upper()}",
        requester_user_id=current_user.id,
        category_id=payload.category_id,
        scope_of_work=payload.scope_of_work.strip(),
        city=payload.city.strip(),
        state=payload.state.strip(),
        delivery_address=payload.delivery_address.strip(),
        pincode=payload.pincode.strip() if payload.pincode else None,
        estimated_budget=payload.estimated_budget,
        apply_till=payload.apply_till,
        delivery_date=payload.delivery_date,
        attachments=payload.attachments[:3],
        status="open",
        is_demo=False,
    )
    db.add(rfq)
    db.commit()
    db.refresh(rfq)
    return {"rfq": _serialize_own_rfq(rfq), "message": "Quotation request published successfully."}


@router.put("/{rfq_id}/status")
def update_rfq_status(
    rfq_id: int,
    payload: RFQStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update status of the user's own RFQ (e.g., mark winner or cancel)."""
    rfq = db.query(RFQ).filter(RFQ.id == rfq_id, RFQ.requester_user_id == current_user.id).first()
    if not rfq:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="RFQ not found.")
    rfq.status = payload.status
    db.commit()
    db.refresh(rfq)
    return {"rfq": _serialize_own_rfq(rfq), "message": f"RFQ marked as {payload.status}."}
