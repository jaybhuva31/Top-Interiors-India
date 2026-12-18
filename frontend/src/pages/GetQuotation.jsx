import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ClipboardList, RefreshCw, Upload } from 'lucide-react';
import api, { extractErrorMessage, toArray, toPlainObject } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

export default function GetQuotation() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('request');
  const [categories, setCategories] = useState([]);
  const [citiesByState, setCitiesByState] = useState({});

  const [form, setForm] = useState({
    category_id: '',
    scope_of_work: '',
    city: '',
    state: '',
    delivery_address: '',
    pincode: '',
    estimated_budget: '',
    apply_till: '',
    delivery_date: '',
    attachments: [],
  });
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState('');
  const [activeQuotes, setActiveQuotes] = useState([]);
  const [historyQuotes, setHistoryQuotes] = useState([]);
  const [historyStatus, setHistoryStatus] = useState('all');

  // Category request modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catReqName, setCatReqName] = useState('');
  const [catReqReason, setCatReqReason] = useState('');

  useEffect(() => {
    Promise.all([api.get('/api/meta/categories'), api.get('/api/meta/locations')])
      .then(([catsRes, locsRes]) => {
        setCategories(toArray(catsRes.data));
        setCitiesByState(toPlainObject(locsRes.data?.cities_by_state));
      })
      .catch(() => {});
  }, []);

  const loadRfqs = useCallback(async () => {
    if (tab === 'request') return;
    setLoadingList(true);
    setListError('');
    try {
      if (tab === 'active') {
        const { data } = await api.get('/api/rfqs', { params: { tab: 'active' } });
        setActiveQuotes(toArray(data?.items));
      } else {
        const { data } = await api.get('/api/rfqs', {
          params: { tab: 'history', status_filter: historyStatus },
        });
        setHistoryQuotes(toArray(data?.items));
      }
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load quotation requests.');
      setListError(msg);
      showToast(msg, 'error');
    } finally {
      setLoadingList(false);
    }
  }, [tab, historyStatus, showToast]);

  useEffect(() => {
    loadRfqs();
  }, [loadRfqs]);

  const allCities = Object.entries(toPlainObject(citiesByState)).flatMap(([state, cities]) =>
    toArray(cities).map((city) => ({ city, state }))
  );

  const handleCitySelect = (selectedCity) => {
    const match = allCities.find((item) => item.city === selectedCity);
    setForm((prev) => ({
      ...prev,
      city: selectedCity,
      state: match ? match.state : prev.state,
    }));
  };

  const handleAttachmentUpload = async (file) => {
    if (!file || form.attachments.length >= 3) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post('/api/uploads?folder=rfq', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, attachments: [...prev.attachments, data.url] }));
      showToast('File attached.');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/api/rfqs', {
        ...form,
        category_id: Number(form.category_id),
        estimated_budget: Number(form.estimated_budget),
      });
      showToast(data.message);
      setForm({
        category_id: '',
        scope_of_work: '',
        city: '',
        state: '',
        delivery_address: '',
        pincode: '',
        estimated_budget: '',
        apply_till: '',
        delivery_date: '',
        attachments: [],
      });
      setTab('active');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRfqStatus = async (id, status) => {
    try {
      await api.put(`/api/rfqs/${id}/status`, { status });
      showToast(`RFQ updated to ${status}.`);
      loadRfqs();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="page-header-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h2 className="page-title">Get Quotation</h2>
          <span className="badge badge-teal">RFQ</span>
        </div>
      </div>

      <div className="tabs-bar">
        <button type="button" className={`tab-btn ${tab === 'request' ? 'active' : ''}`} onClick={() => setTab('request')}>
          Request quotes
        </button>
        <button type="button" className={`tab-btn ${tab === 'active' ? 'active' : ''}`} onClick={() => setTab('active')}>
          Active quotes
        </button>
        <button type="button" className={`tab-btn ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>
          History
        </button>
      </div>

      {tab === 'request' && (
        <form onSubmit={handlePublish} className="form-section-card">
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <label className="form-label">Business Category <span className="req-star">*</span></label>
              <select
                className="form-select"
                value={form.category_id}
                onChange={(e) => setForm((p) => ({ ...p, category_id: e.target.value }))}
                required
              >
                <option value="">Select Business Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <button type="button" className="btn btn-outline-primary btn-sm" style={{ height: 40 }} onClick={() => setCatModalOpen(true)}>
              Request New Category
            </button>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label className="form-label">Detailed Scope of Work &amp; Specifications <span className="req-star">*</span></label>
            <textarea
              className="form-textarea"
              placeholder="Specify dimensions, materials, quantities, and quality expectations..."
              value={form.scope_of_work}
              onChange={(e) => setForm((p) => ({ ...p, scope_of_work: e.target.value }))}
              required
            />
          </div>

          <div className="form-grid-2" style={{ marginBottom: 16 }}>
            <div>
              <label className="form-label">City <span className="req-star">*</span></label>
              <select
                className="form-select"
                value={form.city}
                onChange={(e) => handleCitySelect(e.target.value)}
                required
              >
                <option value="">Select City</option>
                {allCities
                  .sort((a, b) => a.city.localeCompare(b.city))
                  .map((item) => (
                    <option key={`${item.state}-${item.city}`} value={item.city}>
                      {item.city}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="form-label">State (Auto-filled from City)</label>
              <input type="text" className="form-control" value={form.state} readOnly placeholder="Auto-filled" />
            </div>

            <div>
              <label className="form-label">Delivery Address <span className="req-star">*</span></label>
              <input
                type="text"
                className="form-control"
                value={form.delivery_address}
                onChange={(e) => setForm((p) => ({ ...p, delivery_address: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="form-label">Pincode (Optional, 6 digits)</label>
              <input
                type="text"
                className="form-control"
                maxLength={6}
                value={form.pincode}
                onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
              />
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label className="form-label">Estimated Budget (&#8377;) <span className="req-star">*</span></label>
            <input
              type="number"
              className="form-control"
              min="1"
              placeholder="Enter budget amount"
              value={form.estimated_budget}
              onChange={(e) => setForm((p) => ({ ...p, estimated_budget: e.target.value }))}
              required
            />
            <div className="filter-pills" style={{ marginTop: 8, marginBottom: 0 }}>
              {[50000, 100000, 250000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className={`filter-pill ${Number(form.estimated_budget) === amt ? 'active' : ''}`}
                  onClick={() => setForm((p) => ({ ...p, estimated_budget: String(amt) }))}
                >
                  &#8377;{amt.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          <div className="form-grid-2" style={{ marginBottom: 16 }}>
            <div>
              <label className="form-label">Vendor Apply Till <span className="req-star">*</span></label>
              <input
                type="date"
                className="form-control"
                value={form.apply_till}
                onChange={(e) => setForm((p) => ({ ...p, apply_till: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="form-label">Delivery / Completion Date <span className="req-star">*</span></label>
              <input
                type="date"
                className="form-control"
                value={form.delivery_date}
                onChange={(e) => setForm((p) => ({ ...p, delivery_date: e.target.value }))}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label className="form-label">
              Drawings, Photos &amp; BOQ Files (Max 3 files, 5MB each) &middot; {form.attachments.length} / 3 files
            </label>
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> {uploading ? 'Uploading...' : 'Attach PDF / JPG / PNG'}
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                hidden
                disabled={form.attachments.length >= 3 || uploading}
                onChange={(e) => handleAttachmentUpload(e.target.files?.[0])}
              />
            </label>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Publishing...' : 'Publish'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                setForm({
                  category_id: '',
                  scope_of_work: '',
                  city: '',
                  state: '',
                  delivery_address: '',
                  pincode: '',
                  estimated_budget: '',
                  apply_till: '',
                  delivery_date: '',
                  attachments: [],
                })
              }
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {tab === 'active' && (
        loadingList ? (
          <Loading message="Loading active quotes..." />
        ) : listError ? (
          <div className="empty-state-box">
            <div className="empty-state-icon"><AlertCircle size={24} /></div>
            <h3>Unable to Load Active Quotes</h3>
            <p>{listError}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={loadRfqs}>
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        ) : activeQuotes.length === 0 ? (
          <div className="empty-state-box">
            <div className="empty-state-icon"><ClipboardList size={24} /></div>
            <h3>No Active Quotes</h3>
            <p>Publish a quotation request to receive competitive bids from verified vendors.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {activeQuotes.map((rfq) => (
              <div key={rfq.id} className="form-section-card" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <strong>{rfq.rfq_number}</strong>
                    <span className="badge badge-teal">{rfq.category_name}</span>
                    <StatusBadge status={rfq.status} />
                  </div>
                  <strong>&#8377;{rfq.estimated_budget.toLocaleString('en-IN')}</strong>
                </div>
                <p style={{ margin: '0 0 10px', fontSize: 13.5 }}>{rfq.scope_of_work}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {rfq.applications_count} vendor quote(s) &middot; Apply till {rfq.apply_till}
                  </span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => handleRfqStatus(rfq.id, 'winner')}>
                      Mark Winner
                    </button>
                    <button type="button" className="btn btn-danger-outline btn-sm" onClick={() => handleRfqStatus(rfq.id, 'cancelled')}>
                      Cancel RFQ
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'history' && (
        <>
          <div className="filter-pills">
            {[
              { key: 'all', label: 'All History' },
              { key: 'action_pending', label: 'Action Pending' },
              { key: 'winner', label: 'Winner' },
              { key: 'cancelled', label: 'Cancelled' },
            ].map((pill) => (
              <button
                key={pill.key}
                type="button"
                className={`filter-pill ${historyStatus === pill.key ? 'active' : ''}`}
                onClick={() => setHistoryStatus(pill.key)}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {loadingList ? (
            <Loading message="Loading RFQ history..." />
          ) : listError ? (
            <div className="empty-state-box">
              <div className="empty-state-icon"><AlertCircle size={24} /></div>
              <h3>Unable to Load RFQ History</h3>
              <p>{listError}</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={loadRfqs}>
                <RefreshCw size={14} /> Retry
              </button>
            </div>
          ) : historyQuotes.length === 0 ? (
            <div className="empty-state-box">
              <div className="empty-state-icon"><ClipboardList size={24} /></div>
              <h3>No RFQ History</h3>
              <p>Past and completed quotation requests appear here.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>RFQ #</th>
                    <th>Category</th>
                    <th>City</th>
                    <th>Budget</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {historyQuotes.map((item) => (
                    <tr key={item.id}>
                      <td><strong>{item.rfq_number}</strong></td>
                      <td>{item.category_name}</td>
                      <td>{item.city}</td>
                      <td>&#8377;{item.estimated_budget.toLocaleString('en-IN')}</td>
                      <td><StatusBadge status={item.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <Modal isOpen={catModalOpen} onClose={() => setCatModalOpen(false)} title="Suggest a New Category">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const { data } = await api.post('/api/meta/category-requests', {
                requested_name: catReqName,
                reason: catReqReason,
              });
              showToast(data.message);
              setCatModalOpen(false);
              setCatReqName('');
              setCatReqReason('');
            } catch (err) {
              showToast(extractErrorMessage(err), 'error');
            }
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
        >
          <div>
            <label className="form-label">Requested Category Name <span className="req-star">*</span></label>
            <input type="text" className="form-control" value={catReqName} onChange={(e) => setCatReqName(e.target.value)} required />
          </div>
          <div>
            <label className="form-label">Reason &amp; Description <span className="req-star">*</span></label>
            <textarea className="form-textarea" value={catReqReason} onChange={(e) => setCatReqReason(e.target.value)} required />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCatModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm">Submit Request</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
