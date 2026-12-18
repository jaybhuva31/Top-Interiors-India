"""Help & Support ticket submission and history endpoints."""

import secrets
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import SupportTicket, User
from app.schemas import SupportTicketCreateRequest

router = APIRouter(prefix="/api/support-tickets", tags=["Support Tickets"])


@router.get("")
def list_support_tickets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List support tickets filed by the current user."""
    tickets = (
        db.query(SupportTicket)
        .filter(SupportTicket.user_id == current_user.id)
        .order_by(SupportTicket.created_at.desc())
        .all()
    )
    return {
        "count": len(tickets),
        "items": [
            {
                "id": t.id,
                "ticket_number": t.ticket_number,
                "message": t.message,
                "screenshot_url": t.screenshot_url,
                "status": t.status,
                "created_at": t.created_at.isoformat(),
            }
            for t in tickets
        ],
    }


@router.post("", status_code=status.HTTP_201_CREATED)
def create_support_ticket(
    payload: SupportTicketCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new operational, listing, profile, or membership support ticket."""
    ticket = SupportTicket(
        ticket_number=f"TKT-{secrets.token_hex(3).upper()}",
        user_id=current_user.id,
        message=payload.message.strip(),
        screenshot_url=payload.screenshot_url,
        status="open",
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return {
        "ticket": {
            "id": ticket.id,
            "ticket_number": ticket.ticket_number,
            "message": ticket.message,
            "screenshot_url": ticket.screenshot_url,
            "status": ticket.status,
            "created_at": ticket.created_at.isoformat(),
        },
        "message": f"Support ticket {ticket.ticket_number} submitted.",
    }
