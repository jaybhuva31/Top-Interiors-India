# Top Interiors India

## 1. Project Name
**Top Interiors India** — Luxury Interior Architecture Marketplace & Vendor Portal

## 2. Project Overview
Top Interiors India is a full-stack interior architecture marketplace and vendor management portal built with **React.js + Vite**, **Python FastAPI**, **SQLAlchemy**, and **MySQL**. It pairs an editorial luxury public marketplace (Brown & Beige theme) with a unified authenticated Vendor Portal (`/my-account/*`) where suppliers, manufacturers, and architects manage listings, respond to direct inquiries, submit RFQ quotations, track analytics, and manage memberships.

## 3. Key Features
- **Public Editorial Marketplace**:
  - Asymmetrical Hero with live Keyword, Category, and City search.
  - Image-based Category Discovery bento grid, Featured Vendors & Studios, Inspiration for Every Space, How It Works, Testimonials carousel, Trending Searches clusters, Popular Categories cards, Popular Cities cards, and a 4-column Dark Brown footer.
  - Searchable Vendor Directory (`/listing`) and Architects & Designers Directory (`/interior-designers-and-architects`) with live header autocomplete, bookmarking, direct inquiries, and reviews.
- **Authentication & Security**:
  - Account registration (`/sign-up`) for `Vendor/Supplier`, `Architect/Designer`, and `User`, Login (`/login`) with Email/Mobile + Remember Me, 3-step Forgot Password OTP recovery, `bcrypt` password hashing, and JWT Bearer protected routes.
- **Authenticated Vendor Portal (`/my-account/*`)**:
  - **Dashboard**: Real MySQL KPIs (Impressions & Visits, Inquiries, Phone/WhatsApp Leads, Business Rating) and recent activities.
  - **Manage Vendor Listing**: 5-section CRUD (`Company Details`, `Contact Info`, `Categories & Tags`, `Business Hours`, `Social Media Profiles`) with file uploads and category requests.
  - **Open Inquiries (`/my-account/tenders`) & Get Quotation (`/my-account/rfq`)**: Browse/filter RFQs, submit quotations, and publish new RFQs.
  - **Your Inquiries (`/my-account/inquiries`)**: Paginated lead management with search, status updates, and date-range filters.
  - **My Profile, My Favorites, Reviews, Referral Program, Upgrade Membership, TII Magazine, and Help & Support**.

## 4. Technology Stack
- **Frontend**: React.js 18, Vite 6, HTML5, CSS3, JavaScript (ES6+), React Router DOM, Axios, Lucide React
- **Backend**: Python, FastAPI, SQLAlchemy, Pydantic, PyJWT, bcrypt
- **Database**: MySQL (`imi_vendor_dashboard`)

## 5. Frontend Setup
```bash
cd frontend
npm install
copy .env.example .env
```

## 6. Backend Setup
```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1   # Windows PowerShell
# source venv/bin/activate     # macOS/Linux
pip install -r requirements.txt
copy .env.example .env
```

## 7. Database Configuration
1. Ensure MySQL 8+ is running on `127.0.0.1:3306`.
2. Create the database and schema:
```bash
mysql -u root -p < backend/database.sql
```
*(FastAPI also verifies tables via SQLAlchemy on startup and seeds categories, Indian state/city metadata, and sample `Demo` directory entries if empty.)*

## 8. Environment Variables Setup
Configure `backend/.env` from `backend/.env.example` (never commit `.env`):
```ini
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=<your_mysql_password>
DB_NAME=imi_vendor_dashboard
JWT_SECRET_KEY=<your_random_jwt_secret>
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```
Configure `frontend/.env` from `frontend/.env.example`:
```ini
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## 9. Installation Instructions
1. Clone the repository and open the project root.
2. Follow **Database Configuration**, **Backend Setup**, and **Frontend Setup** above.
3. Review `.env` values to match your local MySQL user and password.

## 10. How to Run the Project
Start the FastAPI backend (port `8000`):
```bash
cd backend
.\venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000
```
Start the React + Vite frontend (port `5173`):
```bash
cd frontend
npm run dev
```
- Frontend App: `http://127.0.0.1:5173/`
- Swagger API Docs: `http://127.0.0.1:8000/docs`

## 11. Folder Structure
```text
Top-Interiors-India/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── auth.py
│   │   ├── dependencies.py
│   │   ├── seed.py
│   │   └── routers/
│   │       ├── auth.py
│   │       ├── meta.py
│   │       ├── dashboard.py
│   │       ├── profile.py
│   │       ├── listing.py
│   │       ├── tenders.py
│   │       ├── rfqs.py
│   │       ├── inquiries.py
│   │       ├── reviews.py
│   │       ├── favorites.py
│   │       ├── referrals.py
│   │       ├── membership.py
│   │       ├── magazine.py
│   │       ├── support_tickets.py
│   │       └── uploads.py
│   ├── uploads/
│   ├── database.sql
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   └── src/
│       ├── assets/images/
│       ├── components/
│       ├── context/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       └── styles/
├── .gitignore
└── README.md
```

## 12. Screenshots
Local preview screenshots are captured during browser verification runs and are not bundled into source control. Launch the local servers above and visit `http://127.0.0.1:5173/` to explore the editorial homepage, directory filters, and Vendor Portal.
