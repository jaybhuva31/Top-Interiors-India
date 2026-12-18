"""Pydantic request and response schemas."""

from datetime import date, datetime
from typing import Any
from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    role: str = Field(default="Vendor/Supplier", max_length=40)
    full_name: str = Field(..., min_length=2, max_length=150)
    category_id: int | None = None
    state: str = Field(..., min_length=2, max_length=100)
    city: str = Field(..., min_length=2, max_length=100)
    mobile: str = Field(..., min_length=10, max_length=20)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    referral_code: str | None = Field(default=None, max_length=32)


class LoginRequest(BaseModel):
    identifier: str = Field(..., min_length=3, max_length=190)
    password: str = Field(..., min_length=1, max_length=128)
    remember_me: bool = False


class ForgotPasswordSendOTP(BaseModel):
    mobile: str = Field(..., min_length=10, max_length=20)


class ForgotPasswordVerifyOTP(BaseModel):
    mobile: str = Field(..., min_length=10, max_length=20)
    otp_code: str = Field(..., min_length=4, max_length=12)


class ForgotPasswordReset(BaseModel):
    mobile: str = Field(..., min_length=10, max_length=20)
    otp_code: str = Field(..., min_length=4, max_length=12)
    new_password: str = Field(..., min_length=8, max_length=128)


class UserOut(BaseModel):
    id: int
    role: str
    full_name: str
    email: str
    mobile: str
    state: str | None = None
    city: str | None = None
    category_id: int | None = None
    avatar_url: str | None = None
    referral_code: str
    membership_plan: str
    membership_expires_at: datetime | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ProfileUpdateRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    state: str = Field(..., min_length=2, max_length=100)
    city: str = Field(..., min_length=2, max_length=100)


class ContactUpdateRequest(BaseModel):
    field_type: str = Field(..., pattern="^(email|mobile)$")
    new_value: str = Field(..., min_length=5, max_length=190)
    otp_code: str | None = None


class CategoryRequestCreate(BaseModel):
    requested_name: str = Field(..., min_length=2, max_length=150)
    reason: str = Field(..., min_length=5, max_length=1000)


class VendorListingPayload(BaseModel):
    listing_type: str = Field(default="Company", pattern="^(Company|Individual Business)$")
    company_name: str = Field(..., min_length=2, max_length=200)
    gstin: str | None = Field(default=None, max_length=30)
    established_since: str | None = Field(default=None, max_length=10)
    parent_company: str | None = Field(default=None, max_length=200)
    legal_doc_url: str | None = None
    logo_url: str | None = None
    banner_url: str | None = None
    gallery_urls: list[str] = Field(default_factory=list)
    about: str = Field(..., min_length=10, max_length=5000)
    contact_no: str = Field(..., min_length=8, max_length=30)
    email: EmailStr
    address: str = Field(..., min_length=4, max_length=400)
    state: str = Field(..., min_length=2, max_length=100)
    city: str = Field(..., min_length=2, max_length=100)
    area: str = Field(..., min_length=2, max_length=150)
    zipcode: str = Field(..., min_length=4, max_length=20)
    website: str | None = Field(default=None, max_length=300)
    category_id: int
    brands: list[str] = Field(default_factory=list)
    tags: list[str] = Field(default_factory=list)
    business_hours: dict[str, Any] = Field(default_factory=dict)
    social_links: dict[str, Any] = Field(default_factory=dict)
    is_published: bool = True


class RFQCreateRequest(BaseModel):
    category_id: int
    scope_of_work: str = Field(..., min_length=10, max_length=5000)
    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    delivery_address: str = Field(..., min_length=4, max_length=400)
    pincode: str | None = Field(default=None, max_length=12)
    estimated_budget: float = Field(..., gt=0)
    apply_till: date
    delivery_date: date
    attachments: list[str] = Field(default_factory=list)


class RFQStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(open|action_pending|winner|cancelled)$")


class TenderApplyRequest(BaseModel):
    quoted_amount: float = Field(..., gt=0)
    proposal_note: str = Field(..., min_length=5, max_length=3000)


class InquiryCreateRequest(BaseModel):
    vendor_listing_id: int
    sender_name: str = Field(..., min_length=2, max_length=150)
    sender_email: EmailStr
    sender_mobile: str = Field(..., min_length=8, max_length=30)
    subject: str = Field(..., min_length=2, max_length=200)
    message: str = Field(..., min_length=5, max_length=3000)


class InquiryStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(new|contacted|quoted|closed)$")


class ReviewCreateRequest(BaseModel):
    vendor_listing_id: int
    rating: int = Field(..., ge=1, le=5)
    comment: str = Field(..., min_length=3, max_length=2000)


class ReviewReplyRequest(BaseModel):
    vendor_reply: str = Field(..., min_length=2, max_length=2000)


class MembershipUpgradeRequest(BaseModel):
    plan_key: str = Field(..., pattern="^(free|professional|premium)$")


class MagazineOrderRequest(BaseModel):
    plan_type: str = Field(..., pattern="^(yearly|single_issue)$")
    edition_label: str = Field(default="December 2026", max_length=120)


class SupportTicketCreateRequest(BaseModel):
    message: str = Field(..., min_length=5, max_length=3000)
    screenshot_url: str | None = None
