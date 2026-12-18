import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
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
  LayoutGrid,
  LifeBuoy,
  LogOut,
  MessageSquare,
  Search,
  Share2,
  Star,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAssetUrl } from '../services/api';
import ConfirmDialog from './ConfirmDialog';

const VENDOR_ROUTES = [
  '/my-account/dashboard',
  '/my-account/manage-listing',
  '/my-account/tenders',
  '/my-account/inquiries',
  '/my-account/upgrade-membership',
  '/my-account/reviews',
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isVendorPath = VENDOR_ROUTES.some((r) => location.pathname.startsWith(r));
  const isMagazinePath = location.pathname.startsWith('/my-account/magazine');

  const [vendorOpen, setVendorOpen] = useState(isVendorPath || true);
  const [magazineOpen, setMagazineOpen] = useState(isMagazinePath);
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  const handleSignOut = () => {
    logout();
    setConfirmSignOut(false);
    navigate('/login');
  };

  return (
    <>
      <aside className="sidebar-card" aria-label="Vendor Account Sidebar">
        <div className="sidebar-user-box">
          <div className="sidebar-avatar">
            {user?.avatar_url ? (
              <img src={getAssetUrl(user.avatar_url)} alt={user.full_name} />
            ) : (
              <User size={34} strokeWidth={1.8} />
            )}
          </div>
          <h3 className="sidebar-user-name">{user?.full_name || 'Vendor'}</h3>
          <NavLink
            to="/my-account/profile"
            className={({ isActive }) => `sidebar-profile-pill ${isActive ? 'active' : ''}`}
          >
            <User size={13} />
            <span>My Profile</span>
          </NavLink>
        </div>

        <nav className="sidebar-nav">
          <Link to="/listing" className="sidebar-link">
            <span className="sidebar-link-main">
              <Search size={17} />
              <span>Search Vendor</span>
            </span>
          </Link>

          <NavLink
            to="/my-account/rfq"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-link-main">
              <ClipboardList size={17} />
              <span>Get Quotation</span>
            </span>
          </NavLink>

          <button
            type="button"
            className={`sidebar-accordion-btn ${vendorOpen ? 'expanded' : ''}`}
            onClick={() => setVendorOpen((prev) => !prev)}
          >
            <span className="sidebar-link-main">
              <Building2 size={17} />
              <span>Vendor</span>
            </span>
            {vendorOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>

          {vendorOpen && (
            <div className="sidebar-submenu">
              <NavLink
                to="/my-account/dashboard"
                className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}
              >
                <LayoutGrid size={16} />
                <span>Dashboard</span>
              </NavLink>
              <NavLink
                to="/my-account/manage-listing"
                className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}
              >
                <FileText size={16} />
                <span>Vendor Listing</span>
              </NavLink>
              <NavLink
                to="/my-account/tenders"
                className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}
              >
                <Gavel size={16} />
                <span>Open Inquiries</span>
              </NavLink>
              <NavLink
                to="/my-account/inquiries"
                className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}
              >
                <MessageSquare size={16} />
                <span>Your Inquiries</span>
              </NavLink>
              <NavLink
                to="/my-account/upgrade-membership"
                className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}
              >
                <Crown size={16} />
                <span>Upgrade Membership</span>
              </NavLink>
              <NavLink
                to="/my-account/reviews"
                className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}
              >
                <Star size={16} />
                <span>Reviews</span>
              </NavLink>
            </div>
          )}

          <NavLink
            to="/my-account/favorites"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-link-main">
              <Heart size={17} />
              <span>My Favorites</span>
            </span>
          </NavLink>

          <NavLink
            to="/my-account/referrals"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-link-main">
              <Share2 size={17} />
              <span>Referral Program</span>
            </span>
          </NavLink>

          <button
            type="button"
            className={`sidebar-accordion-btn ${magazineOpen ? 'expanded' : ''}`}
            onClick={() => setMagazineOpen((prev) => !prev)}
          >
            <span className="sidebar-link-main">
              <BookOpen size={17} />
              <span>Magazine</span>
            </span>
            {magazineOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>

          {magazineOpen && (
            <div className="sidebar-submenu">
              <NavLink
                to="/my-account/magazine/subscription"
                className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}
              >
                <span>Your Subscription</span>
              </NavLink>
              <NavLink
                to="/my-account/magazine/subscribe"
                className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}
              >
                <span>Subscribe</span>
              </NavLink>
              <NavLink
                to="/my-account/magazine/history"
                className={({ isActive }) => `sidebar-sublink ${isActive ? 'active' : ''}`}
              >
                <span>History of Payment</span>
              </NavLink>
            </div>
          )}

          <NavLink
            to="/my-account/support-tickets"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-link-main">
              <LifeBuoy size={17} />
              <span>Help &amp; Support</span>
            </span>
          </NavLink>

          <button
            type="button"
            className="sidebar-signout"
            onClick={() => setConfirmSignOut(true)}
          >
            <LogOut size={17} />
            <span>Sign out</span>
          </button>
        </nav>
      </aside>

      <ConfirmDialog
        isOpen={confirmSignOut}
        onClose={() => setConfirmSignOut(false)}
        onConfirm={handleSignOut}
        title="Sign Out"
        message="Are you sure you want to sign out of your Top Interiors India vendor account?"
        confirmLabel="Sign Out"
      />
    </>
  );
}
