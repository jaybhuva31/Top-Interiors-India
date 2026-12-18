import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Loader2, Menu, Search, User, X } from 'lucide-react';
import api, { getAssetUrl, toArray } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Header({ onOpenMobileDrawer, variant = 'dashboard' }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [suggestions, setSuggestions] = useState({ categories: [], cities: [], vendors: [] });
  const searchBoxRef = useRef(null);

  useEffect(() => {
    if (variant !== 'editorial') return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [variant]);

  useEffect(() => {
    if (!searchOpen) return;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/api/meta/search-suggestions', { params: { q: query } });
        setSuggestions({
          categories: toArray(data?.categories),
          cities: toArray(data?.cities),
          vendors: toArray(data?.vendors),
        });
      } catch {
        setSuggestions({ categories: [], cities: [], vendors: [] });
      } finally {
        setSearching(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`/listing${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  const renderDropdown = () => (
    <div className="search-dropdown">
      {searching ? (
        <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--text-muted)' }}>
          <Loader2 size={14} className="spin" />
          <span>Searching directory...</span>
        </div>
      ) : (
        <>
          {suggestions.categories?.length > 0 && (
            <div>
              <div className="search-dropdown-group">Vendors Category</div>
              {suggestions.categories.map((cat) => (
                <button
                  key={`cat-${cat.id}`}
                  type="button"
                  className="search-dropdown-item"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/listing?category_id=${cat.id}`);
                  }}
                >
                  <span>{cat.name}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Category</span>
                </button>
              ))}
            </div>
          )}

          {suggestions.cities?.length > 0 && (
            <div>
              <div className="search-dropdown-group">City</div>
              {suggestions.cities.map((c) => (
                <button
                  key={`city-${c.name}`}
                  type="button"
                  className="search-dropdown-item"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/listing?city=${encodeURIComponent(c.name)}`);
                  }}
                >
                  <span>{c.name}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>City</span>
                </button>
              ))}
            </div>
          )}

          {suggestions.vendors?.length > 0 && (
            <div>
              <div className="search-dropdown-group">Vendors</div>
              {suggestions.vendors.map((v) => (
                <button
                  key={`vendor-${v.id}`}
                  type="button"
                  className="search-dropdown-item"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/listing?q=${encodeURIComponent(v.company_name)}`);
                  }}
                >
                  <span>{v.company_name}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{v.city}</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );

  if (variant === 'editorial') {
    return (
      <header className={`editorial-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="editorial-header-inner">
          <Link to="/" className="editorial-brand" aria-label="Top Interiors India Home">
            <span className="editorial-brand-mark">TI</span>
            <span className="editorial-brand-text">
              <span className="editorial-brand-name">Top Interiors</span>
              <span className="editorial-brand-sub">India</span>
            </span>
          </Link>

          <nav className="editorial-nav-center" aria-label="Primary Navigation">
            <NavLink to="/" end className={({ isActive }) => `editorial-nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/listing" className={({ isActive }) => `editorial-nav-link ${isActive ? 'active' : ''}`}>
              Vendors
            </NavLink>
            <NavLink
              to="/interior-designers-and-architects"
              className={({ isActive }) => `editorial-nav-link ${isActive ? 'active' : ''}`}
            >
              Architects &amp; Designers
            </NavLink>
            <NavLink
              to="/my-account/tenders"
              className={({ isActive }) => `editorial-nav-link ${isActive ? 'active' : ''}`}
            >
              Open Inquiries
            </NavLink>
          </nav>

          <div className="editorial-header-right" ref={searchBoxRef}>
            {!searchOpen ? (
              <button
                type="button"
                className="editorial-search-trigger"
                onClick={() => setSearchOpen(true)}
                aria-label="Search Listings"
              >
                <Search size={14} />
                <span>Search</span>
              </button>
            ) : (
              <div className="header-search-expanded">
                <form className="editorial-search-box" onSubmit={handleSearchSubmit}>
                  <Search size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                  <input
                    type="text"
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search listings, category, city..."
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 24, height: 24 }}
                    onClick={() => {
                      setQuery('');
                      setSearchOpen(false);
                    }}
                    aria-label="Close search"
                  >
                    <X size={14} />
                  </button>
                </form>
                {renderDropdown()}
              </div>
            )}

            {user ? (
              <>
                <Link to="/my-account/profile" className="editorial-account-link">
                  <span className="header-user-avatar" style={{ width: 24, height: 24 }}>
                    {user.avatar_url ? (
                      <img src={getAssetUrl(user.avatar_url)} alt={user.full_name} />
                    ) : (
                      <User size={13} />
                    )}
                  </span>
                  <span>{user.full_name}</span>
                </Link>
                <Link to="/my-account/manage-listing" className="editorial-vendor-cta">
                  <span>Vendor Portal</span>
                  <ArrowUpRight size={14} />
                </Link>
              </>
            ) : (
              <>
                <Link to="/login" className="editorial-account-link">
                  Login
                </Link>
                <Link to="/sign-up" className="editorial-vendor-cta">
                  <span>Join as Vendor</span>
                  <ArrowUpRight size={14} />
                </Link>
              </>
            )}
          </div>

          <div className="editorial-mobile-actions">
            <button
              type="button"
              className="mobile-icon-btn"
              onClick={() => navigate('/listing')}
              aria-label="Search Listings"
            >
              <Search size={18} />
            </button>
            {!user ? (
              <Link to="/login" className="editorial-vendor-cta" style={{ height: 36, padding: '0 12px', fontSize: 12.5 }}>
                Login
              </Link>
            ) : (
              <Link to="/my-account/dashboard" className="editorial-account-link" style={{ height: 36, padding: '0 12px', fontSize: 12.5 }}>
                Portal
              </Link>
            )}
            <button
              type="button"
              className="mobile-icon-btn"
              onClick={onOpenMobileDrawer}
              aria-label="Toggle menu"
            >
              <Menu size={19} />
            </button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="portal-header">
      <div className="portal-header-inner">
        <div className="portal-header-left">
          <Link to="/" className="brand-logo" aria-label="Top Interiors India Home">
            <span className="brand-logo-top">TOP</span>
            <span className="brand-logo-main">INTERIORS</span>
            <span className="brand-logo-sub">INDIA</span>
          </Link>

          <nav className="header-nav-links" aria-label="Primary Navigation">
            <NavLink to="/" end className={({ isActive }) => `header-nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/listing" className={({ isActive }) => `header-nav-link ${isActive ? 'active' : ''}`}>
              Vendors
            </NavLink>
            <NavLink
              to="/interior-designers-and-architects"
              className={({ isActive }) => `header-nav-link ${isActive ? 'active' : ''}`}
            >
              Architects/Designers
            </NavLink>
            <NavLink
              to="/my-account/tenders"
              className={({ isActive }) => `header-nav-link ${isActive ? 'active' : ''}`}
            >
              Open Inquiries
            </NavLink>
          </nav>
        </div>

        <div className="header-right-actions" ref={searchBoxRef}>
          {!searchOpen ? (
            <button
              type="button"
              className="search-pill-btn"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={15} />
              <span>Search Listings</span>
            </button>
          ) : (
            <div className="header-search-expanded">
              <form className="header-search-input-box" onSubmit={handleSearchSubmit}>
                <Search size={15} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search listings, category, city..."
                />
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: 24, height: 24 }}
                  onClick={() => {
                    setQuery('');
                    setSearchOpen(false);
                  }}
                  aria-label="Close search"
                >
                  <X size={14} />
                </button>
              </form>
              {renderDropdown()}
            </div>
          )}

          {user ? (
            <Link to="/my-account/profile" className="header-user-pill">
              <span className="header-user-avatar">
                {user.avatar_url ? (
                  <img src={getAssetUrl(user.avatar_url)} alt={user.full_name} />
                ) : (
                  <User size={15} />
                )}
              </span>
              <span>{user.full_name.toUpperCase()}</span>
            </Link>
          ) : (
            <Link to="/login" className="btn btn-outline-primary btn-sm" style={{ borderRadius: 9999 }}>
              Login
            </Link>
          )}
        </div>

        <div className="mobile-header-actions">
          <button
            type="button"
            className="mobile-icon-btn"
            onClick={() => navigate('/listing')}
            aria-label="Search Listings"
          >
            <Search size={18} />
          </button>
          {!user && (
            <Link to="/login" className="btn btn-outline-primary btn-sm" style={{ borderRadius: 8 }}>
              Login
            </Link>
          )}
          <button
            type="button"
            className="mobile-icon-btn"
            onClick={onOpenMobileDrawer}
            aria-label="Toggle menu"
          >
            <Menu size={19} />
          </button>
        </div>
      </div>
    </header>
  );
}
