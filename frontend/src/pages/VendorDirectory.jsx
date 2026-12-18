import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Building2, Mail, Phone, RefreshCw, Search } from 'lucide-react';
import axios from 'axios';
import api, { extractErrorMessage, toArray, toPlainObject } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Header from '../components/Header';
import MobileDrawer from '../components/MobileDrawer';
import Footer from '../components/Footer';
import Modal from '../components/Modal';
import VendorCard from '../components/VendorCard';

function getParamCaseInsensitive(searchParams, ...keys) {
  for (const key of keys) {
    const val = searchParams.get(key);
    if (val !== null && val !== '') return val;
  }
  const lowerKeys = keys.map((k) => k.toLowerCase());
  for (const [k, v] of searchParams.entries()) {
    if (lowerKeys.includes(k.toLowerCase()) && v !== '') {
      return v;
    }
  }
  return '';
}

function normalizeCityName(city) {
  if (!city) return '';
  if (city.trim().toLowerCase() === 'bangalore') return 'Bengaluru';
  return city.trim();
}

export default function VendorDirectory({ roleFilter = '' }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [states, setStates] = useState([]);
  const [citiesByState, setCitiesByState] = useState({});

  const [filters, setFilters] = useState(() => ({
    q: getParamCaseInsensitive(searchParams, 'q'),
    state: getParamCaseInsensitive(searchParams, 'state', 'State'),
    city: normalizeCityName(getParamCaseInsensitive(searchParams, 'city', 'City')),
    category_id: getParamCaseInsensitive(searchParams, 'category_id', 'categoryId'),
  }));

  useEffect(() => {
    const catParamName = getParamCaseInsensitive(searchParams, 'category', 'Category');
    let resolvedCatId = getParamCaseInsensitive(searchParams, 'category_id', 'categoryId');
    if (!resolvedCatId && catParamName && categories.length > 0) {
      const match = categories.find(
        (c) => c.name.toLowerCase() === catParamName.trim().toLowerCase()
      );
      if (match) resolvedCatId = String(match.id);
    }

    setFilters({
      q: getParamCaseInsensitive(searchParams, 'q'),
      state: getParamCaseInsensitive(searchParams, 'state', 'State'),
      city: normalizeCityName(getParamCaseInsensitive(searchParams, 'city', 'City')),
      category_id: resolvedCatId,
    });
    setPage(1);
  }, [searchParams, categories]);

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [listings, setListings] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const [selectedVendor, setSelectedVendor] = useState(null);
  const [inquiryVendor, setInquiryVendor] = useState(null);
  const [inquiryForm, setInquiryForm] = useState({
    sender_name: user?.full_name || '',
    sender_email: user?.email || '',
    sender_mobile: user?.mobile || '',
    subject: '',
    message: '',
  });
  const [sendingInquiry, setSendingInquiry] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [sendingReview, setSendingReview] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      api.get('/api/meta/categories', { signal: controller.signal }),
      api.get('/api/meta/locations', { signal: controller.signal }),
    ])
      .then(([catsRes, locsRes]) => {
        setCategories(toArray(catsRes.data));
        setStates(toArray(locsRes.data?.states));
        setCitiesByState(toPlainObject(locsRes.data?.cities_by_state));
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const fetchListings = useCallback(
    async (signal) => {
      setLoading(true);
      setApiError('');
      try {
        const { data } = await api.get('/api/listings', {
          params: {
            q: filters.q,
            state: filters.state,
            city: filters.city,
            category_id: filters.category_id || undefined,
            role: roleFilter || undefined,
            page,
            page_size: 12,
          },
          signal,
        });
        setListings(toArray(data?.items));
        setTotal(Number(data?.total) || 0);
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError') return;
        const msg = extractErrorMessage(err, 'Unable to reach the vendor directory service.');
        setApiError(msg);
        showToast(msg, 'error');
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [filters, page, roleFilter, showToast]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchListings(controller.signal);
    return () => controller.abort();
  }, [fetchListings]);

  const applyFilterChange = (next) => {
    setFilters(next);
    setPage(1);
    const params = new URLSearchParams();
    if (next.q) params.set('q', next.q);
    if (next.state) params.set('state', next.state);
    if (next.city) params.set('city', next.city);
    if (next.category_id) params.set('category_id', next.category_id);
    setSearchParams(params);
  };

  const toggleFavorite = async (item) => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      if (item.is_favorited) {
        await api.delete(`/api/favorites/${item.id}`);
        showToast('Removed from My Favorites.', 'info');
      } else {
        await api.post(`/api/favorites/${item.id}`);
        showToast('Added to My Favorites.');
      }
      setListings((prev) =>
        prev.map((l) => (l.id === item.id ? { ...l, is_favorited: !l.is_favorited } : l))
      );
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const openDetailModal = async (item) => {
    try {
      const { data } = await api.get(`/api/listings/${item.id}`);
      setSelectedVendor(data);
    } catch {
      setSelectedVendor(item);
    }
  };

  const handleInquiryOpen = (item) => {
    setInquiryForm({
      sender_name: user?.full_name || '',
      sender_email: user?.email || '',
      sender_mobile: user?.mobile || '',
      subject: `Inquiry for ${item.company_name}`,
      message: '',
    });
    setInquiryVendor(item);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!inquiryVendor) return;
    setSendingInquiry(true);
    try {
      await api.post('/api/inquiries', {
        vendor_listing_id: inquiryVendor.id,
        ...inquiryForm,
      });
      showToast('Inquiry sent to vendor!');
      setInquiryVendor(null);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSendingInquiry(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!selectedVendor || !reviewComment.trim()) return;
    setSendingReview(true);
    try {
      await api.post('/api/reviews', {
        vendor_listing_id: selectedVendor.id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      showToast('Review submitted!');
      setReviewComment('');
      fetchListings();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSendingReview(false);
    }
  };

  const allCities = filters.state
    ? toArray(citiesByState[filters.state])
    : Array.from(
        new Set(Object.values(toPlainObject(citiesByState)).flatMap((list) => toArray(list)))
      ).sort();

  return (
    <div className="editorial-theme page-transition" style={{ backgroundColor: 'var(--cream)' }}>
      <Header variant="editorial" onOpenMobileDrawer={() => setDrawerOpen(true)} />
      <MobileDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="section-wrap" style={{ paddingTop: 40, paddingBottom: 68 }}>
        <div className="section-header-row" style={{ marginBottom: 24 }}>
          <div>
            <div className="editorial-eyebrow">Curated Directory</div>
            <h1 className="editorial-section-title">
              {roleFilter === 'Architect/Designer'
                ? 'Architects & Interior Designers'
                : 'Verified Vendor Directory'}
            </h1>
            <p className="editorial-section-lead" style={{ marginTop: 6 }}>
              {apiError
                ? 'Could not load directory listings.'
                : `Showing ${total} listing${total === 1 ? '' : 's'} · Sample directory entries are marked as Demo.`}
            </p>
          </div>
          {user && (
            <button
              type="button"
              className="btn-editorial-outline"
              onClick={() => navigate('/my-account/manage-listing')}
            >
              Manage My Listing
            </button>
          )}
        </div>

        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid var(--border-card)',
            borderRadius: 14,
            padding: 16,
            marginBottom: 28,
            boxShadow: '0 8px 24px -16px rgba(56, 39, 31, 0.14)',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            <div className="hero-search-input-wrap">
              <Search size={15} className="hero-search-icon" />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: 36, height: 42, background: 'var(--cream)', borderColor: 'var(--border-card)' }}
                placeholder="Search vendor, keyword..."
                value={filters.q}
                onChange={(e) => applyFilterChange({ ...filters, q: e.target.value })}
              />
            </div>

            <select
              className="form-select"
              style={{ background: 'var(--cream)', borderColor: 'var(--border-card)' }}
              value={filters.state}
              onChange={(e) => applyFilterChange({ ...filters, state: e.target.value, city: '' })}
            >
              <option value="">All States</option>
              {states.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              className="form-select"
              style={{ background: 'var(--cream)', borderColor: 'var(--border-card)' }}
              value={filters.city}
              onChange={(e) => applyFilterChange({ ...filters, city: e.target.value })}
            >
              <option value="">All Cities</option>
              {allCities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              className="form-select"
              style={{ background: 'var(--cream)', borderColor: 'var(--border-card)' }}
              value={filters.category_id}
              onChange={(e) => applyFilterChange({ ...filters, category_id: e.target.value })}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="editorial-vendor-grid">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton-card">
                <div className="skeleton-shimmer" style={{ height: 200 }} />
                <div style={{ padding: 20 }}>
                  <div className="skeleton-shimmer" style={{ height: 14, width: '45%', borderRadius: 6, marginBottom: 12 }} />
                  <div className="skeleton-shimmer" style={{ height: 22, width: '80%', borderRadius: 6, marginBottom: 10 }} />
                  <div className="skeleton-shimmer" style={{ height: 42, width: '100%', borderRadius: 8 }} />
                </div>
              </div>
            ))}
          </div>
        ) : apiError ? (
          <div className="empty-state-box" style={{ background: '#FFFFFF' }}>
            <div className="empty-state-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)', borderColor: '#f3c4be' }}>
              <AlertCircle size={24} />
            </div>
            <h3>Unable to Load Vendors</h3>
            <p>{apiError}. Please verify the FastAPI backend is running and try again.</p>
            <button
              type="button"
              className="btn-editorial-primary"
              onClick={() => fetchListings()}
            >
              <RefreshCw size={15} />
              <span>Retry</span>
            </button>
          </div>
        ) : listings.length === 0 ? (
          <div className="empty-state-box" style={{ background: '#FFFFFF' }}>
            <div className="empty-state-icon"><Building2 size={24} /></div>
            <h3>No Vendors Found</h3>
            <p>No published listings matched your current filters. Try clearing one of the filters or resetting.</p>
            <button
              type="button"
              className="btn-editorial-outline"
              onClick={() => applyFilterChange({ q: '', state: '', city: '', category_id: '' })}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="editorial-vendor-grid">
            {listings.map((item, idx) => (
              <VendorCard
                key={item.id}
                item={item}
                delay={idx * 40}
                onToggleFavorite={toggleFavorite}
                onViewProfile={openDetailModal}
                onContact={handleInquiryOpen}
              />
            ))}
          </div>
        )}

        {!apiError && total > 12 && (
          <div className="pagination-bar" style={{ justifyContent: 'center', marginTop: 32 }}>
            <button
              type="button"
              className="btn-editorial-outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <span>Page {page}</span>
            <button
              type="button"
              className="btn-editorial-outline"
              disabled={page * 12 >= total}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>

      <Footer categories={categories} />

      {/* View Vendor Details Modal */}
      <Modal
        isOpen={Boolean(selectedVendor)}
        onClose={() => setSelectedVendor(null)}
        title={selectedVendor?.company_name || 'Vendor Details'}
        maxWidth={640}
      >
        {selectedVendor && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="badge badge-teal">{selectedVendor.category_name}</span>
              <span className="badge badge-gray">{selectedVendor.listing_type}</span>
              {selectedVendor.gstin && <span className="badge badge-gray">GSTIN: {selectedVendor.gstin}</span>}
              {selectedVendor.is_demo && <span className="badge badge-amber">Demo Sample Listing</span>}
            </div>

            <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6, color: 'var(--text-body)' }}>
              {selectedVendor.about}
            </p>

            <div className="form-section-card" style={{ marginBottom: 0, padding: 14 }}>
              <div style={{ fontSize: 13, marginBottom: 6 }}>
                <strong>Address:</strong> {selectedVendor.address}, {selectedVendor.area}, {selectedVendor.city}, {selectedVendor.state} - {selectedVendor.zipcode}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={async () => {
                    await api.post(`/api/listings/${selectedVendor.id}/track-contact?channel=call`).catch(() => {});
                    showToast(`Contact: ${selectedVendor.contact_no}`, 'info');
                  }}
                >
                  <Phone size={14} /> {selectedVendor.contact_no}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setSelectedVendor(null);
                    handleInquiryOpen(selectedVendor);
                  }}
                >
                  <Mail size={14} /> Send Inquiry
                </button>
              </div>
            </div>

            {user && user.id !== selectedVendor.user_id && (
              <form onSubmit={handleReviewSubmit} className="form-section-card" style={{ marginBottom: 0, padding: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 10 }}>Leave a Review</div>
                <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                  <select
                    className="form-select"
                    style={{ width: 140 }}
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>{r} Star{r > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
                <textarea
                  className="form-textarea"
                  placeholder="Share your experience working with this vendor..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 10 }} disabled={sendingReview}>
                  {sendingReview ? 'Posting...' : 'Submit Review'}
                </button>
              </form>
            )}
          </div>
        )}
      </Modal>

      {/* Direct Inquiry Modal */}
      <Modal
        isOpen={Boolean(inquiryVendor)}
        onClose={() => setInquiryVendor(null)}
        title={`Send Inquiry — ${inquiryVendor?.company_name || ''}`}
      >
        <form onSubmit={handleInquirySubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label className="form-label">Your Name <span className="req-star">*</span></label>
            <input
              type="text"
              className="form-control"
              value={inquiryForm.sender_name}
              onChange={(e) => setInquiryForm((p) => ({ ...p, sender_name: e.target.value }))}
              required
            />
          </div>
          <div className="form-grid-2">
            <div>
              <label className="form-label">Email <span className="req-star">*</span></label>
              <input
                type="email"
                className="form-control"
                value={inquiryForm.sender_email}
                onChange={(e) => setInquiryForm((p) => ({ ...p, sender_email: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="form-label">Mobile <span className="req-star">*</span></label>
              <input
                type="tel"
                className="form-control"
                value={inquiryForm.sender_mobile}
                onChange={(e) => setInquiryForm((p) => ({ ...p, sender_mobile: e.target.value }))}
                required
              />
            </div>
          </div>
          <div>
            <label className="form-label">Subject <span className="req-star">*</span></label>
            <input
              type="text"
              className="form-control"
              value={inquiryForm.subject}
              onChange={(e) => setInquiryForm((p) => ({ ...p, subject: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="form-label">Requirement / Message <span className="req-star">*</span></label>
            <textarea
              className="form-textarea"
              placeholder="Describe your product/service requirement..."
              value={inquiryForm.message}
              onChange={(e) => setInquiryForm((p) => ({ ...p, message: e.target.value }))}
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setInquiryVendor(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={sendingInquiry}>
              {sendingInquiry ? 'Sending...' : 'Send Inquiry'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
