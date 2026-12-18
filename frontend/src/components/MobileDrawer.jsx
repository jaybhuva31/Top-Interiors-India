import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Crown,
  FileText,
  Gavel,
  Heart,
  Home,
  LayoutGrid,
  LifeBuoy,
  LogOut,
  MessageSquare,
  Search,
  Share2,
  Star,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function MobileDrawer({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [vendorOpen, setVendorOpen] = useState(true);
  const [magazineOpen, setMagazineOpen] = useState(false);

  if (!isOpen) return null;

  const goTo = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="mobile-drawer" onClick={(e) => e.stopPropagation()} aria-label="Mobile Navigation Drawer">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, borderBottom: '1px solid var(--border-card)' }}>
          <div className="editorial-brand">
            <span className="editorial-brand-mark">TI</span>
            <span className="editorial-brand-text">
              <span className="editorial-brand-name" style={{ fontSize: 18 }}>Top Interiors</span>
              <span className="editorial-brand-sub">India</span>
            </span>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <div className="drawer-section-label">EXPLORE</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <button type="button" className="sidebar-link" onClick={() => goTo('/')}>
            <span className="sidebar-link-main"><Home size={16} /> <span>Home</span></span>
          </button>
          <button type="button" className="sidebar-link" onClick={() => goTo('/listing')}>
            <span className="sidebar-link-main"><Search size={16} /> <span>Vendors</span></span>
          </button>
          <button type="button" className="sidebar-link" onClick={() => goTo('/interior-designers-and-architects')}>
            <span className="sidebar-link-main"><Building2 size={16} /> <span>Architects/Designers</span></span>
          </button>
          <button type="button" className="sidebar-link" onClick={() => goTo('/my-account/tenders')}>
            <span className="sidebar-link-main"><Gavel size={16} /> <span>Open Inquiries</span></span>
          </button>
        </div>

        <div className="drawer-section-label" style={{ marginTop: 10 }}>ACCOUNT</div>
        {!user ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '6px 10px' }}>
            <button type="button" className="btn btn-outline-primary" onClick={() => goTo('/sign-up')}>
              Sign Up
            </button>
            <button type="button" className="btn btn-primary" onClick={() => goTo('/login')}>
              Login
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <NavLink to="/my-account/profile" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <span className="sidebar-link-main"><User size={16} /> <span>My Profile</span></span>
            </NavLink>
            <NavLink to="/my-account/rfq" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <span className="sidebar-link-main"><ClipboardList size={16} /> <span>Get Quotation</span></span>
            </NavLink>

            <button
              type="button"
              className={`sidebar-accordion-btn ${vendorOpen ? 'expanded' : ''}`}
              onClick={() => setVendorOpen((p) => !p)}
            >
              <span className="sidebar-link-main"><Building2 size={16} /> <span>Vendor</span></span>
              {vendorOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            {vendorOpen && (
              <div className="sidebar-submenu">
                <NavLink to="/my-account/dashboard" onClick={onClose} className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}>
                  <LayoutGrid size={15} /> <span>Dashboard</span>
                </NavLink>
                <NavLink to="/my-account/manage-listing" onClick={onClose} className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}>
                  <FileText size={15} /> <span>Vendor Listing</span>
                </NavLink>
                <NavLink to="/my-account/tenders" onClick={onClose} className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}>
                  <Gavel size={15} /> <span>Open Inquiries</span>
                </NavLink>
                <NavLink to="/my-account/inquiries" onClick={onClose} className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}>
                  <MessageSquare size={15} /> <span>Your Inquiries</span>
                </NavLink>
                <NavLink to="/my-account/upgrade-membership" onClick={onClose} className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}>
                  <Crown size={15} /> <span>Upgrade Membership</span>
                </NavLink>
                <NavLink to="/my-account/reviews" onClick={onClose} className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}>
                  <Star size={15} /> <span>Reviews</span>
                </NavLink>
              </div>
            )}

            <NavLink to="/my-account/favorites" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <span className="sidebar-link-main"><Heart size={16} /> <span>My Favorites</span></span>
            </NavLink>
            <NavLink to="/my-account/referrals" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <span className="sidebar-link-main"><Share2 size={16} /> <span>Referral Program</span></span>
            </NavLink>

            <button
              type="button"
              className={`sidebar-accordion-btn ${magazineOpen ? 'expanded' : ''}`}
              onClick={() => setMagazineOpen((p) => !p)}
            >
              <span className="sidebar-link-main"><BookOpen size={16} /> <span>Magazine</span></span>
              {magazineOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>
            {magazineOpen && (
              <div className="sidebar-submenu">
                <NavLink to="/my-account/magazine/subscription" onClick={onClose} className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}>
                  <span>Your Subscription</span>
                </NavLink>
                <NavLink to="/my-account/magazine/subscribe" onClick={onClose} className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}>
                  <span>Subscribe</span>
                </NavLink>
                <NavLink to="/my-account/magazine/history" onClick={onClose} className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}>
                  <span>History of Payment</span>
                </NavLink>
              </div>
            )}

            <NavLink to="/my-account/support-tickets" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <span className="sidebar-link-main"><LifeBuoy size={16} /> <span>Help &amp; Support</span></span>
            </NavLink>

            <button
              type="button"
              className="sidebar-signout"
              onClick={() => {
                logout();
                goTo('/login');
              }}
            >
              <LogOut size={16} /> <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
