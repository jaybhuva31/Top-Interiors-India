"""Direct inquiries listing, filtering, pagination, creation, and status management."""

from datetime import date, datetime, time
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user, get_optional_user
from app.models import Inquiry, User, VendorListing
from app.schemas import InquiryCreateRequest, InquiryStatusUpdate

router = APIRouter(prefix="/api/inquiries", tags=["Inquiries"])


def _serialize_inquiry(inq: Inquiry) -> dict:
    return {
        "id": inq.id,
        "vendor_listing_id": inq.vendor_listing_id,
        "sender_name": inq.sender_name,
        "sender_email": inq.sender_email,
        "sender_mobile": inq.sender_mobile,
        "subject": inq.subject,
        "message": inq.message,
        "status": inq.status,
        "created_at": inq.created_at.isoformat(),
        "updated_at": inq.updated_at.isoformat(),
    }


@router.get("")
def list_vendor_inquiries(
    q: str = Query(default=""),
    status_filter: str = Query(default="all", pattern="^(all|new|contacted|quoted|closed)$"),
    date_from: date | None = Query(default=None),
    date_to: date | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Fetch paginated inquiries received by the authenticated vendor's listing."""
    listing = db.query(VendorListing).filter(VendorListing.user_id == current_user.id).first()
    if not listing:
        return {"total": 0, "page": page, "page_size": page_size, "items": []}

    query = db.query(Inquiry).filter(Inquiry.vendor_listing_id == listing.id)
    if q.strip():
        pattern = f"%{q.strip()}%"
        query = query.filter(
            (Inquiry.sender_name.ilike(pattern))
            | (Inquiry.sender_email.ilike(pattern))
            | (Inquiry.subject.ilike(pattern))
            | (Inquiry.message.ilike(pattern))
        )
    if status_filter != "all":
        query = query.filter(Inquiry.status == status_filter)
    if date_from:
        query = query.filter(Inquiry.created_at >= datetime.combine(date_from, time.min))
    if date_to:
        query = query.filter(Inquiry.created_at <= datetime.combine(date_to, time.max))

    total = query.count()
    rows = (
        query.order_by(Inquiry.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "items": [_serialize_inquiry(r) for r in rows],
    }


@router.get("/{inquiry_id}")
def get_inquiry_detail(
    inquiry_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Fetch a single inquiry owned by the current vendor."""
    listing = db.query(VendorListing).filter(VendorListing.user_id == current_user.id).first()
    if not listing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vendor listing not found.")
    inq = (
        db.query(Inquiry)
        .filter(Inquiry.id == inquiry_id, Inquiry.vendor_listing_id == listing.id)
        .first()
    )
    if not inq:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inquiry not found.")
    return _serialize_inquiry(inq)


@router.put("/{inquiry_id}")
def update_inquiry_status(
    inquiry_id: int,
    payload: InquiryStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update inquiry status (new, contacted, quoted, closed)."""
    listing = db.query(VendorListing).filter(VendorListing.user_id == current_user.id).first()
    if not listing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vendor listing not found.")
    inq = (
        db.query(Inquiry)
        .filter(Inquiry.id == inquiry_id, Inquiry.vendor_listing_id == listing.id)
        .first()
    )
    if not inq:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inquiry not found.")

    inq.status = payload.status
    db.commit()
    db.refresh(inq)
    return {"inquiry": _serialize_inquiry(inq), "message": "Inquiry status updated."}


@router.post("", status_code=status.HTTP_201_CREATED)
def submit_direct_inquiry(
    payload: InquiryCreateRequest,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_optional_user),
):
    """Submit a direct inquiry to a vendor listing from the directory."""
    listing = db.query(VendorListing).filter(VendorListing.id == payload.vendor_listing_id).first()
    if not listing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Target vendor listing not found.")

    inq = Inquiry(
        vendor_listing_id=listing.id,
        sender_user_id=current_user.id if current_user else None,
        sender_name=payload.sender_name.strip(),
        sender_email=payload.sender_email.strip().lower(),
        sender_mobile=payload.sender_mobile.strip(),
        subject=payload.subject.strip(),
        message=payload.message.strip(),
        status="new",
    )
    db.add(inq)
    db.commit()
    db.refresh(inq)
    return {"inquiry": _serialize_inquiry(inq), "message": "Inquiry sent to vendor successfully."}
