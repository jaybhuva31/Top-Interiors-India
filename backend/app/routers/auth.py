"""Authentication endpoints: register, login, current user, and forgot password."""

from datetime import datetime, timedelta, timezone
import random
import secrets
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.auth import create_access_token, hash_password, verify_password
from app.database import get_db
from app.dependencies import get_current_user
from app.models import PasswordReset, User
from app.schemas import (
    ForgotPasswordReset,
    ForgotPasswordSendOTP,
    ForgotPasswordVerifyOTP,
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserOut,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def _generate_unique_referral_code(db: Session, full_name: str) -> str:
    prefix = "".join(ch for ch in full_name.upper() if ch.isalpha())[:4] or "IMI"
    for _ in range(10):
        code = f"{prefix}{secrets.token_hex(2).upper()}"
        if not db.query(User).filter(User.referral_code == code).first():
            return code
    return f"IMI{secrets.token_hex(4).upper()}"


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register_user(payload: RegisterRequest, db: Session = Depends(get_db)):
    """Register a new vendor, architect, or user account."""
    normalized_email = payload.email.strip().lower()
    normalized_mobile = payload.mobile.strip()

    if db.query(User).filter(User.email == normalized_email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )
    if db.query(User).filter(User.mobile == normalized_mobile).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this mobile number already exists.",
        )

    referrer_id = None
    if payload.referral_code:
        ref_user = db.query(User).filter(User.referral_code == payload.referral_code.strip().upper()).first()
        if ref_user:
            referrer_id = ref_user.id

    user = User(
        role=payload.role,
        full_name=payload.full_name.strip(),
        email=normalized_email,
        mobile=normalized_mobile,
        password_hash=hash_password(payload.password),
        state=payload.state.strip(),
        city=payload.city.strip(),
        category_id=payload.category_id,
        referral_code=_generate_unique_referral_code(db, payload.full_name),
        referred_by_user_id=referrer_id,
        membership_plan="free",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(subject=str(user.id))
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.post("/login", response_model=TokenResponse)
def login_user(payload: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate by email or mobile number and password."""
    identifier = payload.identifier.strip()
    user = (
        db.query(User)
        .filter(or_(User.email == identifier.lower(), User.mobile == identifier))
        .first()
    )
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email/mobile number or password.",
        )

    expires = timedelta(days=7) if payload.remember_me else None
    token = create_access_token(subject=str(user.id), expires_delta=expires)
    return TokenResponse(access_token=token, user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    """Return the currently authenticated user's profile summary."""
    return current_user


@router.post("/forgot-password/send-otp")
def send_reset_otp(payload: ForgotPasswordSendOTP, db: Session = Depends(get_db)):
    """Generate a time-limited OTP for password reset (demo-safe dev OTP returned in response)."""
    mobile = payload.mobile.strip()
    user = db.query(User).filter(User.mobile == mobile).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No account found with that registered mobile number.",
        )

    otp = f"{random.randint(100000, 999999)}"
    expires_at = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(minutes=10)
    reset = PasswordReset(
        user_id=user.id,
        contact_value=mobile,
        otp_code=otp,
        expires_at=expires_at,
        used=False,
    )
    db.add(reset)
    db.commit()

    return {
        "message": "OTP generated for password reset.",
        "demo_otp": otp,
        "expires_in_minutes": 10,
    }


@router.post("/forgot-password/verify-otp")
def verify_reset_otp(payload: ForgotPasswordVerifyOTP, db: Session = Depends(get_db)):
    """Verify the 6-digit reset OTP before allowing password change."""
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    record = (
        db.query(PasswordReset)
        .filter(
            PasswordReset.contact_value == payload.mobile.strip(),
            PasswordReset.otp_code == payload.otp_code.strip(),
            PasswordReset.used.is_(False),
            PasswordReset.expires_at >= now,
        )
        .order_by(PasswordReset.id.desc())
        .first()
    )
    if not record:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired OTP.")
    return {"verified": True}


@router.post("/forgot-password/reset")
def reset_password(payload: ForgotPasswordReset, db: Session = Depends(get_db)):
    """Update the user's password after validating OTP."""
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    record = (
        db.query(PasswordReset)
        .filter(
            PasswordReset.contact_value == payload.mobile.strip(),
            PasswordReset.otp_code == payload.otp_code.strip(),
            PasswordReset.used.is_(False),
            PasswordReset.expires_at >= now,
        )
        .order_by(PasswordReset.id.desc())
        .first()
    )
    if not record:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired OTP.")

    user = db.query(User).filter(User.id == record.user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    user.password_hash = hash_password(payload.new_password)
    record.used = True
    db.commit()
    return {"message": "Password updated successfully. You can now log in."}
