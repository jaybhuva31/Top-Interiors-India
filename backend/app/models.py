"""SQLAlchemy ORM models for the IMI Vendor Dashboard."""

from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    Numeric,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from app.database import Base


def utcnow():
    return datetime.now(timezone.utc).replace(tzinfo=None)


class TimestampMixin:
    """Shared created_at and updated_at timestamp columns."""

    created_at = Column(DateTime, default=utcnow, nullable=False)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow, nullable=False)


class Category(TimestampMixin, Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False)
    slug = Column(String(140), unique=True, nullable=False)
    group_name = Column(String(120), default="Construction & Execution", nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)


class User(TimestampMixin, Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    role = Column(String(40), default="Vendor/Supplier", nullable=False)
    full_name = Column(String(150), nullable=False)
    email = Column(String(190), unique=True, index=True, nullable=False)
    mobile = Column(String(20), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    state = Column(String(100), nullable=True)
    city = Column(String(100), nullable=True)
    category_id = Column(Integer, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True)
    avatar_url = Column(String(500), nullable=True)
    referral_code = Column(String(32), unique=True, index=True, nullable=False)
    referred_by_user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    membership_plan = Column(String(32), default="free", nullable=False)
    membership_expires_at = Column(DateTime, nullable=True)

    category = relationship("Category")
    listing = relationship("VendorListing", back_populates="user", uselist=False, cascade="all, delete-orphan")


class VendorListing(TimestampMixin, Base):
    __tablename__ = "vendor_listings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    listing_type = Column(String(40), default="Company", nullable=False)
    company_name = Column(String(200), nullable=False)
    gstin = Column(String(30), nullable=True)
    established_since = Column(String(10), nullable=True)
    parent_company = Column(String(200), nullable=True)
    legal_doc_url = Column(String(500), nullable=True)
    logo_url = Column(String(500), nullable=True)
    banner_url = Column(String(500), nullable=True)
    gallery_urls = Column(JSON, default=list)
    about = Column(Text, nullable=False)
    contact_no = Column(String(30), nullable=False)
    email = Column(String(190), nullable=False)
    address = Column(String(400), nullable=False)
    state = Column(String(100), nullable=False)
    city = Column(String(100), nullable=False)
    area = Column(String(150), nullable=False)
    zipcode = Column(String(20), nullable=False)
    website = Column(String(300), nullable=True)
    category_id = Column(Integer, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True)
    brands = Column(JSON, default=list)
    tags = Column(JSON, default=list)
    business_hours = Column(JSON, default=dict)
    social_links = Column(JSON, default=dict)
    is_published = Column(Boolean, default=True, nullable=False)
    is_demo = Column(Boolean, default=False, nullable=False)
    views_count = Column(Integer, default=0, nullable=False)
    calls_count = Column(Integer, default=0, nullable=False)
    whatsapp_count = Column(Integer, default=0, nullable=False)

    user = relationship("User", back_populates="listing")
    category = relationship("Category")
    inquiries = relationship("Inquiry", back_populates="vendor_listing", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="vendor_listing", cascade="all, delete-orphan")


class CategoryRequest(TimestampMixin, Base):
    __tablename__ = "category_requests"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    requested_name = Column(String(150), nullable=False)
    reason = Column(Text, nullable=False)
    status = Column(String(32), default="pending", nullable=False)


class RFQ(TimestampMixin, Base):
    __tablename__ = "rfqs"

    id = Column(Integer, primary_key=True, index=True)
    rfq_number = Column(String(40), unique=True, nullable=False)
    requester_user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True)
    scope_of_work = Column(Text, nullable=False)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    delivery_address = Column(String(400), nullable=False)
    pincode = Column(String(12), nullable=True)
    estimated_budget = Column(Numeric(14, 2), default=0, nullable=False)
    apply_till = Column(Date, nullable=False)
    delivery_date = Column(Date, nullable=False)
    attachments = Column(JSON, default=list)
    status = Column(String(32), default="open", nullable=False)
    is_demo = Column(Boolean, default=False, nullable=False)

    requester = relationship("User")
    category = relationship("Category")
    applications = relationship("RFQApplication", back_populates="rfq", cascade="all, delete-orphan")


class RFQApplication(TimestampMixin, Base):
    __tablename__ = "rfq_applications"
    __table_args__ = (UniqueConstraint("rfq_id", "vendor_listing_id", name="uq_rfq_vendor"),)

    id = Column(Integer, primary_key=True, index=True)
    rfq_id = Column(Integer, ForeignKey("rfqs.id", ondelete="CASCADE"), nullable=False)
    vendor_listing_id = Column(Integer, ForeignKey("vendor_listings.id", ondelete="CASCADE"), nullable=False)
    quoted_amount = Column(Numeric(14, 2), nullable=False)
    proposal_note = Column(Text, nullable=False)
    status = Column(String(32), default="open", nullable=False)

    rfq = relationship("RFQ", back_populates="applications")
    vendor_listing = relationship("VendorListing")


class Inquiry(TimestampMixin, Base):
    __tablename__ = "inquiries"

    id = Column(Integer, primary_key=True, index=True)
    vendor_listing_id = Column(Integer, ForeignKey("vendor_listings.id", ondelete="CASCADE"), nullable=False)
    sender_user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    sender_name = Column(String(150), nullable=False)
    sender_email = Column(String(190), nullable=False)
    sender_mobile = Column(String(30), nullable=False)
    subject = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(String(32), default="new", nullable=False)

    vendor_listing = relationship("VendorListing", back_populates="inquiries")


class Review(TimestampMixin, Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    vendor_listing_id = Column(Integer, ForeignKey("vendor_listings.id", ondelete="CASCADE"), nullable=False)
    author_user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    rating = Column(Integer, nullable=False)
    comment = Column(Text, nullable=False)
    vendor_reply = Column(Text, nullable=True)

    vendor_listing = relationship("VendorListing", back_populates="reviews")
    author = relationship("User")


class Favorite(TimestampMixin, Base):
    __tablename__ = "favorites"
    __table_args__ = (UniqueConstraint("user_id", "vendor_listing_id", name="uq_user_favorite"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    vendor_listing_id = Column(Integer, ForeignKey("vendor_listings.id", ondelete="CASCADE"), nullable=False)

    vendor_listing = relationship("VendorListing")


class MagazineOrder(TimestampMixin, Base):
    __tablename__ = "magazine_orders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    plan_type = Column(String(40), nullable=False)
    edition_label = Column(String(120), nullable=False)
    amount = Column(Numeric(10, 2), nullable=False)
    payment_status = Column(String(32), default="paid", nullable=False)
    transaction_ref = Column(String(64), nullable=False)


class MembershipOrder(TimestampMixin, Base):
    __tablename__ = "membership_orders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    plan_key = Column(String(32), nullable=False)
    amount = Column(Numeric(10, 2), nullable=False)
    payment_status = Column(String(32), default="paid", nullable=False)
    transaction_ref = Column(String(64), nullable=False)
    valid_until = Column(DateTime, nullable=False)


class SupportTicket(TimestampMixin, Base):
    __tablename__ = "support_tickets"

    id = Column(Integer, primary_key=True, index=True)
    ticket_number = Column(String(40), unique=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    message = Column(Text, nullable=False)
    screenshot_url = Column(String(500), nullable=True)
    status = Column(String(32), default="open", nullable=False)


class PasswordReset(TimestampMixin, Base):
    __tablename__ = "password_resets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    contact_value = Column(String(190), nullable=False)
    otp_code = Column(String(12), nullable=False)
    expires_at = Column(DateTime, nullable=False)
    used = Column(Boolean, default=False, nullable=False)
