"""Seed categories, Indian locations metadata, and clearly labeled demo directory data."""

from datetime import date, timedelta
import re
from sqlalchemy.orm import Session
from app.auth import hash_password
from app.models import Category, RFQ, User, VendorListing

CATEGORY_LIST = [
    ("Furniture", "Construction & Execution"),
    ("Modular Kitchen & Wardrobe", "Construction & Execution"),
    ("Lighting", "Construction & Execution"),
    ("Home Automation", "Construction & Execution"),
    ("False Ceiling & Partitions", "Construction & Execution"),
    ("Plumbing & Sanitary", "Construction & Execution"),
    ("Landscape & Outdoor", "Construction & Execution"),
    ("Civil Engineer", "Construction & Execution"),
    ("Carpenter", "Construction & Execution"),
    ("Electrician", "Construction & Execution"),
    ("Waterproofing Contractor", "Construction & Execution"),
    ("Movers & Installers", "Construction & Execution"),
    ("3D & Visualization", "Construction & Execution"),
    ("Vastu Consultant", "Construction & Execution"),
    ("Swings Manufacturer", "Construction & Execution"),
    ("Flooring & Tiles", "Construction & Execution"),
    ("Paints & Wall Finishes", "Construction & Execution"),
    ("Glass & Aluminium", "Construction & Execution"),
    ("Curtains & Upholstery", "Construction & Execution"),
    ("Hardware & Fittings", "Construction & Execution"),
    ("Ply, Laminates & Veneer", "Construction & Execution"),
    ("Marble & Granite", "Construction & Execution"),
    ("HVAC & Ventilation", "Construction & Execution"),
    ("Security & Surveillance", "Construction & Execution"),
    ("Rugs & Carpets", "Construction & Execution"),
    ("Interior Turnkey Contractor", "Construction & Execution"),
    ("Art & Decor", "Construction & Execution"),
    ("Other", "Construction & Execution"),
]

INDIAN_STATES_CITIES = {
    "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar", "Bhavnagar", "Jamnagar"],
    "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane", "Aurangabad"],
    "Karnataka": ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi"],
    "Delhi": ["New Delhi", "North Delhi", "South Delhi", "Dwarka"],
    "Telangana": ["Hyderabad", "Warangal", "Nizamabad"],
    "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Salem"],
    "West Bengal": ["Kolkata", "Howrah", "Siliguri"],
    "Rajasthan": ["Jaipur", "Udaipur", "Jodhpur", "Kota"],
    "Uttar Pradesh": ["Noida", "Lucknow", "Kanpur", "Ghaziabad", "Agra"],
    "Haryana": ["Gurugram", "Faridabad", "Panipat"],
    "Punjab": ["Chandigarh", "Ludhiana", "Amritsar"],
    "Kerala": ["Kochi", "Thiruvananthapuram", "Kozhikode"],
    "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur"],
}

POPULAR_BRANDS = [
    "Godrej Interio",
    "Urban Ladder",
    "IKEA",
    "WoodenStreet",
    "Durian",
    "Greenply",
    "CenturyPly",
    "Hettich",
    "Hafele",
    "Jaquar",
    "Kohler",
    "Philips Lighting",
    "Asian Paints",
    "Saint-Gobain",
    "Kajaria",
]

POPULAR_TAGS = [
    "Chairs",
    "Dining Table",
    "Bed",
    "TV Unit",
    "Sofa",
    "Luxury Furniture",
    "Custom Furniture",
    "Modular Furniture",
    "Modular Kitchen",
    "Wardrobes",
    "LED Lighting",
    "Turnkey Execution",
    "Residential Interiors",
    "Commercial Interiors",
    "Office Fitout",
]


def _slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def seed_database(db: Session) -> None:
    """Populate initial categories and sample demo vendor listings/RFQs if empty."""
    existing_cats = {c.name: c for c in db.query(Category).all()}
    for cat_name, group_name in CATEGORY_LIST:
        if cat_name not in existing_cats:
            cat = Category(name=cat_name, slug=_slugify(cat_name), group_name=group_name)
            db.add(cat)
            db.flush()
            existing_cats[cat_name] = cat

    # Seed clearly marked demo vendor accounts & directory listings only if none exist yet
    if db.query(VendorListing).filter(VendorListing.is_demo.is_(True)).count() == 0:
        demo_vendors = [
            {
                "full_name": "Aarav Mehta (Demo)",
                "email": "demo.furniture@example.com",
                "mobile": "9000000001",
                "role": "Vendor/Supplier",
                "state": "Gujarat",
                "city": "Ahmedabad",
                "company_name": "Mehta Bespoke Furniture Studio (Demo)",
                "category": "Furniture",
                "area": "Prahlad Nagar",
                "zipcode": "380015",
                "about": "Sample directory vendor specializing in custom teakwood sofas, dining tables, and modular office furniture across Gujarat.",
                "brands": ["Godrej Interio", "WoodenStreet", "Durian"],
                "tags": ["Sofa", "Dining Table", "Custom Furniture", "Luxury Furniture"],
                "plan": "premium",
            },
            {
                "full_name": "Riya Kapoor (Demo)",
                "email": "demo.kitchen@example.com",
                "mobile": "9000000002",
                "role": "Vendor/Supplier",
                "state": "Maharashtra",
                "city": "Mumbai",
                "company_name": "KalaCraft Modular Kitchens (Demo)",
                "category": "Modular Kitchen & Wardrobe",
                "area": "Andheri West",
                "zipcode": "400053",
                "about": "Sample directory vendor offering German-engineered modular kitchens, sliding wardrobes, and hardware solutions.",
                "brands": ["Hettich", "Hafele", "CenturyPly"],
                "tags": ["Modular Kitchen", "Wardrobes", "Residential Interiors"],
                "plan": "professional",
            },
            {
                "full_name": "Vikram Nair (Demo)",
                "email": "demo.lighting@example.com",
                "mobile": "9000000003",
                "role": "Vendor/Supplier",
                "state": "Karnataka",
                "city": "Bengaluru",
                "company_name": "Lumina Architectural Lighting (Demo)",
                "category": "Lighting",
                "area": "Indiranagar",
                "zipcode": "560038",
                "about": "Sample directory supplier for architectural track lighting, smart automation fixtures, and commercial chandeliers.",
                "brands": ["Philips Lighting"],
                "tags": ["LED Lighting", "Commercial Interiors", "Office Fitout"],
                "plan": "professional",
            },
            {
                "full_name": "Sneha Deshmukh (Demo)",
                "email": "demo.architect@example.com",
                "mobile": "9000000004",
                "role": "Architect/Designer",
                "state": "Maharashtra",
                "city": "Pune",
                "company_name": "Deshmukh Spatial Architects (Demo)",
                "category": "Interior Turnkey Contractor",
                "area": "Koregaon Park",
                "zipcode": "411001",
                "about": "Sample architecture & turnkey interior execution studio collaborating with verified suppliers across India.",
                "brands": ["Asian Paints", "Saint-Gobain", "Kajaria"],
                "tags": ["Turnkey Execution", "Residential Interiors", "Commercial Interiors"],
                "plan": "free",
            },
        ]

        demo_password_hash = hash_password("DemoPass@123")
        created_users = []
        for idx, item in enumerate(demo_vendors, start=1):
            user = db.query(User).filter(User.email == item["email"]).first()
            if not user:
                cat = existing_cats.get(item["category"])
                user = User(
                    role=item["role"],
                    full_name=item["full_name"],
                    email=item["email"],
                    mobile=item["mobile"],
                    password_hash=demo_password_hash,
                    state=item["state"],
                    city=item["city"],
                    category_id=cat.id if cat else None,
                    referral_code=f"IMIDEMO{idx:03d}",
                    membership_plan=item["plan"],
                )
                db.add(user)
                db.flush()
            created_users.append(user)

            if not db.query(VendorListing).filter(VendorListing.user_id == user.id).first():
                cat = existing_cats.get(item["category"])
                listing = VendorListing(
                    user_id=user.id,
                    listing_type="Company",
                    company_name=item["company_name"],
                    gstin=f"24DEMO{idx:04d}Z1",
                    established_since="2018",
                    about=item["about"],
                    contact_no=f"+91 {item['mobile']}",
                    email=item["email"],
                    address=f"Plot {idx * 12}, Design Arcade, {item['area']}",
                    state=item["state"],
                    city=item["city"],
                    area=item["area"],
                    zipcode=item["zipcode"],
                    website="https://example.com",
                    category_id=cat.id if cat else None,
                    brands=item["brands"],
                    tags=item["tags"],
                    business_hours={"preset": "Mon-Sat", "main": "10:00 AM - 07:00 PM", "sunday": "Closed"},
                    social_links={"instagram": "", "facebook": "", "linkedin": "", "x": ""},
                    is_published=True,
                    is_demo=True,
                    views_count=0,
                    calls_count=0,
                    whatsapp_count=0,
                )
                db.add(listing)

        db.flush()

        # Seed 2 sample open RFQs (clearly marked is_demo=True) so Open Inquiries can be explored
        if db.query(RFQ).filter(RFQ.is_demo.is_(True)).count() == 0 and created_users:
            today = date.today()
            sample_rfqs = [
                RFQ(
                    rfq_number="RFQ-DEMO-1001",
                    requester_user_id=created_users[-1].id,
                    category_id=existing_cats["Furniture"].id,
                    scope_of_work="Sample RFQ: Supply 24 ergonomic workstations and 2 solid-oak conference tables for a 4,000 sq.ft office fit-out.",
                    city="Ahmedabad",
                    state="Gujarat",
                    delivery_address="SG Highway, Bodakdev, Ahmedabad",
                    pincode="380054",
                    estimated_budget=250000,
                    apply_till=today + timedelta(days=14),
                    delivery_date=today + timedelta(days=45),
                    attachments=[],
                    status="open",
                    is_demo=True,
                ),
                RFQ(
                    rfq_number="RFQ-DEMO-1002",
                    requester_user_id=created_users[-1].id,
                    category_id=existing_cats["Lighting"].id,
                    scope_of_work="Sample RFQ: Recessed magnetic track lighting and warm-dim LED strip package for a 3BHK luxury apartment.",
                    city="Mumbai",
                    state="Maharashtra",
                    delivery_address="Bandra West, Mumbai",
                    pincode="400050",
                    estimated_budget=120000,
                    apply_till=today + timedelta(days=10),
                    delivery_date=today + timedelta(days=30),
                    attachments=[],
                    status="open",
                    is_demo=True,
                ),
            ]
            db.add_all(sample_rfqs)

    db.commit()
