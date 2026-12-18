"""User profile management endpoints."""

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.routers.uploads import save_uploaded_file
from app.schemas import ContactUpdateRequest, ProfileUpdateRequest, UserOut

router = APIRouter(prefix="/api/profile", tags=["Profile"])


@router.get("", response_model=UserOut)
def get_profile(current_user: User = Depends(get_current_user)):
    """Get authenticated user's profile."""
    return current_user


@router.put("", response_model=UserOut)
def update_profile(
    payload: ProfileUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update full name, state, and city."""
    current_user.full_name = payload.full_name.strip()
    current_user.state = payload.state.strip()
    current_user.city = payload.city.strip()
    db.commit()
    db.refresh(current_user)
    return current_user


@router.post("/avatar", response_model=UserOut)
async def update_avatar(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Upload and attach a new profile avatar image."""
    url = await save_uploaded_file(file, subfolder="avatars", allowed_types=("image/png", "image/jpeg", "image/webp"))
    current_user.avatar_url = url
    db.commit()
    db.refresh(current_user)
    return current_user


@router.put("/contact", response_model=UserOut)
def update_contact(
    payload: ContactUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update verified email address or mobile number."""
    new_val = payload.new_value.strip()
    if payload.field_type == "email":
        normalized = new_val.lower()
        conflict = db.query(User).filter(User.email == normalized, User.id != current_user.id).first()
        if conflict:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already in use.")
        current_user.email = normalized
    else:
        conflict = db.query(User).filter(User.mobile == new_val, User.id != current_user.id).first()
        if conflict:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Mobile number is already in use.")
        current_user.mobile = new_val

    db.commit()
    db.refresh(current_user)
    return current_user
