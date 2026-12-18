import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ChevronDown, ChevronUp, Edit3, Plus, RefreshCw, Trash2, Upload } from 'lucide-react';
import api, { extractErrorMessage, getAssetUrl, toArray, toPlainObject } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';

const INITIAL_FORM = {
  listing_type: 'Company',
  company_name: '',
  gstin: '',
  established_since: '',
  parent_company: '',
  legal_doc_url: '',
  logo_url: '',
  banner_url: '',
  gallery_urls: [],
  about: '',
  contact_no: '',
  email: '',
  address: '',
  state: '',
  city: '',
  area: '',
  zipcode: '',
  website: '',
  category_id: '',
  brands: [],
  tags: [],
  business_hours: {
    preset: 'Mon-Sat',
    main: '09:30 AM - 07:00 PM',
    sunday: 'Closed',
  },
  social_links: {
    instagram: '',
    facebook: '',
    linkedin: '',
    x: '',
  },
  is_published: true,
};

export default function ManageListing() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [listing, setListing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [listingTypeFilter, setListingTypeFilter] = useState('Company');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');

  const [categories, setCategories] = useState([]);
  const [states, setStates] = useState([]);
  const [citiesByState, setCitiesByState] = useState({});
  const [brandOptions, setBrandOptions] = useState([]);
  const [tagOptions, setTagOptions] = useState([]);
  const [brandSearch, setBrandSearch] = useState('');
  const [tagSearch, setTagSearch] = useState('');
  const [showHoursSocial, setShowHoursSocial] = useState(false);

  // Category Request Modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catReqName, setCatReqName] = useState('');
  const [catReqReason, setCatReqReason] = useState('');
  const [submittingCatReq, setSubmittingCatReq] = useState(false);

  // Delete Confirm
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const [listingRes, catsRes, locsRes, optsRes] = await Promise.all([
        api.get('/api/listing/me'),
        api.get('/api/meta/categories'),
        api.get('/api/meta/locations'),
        api.get('/api/meta/options'),
      ]);
      const rawListing = listingRes.data?.listing;
      const found = rawListing && typeof rawListing === 'object' && !Array.isArray(rawListing) ? rawListing : null;
      setListing(found);
      if (found) {
        setListingTypeFilter(found.listing_type || 'Company');
      }
      setCategories(toArray(catsRes.data));
      setStates(toArray(locsRes.data?.states));
      setCitiesByState(toPlainObject(locsRes.data?.cities_by_state));
      setBrandOptions(toArray(optsRes.data?.brands));
      setTagOptions(toArray(optsRes.data?.tags));
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load listing management data.');
      setApiError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const startCreate = () => {
    setForm({
      ...INITIAL_FORM,
      listing_type: listingTypeFilter,
      email: user?.email || '',
      contact_no: user?.mobile || '',
      state: user?.state || '',
      city: user?.city || '',
      category_id: user?.category_id ? String(user.category_id) : '',
    });
    setShowForm(true);
  };

  const startEdit = () => {
    if (!listing) return;
    setForm({
      ...INITIAL_FORM,
      ...listing,
      category_id: listing.category_id ? String(listing.category_id) : '',
      gstin: listing.gstin || '',
      established_since: listing.established_since || '',
      parent_company: listing.parent_company || '',
      legal_doc_url: listing.legal_doc_url || '',
      logo_url: listing.logo_url || '',
      banner_url: listing.banner_url || '',
      website: listing.website || '',
      gallery_urls: toArray(listing.gallery_urls),
      brands: toArray(listing.brands),
      tags: toArray(listing.tags),
      business_hours: toPlainObject(listing.business_hours).preset ? listing.business_hours : INITIAL_FORM.business_hours,
      social_links: Object.keys(toPlainObject(listing.social_links)).length > 0 ? listing.social_links : INITIAL_FORM.social_links,
    });
    setShowForm(true);
  };

  const handleFileUpload = async (field, file, folder) => {
    if (!file) return;
    setUploadingField(field);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await api.post(`/api/uploads?folder=${folder}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (field === 'gallery_urls') {
        setForm((prev) => ({ ...prev, gallery_urls: [...prev.gallery_urls, data.url] }));
      } else {
        setForm((prev) => ({ ...prev, [field]: data.url }));
      }
      showToast('File uploaded successfully.');
    } catch (err) {
      showToast(extractErrorMessage(err, 'Upload failed.'), 'error');
    } finally {
      setUploadingField('');
    }
  };

  const toggleChip = (field, value) => {
    setForm((prev) => {
      const list = prev[field] || [];
      const exists = list.includes(value);
      return {
        ...prev,
        [field]: exists ? list.filter((i) => i !== value) : [...list, value],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company_name.trim() || !form.about.trim() || !form.category_id) {
      showToast('Please complete all required company and category fields.', 'error');
      return;
    }
    if (!form.contact_no.trim() || !form.email.trim() || !form.address.trim() || !form.state || !form.city || !form.area.trim() || !form.zipcode.trim()) {
      showToast('Please complete all required contact information fields.', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        category_id: Number(form.category_id),
      };
      if (listing) {
        const { data } = await api.put('/api/listing', payload);
        setListing(data.listing);
        showToast(data.message || 'Listing updated successfully.');
      } else {
        const { data } = await api.post('/api/listing', payload);
        setListing(data.listing);
        showToast(data.message || 'Listing created successfully.');
      }
      setShowForm(false);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete('/api/listing');
      setListing(null);
      setConfirmDeleteOpen(false);
      showToast('Vendor listing deleted.', 'info');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleCategoryRequest = async (e) => {
    e.preventDefault();
    if (!catReqName.trim() || !catReqReason.trim()) return;
    setSubmittingCatReq(true);
    try {
      const { data } = await api.post('/api/meta/category-requests', {
        requested_name: catReqName.trim(),
        reason: catReqReason.trim(),
      });
      showToast(data.message);
      setCatModalOpen(false);
      setCatReqName('');
      setCatReqReason('');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmittingCatReq(false);
    }
  };

  if (loading) return <Loading message="Loading vendor listing..." />;

  if (apiError) {
    return (
      <div className="empty-state-box">
        <div className="empty-state-icon">
          <AlertCircle size={26} />
        </div>
        <h3>Unable to Load Listing Details</h3>
        <p>{apiError}</p>
        <button type="button" className="btn btn-primary" onClick={loadData}>
          <RefreshCw size={15} />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const canUploadGallery = user?.membership_plan === 'professional' || user?.membership_plan === 'premium';
  const availableCities = form.state ? toArray(citiesByState[form.state]) : [];
  const listingTags = toArray(listing?.tags);

  return (
    <div>
      <div className="page-header-row">
        <h2 className="page-title">Manage Listing</h2>
        {listing && !showForm && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={startEdit}>
              <Edit3 size={14} /> Edit Listing
            </button>
            <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => setConfirmDeleteOpen(true)}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        )}
      </div>

      <div className="info-banner">
        <AlertCircle size={17} style={{ color: 'var(--primary)', flexShrink: 0 }} />
        <span>To receive inquiries from architects and designers, list your business here.</span>
      </div>

      <hr className="section-divider" />

      {!showForm && !listing && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            <label htmlFor="listing-type-select" style={{ fontSize: 13.5, fontWeight: 600 }}>
              Listing Type :
            </label>
            <select
              id="listing-type-select"
              className="form-select"
              style={{ width: 210 }}
              value={listingTypeFilter}
              onChange={(e) => setListingTypeFilter(e.target.value)}
            >
              <option value="Company">Company</option>
              <option value="Individual Business">Individual Business</option>
            </select>
          </div>

          <div className="empty-state-box">
            <div className="empty-state-icon">
              <Plus size={26} />
            </div>
            <h3>No Listing Created Yet</h3>
            <p>
              Create your listing and connect to grow your business with Top Interiors&apos; network of professional
              services.
            </p>
            <button type="button" className="btn btn-primary" onClick={startCreate}>
              Create Your Listing
            </button>
          </div>
        </>
      )}

      {!showForm && listing && (
        <div className="form-section-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14, marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              {listing.logo_url && (
                <img
                  src={getAssetUrl(listing.logo_url)}
                  alt={listing.company_name}
                  style={{ width: 64, height: 64, borderRadius: 12, objectFit: 'cover', border: '1px solid var(--border-card)' }}
                />
              )}
              <div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <h3 style={{ fontSize: 20, fontWeight: 700 }}>{listing.company_name}</h3>
                  <span className="badge badge-teal">{listing.listing_type}</span>
                  <span className="badge badge-gray">{listing.category_name}</span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                  {listing.address}, {listing.area}, {listing.city}, {listing.state} - {listing.zipcode}
                </div>
              </div>
            </div>
          </div>

          {listing.banner_url && (
            <img
              src={getAssetUrl(listing.banner_url)}
              alt="Profile banner"
              style={{ width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 12, marginBottom: 16 }}
            />
          )}

          <p style={{ fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.6 }}>{listing.about}</p>

          <div className="form-grid-3" style={{ marginTop: 16 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Contact Number</div>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>{listing.contact_no}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Business Email</div>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>{listing.email}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>GSTIN / Since</div>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                {listing.gstin || 'N/A'} {listing.established_since ? `(${listing.established_since})` : ''}
              </div>
            </div>
          </div>

          {listingTags.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Tags</div>
              <div className="chip-grid">
                {listingTags.map((t) => (
                  <span key={t} className="select-chip selected">{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit}>
          {/* 01 Company Details */}
          <div className="form-section-card">
            <div className="form-section-title">
              <span className="section-num-badge">01</span>
              <span>Company Details</span>
            </div>

            <div className="form-grid-2">
              <div>
                <label className="form-label">Listing Type <span className="req-star">*</span></label>
                <select
                  className="form-select"
                  value={form.listing_type}
                  onChange={(e) => setForm((p) => ({ ...p, listing_type: e.target.value }))}
                >
                  <option value="Company">Company</option>
                  <option value="Individual Business">Individual Business</option>
                </select>
              </div>
              <div>
                <label className="form-label">Company Name <span className="req-star">*</span></label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter company name"
                  value={form.company_name}
                  onChange={(e) => setForm((p) => ({ ...p, company_name: e.target.value }))}
                  required
                />
              </div>

              <div>
                <label className="form-label">GSTIN (Preferred for trust)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. 24ABCDE1234F1Z5"
                  value={form.gstin}
                  onChange={(e) => setForm((p) => ({ ...p, gstin: e.target.value }))}
                />
              </div>
              <div>
                <label className="form-label">Established Since</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. 2016"
                  value={form.established_since}
                  onChange={(e) => setForm((p) => ({ ...p, established_since: e.target.value }))}
                />
              </div>

              <div>
                <label className="form-label">Parent / Registered Company Name (Optional)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Optional parent entity"
                  value={form.parent_company}
                  onChange={(e) => setForm((p) => ({ ...p, parent_company: e.target.value }))}
                />
              </div>
              <div>
                <label className="form-label">Legal Document (GST, COI, MSME)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> {uploadingField === 'legal_doc_url' ? 'Uploading...' : 'Upload Document'}
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg"
                      hidden
                      onChange={(e) => handleFileUpload('legal_doc_url', e.target.files?.[0], 'legal')}
                    />
                  </label>
                  {form.legal_doc_url && <span className="badge badge-teal">Uploaded</span>}
                </div>
              </div>

              <div>
                <label className="form-label">Set Brand Logo (PNG/JPG max 5MB)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> {uploadingField === 'logo_url' ? 'Uploading...' : 'Upload Logo'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      hidden
                      onChange={(e) => handleFileUpload('logo_url', e.target.files?.[0], 'logos')}
                    />
                  </label>
                  {form.logo_url && <span className="badge badge-teal">Logo Ready</span>}
                </div>
              </div>
              <div>
                <label className="form-label">Profile Banner (Best Fit 450x350)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> {uploadingField === 'banner_url' ? 'Uploading...' : 'Upload Banner'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      hidden
                      onChange={(e) => handleFileUpload('banner_url', e.target.files?.[0], 'banners')}
                    />
                  </label>
                  {form.banner_url && <span className="badge badge-teal">Banner Ready</span>}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 14 }}>
              <label className="form-label">
                Image Gallery ({form.gallery_urls.length} files &middot; Max 15 MB)
              </label>
              {!canUploadGallery ? (
                <div className="warning-banner" style={{ marginBottom: 0 }}>
                  <span>Image Gallery uploads require a Professional or Premium plan.</span>
                  <Link to="/my-account/upgrade-membership" className="btn btn-outline-primary btn-sm">
                    Upgrade Plan
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> Add Gallery Image
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      hidden
                      onChange={(e) => handleFileUpload('gallery_urls', e.target.files?.[0], 'gallery')}
                    />
                  </label>
                  {form.gallery_urls.map((url, idx) => (
                    <span key={idx} className="badge badge-teal">Image #{idx + 1}</span>
                  ))}
                </div>
              )}
            </div>

            <div style={{ marginTop: 14 }}>
              <label className="form-label">About Company <span className="req-star">*</span></label>
              <textarea
                className="form-textarea"
                placeholder="Describe your products, manufacturing capabilities, and service experience..."
                value={form.about}
                onChange={(e) => setForm((p) => ({ ...p, about: e.target.value }))}
                required
              />
            </div>
          </div>

          {/* 02 Contact Info */}
          <div className="form-section-card">
            <div className="form-section-title">
              <span className="section-num-badge">02</span>
              <span>Contact Info</span>
            </div>

            <div className="form-grid-2">
              <div>
                <label className="form-label">Contact No. <span className="req-star">*</span></label>
                <input
                  type="tel"
                  className="form-control"
                  value={form.contact_no}
                  onChange={(e) => setForm((p) => ({ ...p, contact_no: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="form-label">Email Address <span className="req-star">*</span></label>
                <input
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Address <span className="req-star">*</span></label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Street, building, floor..."
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="form-label">State <span className="req-star">*</span></label>
                <select
                  className="form-select"
                  value={form.state}
                  onChange={(e) => setForm((p) => ({ ...p, state: e.target.value, city: '' }))}
                  required
                >
                  <option value="">Select State</option>
                  {states.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">City <span className="req-star">*</span></label>
                <select
                  className="form-select"
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                  disabled={!form.state}
                  required
                >
                  <option value="">Select City</option>
                  {availableCities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Area / Locality <span className="req-star">*</span></label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Prahlad Nagar"
                  value={form.area}
                  onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="form-label">Zipcode / Postcode <span className="req-star">*</span></label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. 380015"
                  value={form.zipcode}
                  onChange={(e) => setForm((p) => ({ ...p, zipcode: e.target.value }))}
                  required
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Website</label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://yourcompany.com"
                  value={form.website}
                  onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {/* 03 Categories & Tags */}
          <div className="form-section-card">
            <div className="form-section-title">
              <span className="section-num-badge">03</span>
              <span>Categories &amp; Tags</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
              <div style={{ flex: 1, minWidth: 220 }}>
                <label className="form-label">Category <span className="req-star">*</span></label>
                <select
                  className="form-select"
                  value={form.category_id}
                  onChange={(e) => setForm((p) => ({ ...p, category_id: e.target.value }))}
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                style={{ height: 40 }}
                onClick={() => setCatModalOpen(true)}
              >
                Request New Category
              </button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label className="form-label">Brands</label>
              <input
                type="text"
                className="form-control"
                placeholder="Filter brands..."
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
              />
              <div className="chip-grid">
                {brandOptions
                  .filter((b) => b.toLowerCase().includes(brandSearch.toLowerCase()))
                  .map((brand) => (
                    <button
                      key={brand}
                      type="button"
                      className={`select-chip ${form.brands.includes(brand) ? 'selected' : ''}`}
                      onClick={() => toggleChip('brands', brand)}
                    >
                      {brand}
                    </button>
                  ))}
              </div>
            </div>

            <div>
              <label className="form-label">Tags <span className="req-star">*</span></label>
              <input
                type="text"
                className="form-control"
                placeholder="Filter tags..."
                value={tagSearch}
                onChange={(e) => setTagSearch(e.target.value)}
              />
              <div className="chip-grid">
                {tagOptions
                  .filter((t) => t.toLowerCase().includes(tagSearch.toLowerCase()))
                  .map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={`select-chip ${form.tags.includes(tag) ? 'selected' : ''}`}
                      onClick={() => toggleChip('tags', tag)}
                    >
                      {tag}
                    </button>
                  ))}
              </div>
            </div>
          </div>

          {/* 04 Business Hours & 05 Social Profile */}
          <div className="form-section-card">
            <button
              type="button"
              onClick={() => setShowHoursSocial((p) => !p)}
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
              }}
            >
              <span className="form-section-title" style={{ marginBottom: 0 }}>
                <span className="section-num-badge">04 &amp; 05</span>
                <span>Add Business Hours &amp; Social Media Profiles</span>
              </span>
              {showHoursSocial ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            {showHoursSocial && (
              <div style={{ marginTop: 18 }}>
                <div style={{ marginBottom: 14 }}>
                  <label className="form-label">Schedule Preset</label>
                  <div className="filter-pills" style={{ marginBottom: 0 }}>
                    {['24/7', 'Mon-Sat', 'Mon-Fri', 'Custom'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={`filter-pill ${form.business_hours?.preset === preset ? 'active' : ''}`}
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            business_hours: { ...p.business_hours, preset },
                          }))
                        }
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-grid-2" style={{ marginBottom: 16 }}>
                  <div>
                    <label className="form-label">Main Hours</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.business_hours?.main || ''}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          business_hours: { ...p.business_hours, main: e.target.value },
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className="form-label">Sunday Hours</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.business_hours?.sunday || ''}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          business_hours: { ...p.business_hours, sunday: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  {['instagram', 'facebook', 'linkedin', 'x'].map((net) => (
                    <div key={net}>
                      <label className="form-label" style={{ textTransform: 'capitalize' }}>{net}</label>
                      <input
                        type="url"
                        className="form-control"
                        placeholder={`https://${net}.com/...`}
                        value={form.social_links?.[net] || ''}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            social_links: { ...p.social_links, [net]: e.target.value },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Submit Listing'}
            </button>
          </div>
        </form>
      )}

      {/* Suggest a New Category Modal */}
      <Modal
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="Suggest a New Category"
      >
        <form onSubmit={handleCategoryRequest} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label className="form-label">Requested Category Name <span className="req-star">*</span></label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Acoustic Wall Panels"
              value={catReqName}
              onChange={(e) => setCatReqName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="form-label">Reason &amp; Description <span className="req-star">*</span></label>
            <textarea
              className="form-textarea"
              placeholder="Briefly describe this category..."
              value={catReqReason}
              onChange={(e) => setCatReqReason(e.target.value)}
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCatModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={submittingCatReq}>
              {submittingCatReq ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Vendor Listing"
        message="Are you sure you want to delete your vendor listing? This will also remove associated direct inquiries and reviews."
        confirmLabel="Delete Listing"
        loading={deleting}
      />
    </div>
  );
}
