"""Open Inquiries / Tenders endpoints for vendors to browse and submit quotations."""

from datetime import date, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import Category, RFQ, RFQApplication, User, VendorListing
from app.schemas import TenderApplyRequest

router = APIRouter(prefix="/api/tenders", tags=["Open Inquiries"])


def _serialize_rfq(rfq: RFQ, has_applied: bool = False) -> dict:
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
        "is_demo": rfq.is_demo,
        "requester_name": rfq.requester.full_name if rfq.requester else "Requester",
        "has_applied": has_applied,
        "created_at": rfq.created_at.isoformat(),
    }


@router.get("")
def list_open_tenders(
    q: str = Query(default=""),
    budget_op: str = Query(default="gte", pattern="^(gte|lte)$"),
    budget_amount: float | None = Query(default=None),
    expiry_filter: str = Query(default="all", pattern="^(all|today|week|month)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List open quotations/tenders with search, budget, and expiry filters."""
    listing = db.query(VendorListing).filter(VendorListing.user_id == current_user.id).first()

    query = db.query(RFQ).outerjoin(Category, RFQ.category_id == Category.id).filter(RFQ.status == "open")
    if q.strip():
        pattern = f"%{q.strip()}%"
        query = query.filter(
            (RFQ.scope_of_work.ilike(pattern))
            | (RFQ.rfq_number.ilike(pattern))
            | (RFQ.city.ilike(pattern))
            | (Category.name.ilike(pattern))
        )

    if budget_amount is not None and budget_amount > 0:
        if budget_op == "gte":
            query = query.filter(RFQ.estimated_budget >= budget_amount)
        else:
            query = query.filter(RFQ.estimated_budget <= budget_amount)

    today = date.today()
    if expiry_filter == "today":
        query = query.filter(RFQ.apply_till == today)
    elif expiry_filter == "week":
        query = query.filter(RFQ.apply_till >= today, RFQ.apply_till <= today + timedelta(days=7))
    elif expiry_filter == "month":
        query = query.filter(RFQ.apply_till >= today, RFQ.apply_till <= today + timedelta(days=30))

    rfqs = query.order_by(RFQ.created_at.desc()).all()
    applied_ids = set()
    if listing:
        applied_ids = {
            a.rfq_id
            for a in db.query(RFQApplication).filter(RFQApplication.vendor_listing_id == listing.id).all()
        }

    return {
        "has_listing": listing is not None,
        "count": len(rfqs),
        "items": [_serialize_rfq(r, r.id in applied_ids) for r in rfqs],
    }


@router.get("/applied")
def list_applied_tenders(
    status_filter: str = Query(default="all", pattern="^(all|winner|open|action_pending)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return quotations submitted by the current vendor's listing."""
    listing = db.query(VendorListing).filter(VendorListing.user_id == current_user.id).first()
    if not listing:
        return {"has_listing": False, "items": []}

    query = db.query(RFQApplication).filter(RFQApplication.vendor_listing_id == listing.id)
    if status_filter != "all":
        query = query.filter(RFQApplication.status == status_filter)

    apps = query.order_by(RFQApplication.created_at.desc()).all()
    return {
        "has_listing": True,
        "items": [
            {
                "id": app.id,
                "rfq_id": app.rfq_id,
                "rfq_number": app.rfq.rfq_number if app.rfq else "",
                "category_name": app.rfq.category.name if app.rfq and app.rfq.category else "General",
                "scope_of_work": app.rfq.scope_of_work if app.rfq else "",
                "city": app.rfq.city if app.rfq else "",
                "estimated_budget": float(app.rfq.estimated_budget) if app.rfq else 0.0,
                "quoted_amount": float(app.quoted_amount),
                "proposal_note": app.proposal_note,
                "status": app.status,
                "created_at": app.created_at.isoformat(),
            }
            for app in apps
        ],
    }


@router.post("/{rfq_id}/apply", status_code=status.HTTP_201_CREATED)
def apply_to_tender(
    rfq_id: int,
    payload: TenderApplyRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Submit a vendor quotation for an open RFQ."""
    listing = db.query(VendorListing).filter(VendorListing.user_id == current_user.id).first()
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please create your Vendor Listing before submitting quotations.",
        )

    rfq = db.query(RFQ).filter(RFQ.id == rfq_id, RFQ.status == "open").first()
    if not rfq:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Open inquiry not found.")

    existing = (
        db.query(RFQApplication)
        .filter(RFQApplication.rfq_id == rfq_id, RFQApplication.vendor_listing_id == listing.id)
        .first()
    )
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="You have already submitted a quotation.")

    app_record = RFQApplication(
        rfq_id=rfq_id,
        vendor_listing_id=listing.id,
        quoted_amount=payload.quoted_amount,
        proposal_note=payload.proposal_note.strip(),
        status="open",
    )
    db.add(app_record)
    db.commit()
    db.refresh(app_record)
    return {"id": app_record.id, "message": "Quotation submitted successfully."}
