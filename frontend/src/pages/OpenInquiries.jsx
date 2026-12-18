import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, AlertTriangle, Gavel, RefreshCw, Search } from 'lucide-react';
import axios from 'axios';
import api, { extractErrorMessage, toArray } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

export default function OpenInquiries() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('open');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [hasListing, setHasListing] = useState(false);

  const [openItems, setOpenItems] = useState([]);
  const [appliedItems, setAppliedItems] = useState([]);

  // Open filters
  const [q, setQ] = useState('');
  const [budgetOp, setBudgetOp] = useState('gte');
  const [budgetAmount, setBudgetAmount] = useState('');
  const [expiryFilter, setExpiryFilter] = useState('all');

  // Applied filter pill
  const [appliedStatus, setAppliedStatus] = useState('all');

  // Apply modal
  const [applyTarget, setApplyTarget] = useState(null);
  const [quotedAmount, setQuotedAmount] = useState('');
  const [proposalNote, setProposalNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTenders = useCallback(
    async (signal) => {
      setLoading(true);
      setApiError('');
      try {
        const [openRes, appliedRes] = await Promise.all([
          api.get('/api/tenders', {
            params: {
              q,
              budget_op: budgetOp,
              budget_amount: budgetAmount || undefined,
              expiry_filter: expiryFilter,
            },
            signal,
          }),
          api.get('/api/tenders/applied', {
            params: { status_filter: appliedStatus },
            signal,
          }),
        ]);
        setHasListing(Boolean(openRes.data?.has_listing));
        setOpenItems(toArray(openRes.data?.items));
        setAppliedItems(toArray(appliedRes.data?.items));
      } catch (err) {
        if (axios.isCancel(err) || err.name === 'CanceledError') return;
        const msg = extractErrorMessage(err, 'Unable to load open inquiries.');
        setApiError(msg);
        showToast(msg, 'error');
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [q, budgetOp, budgetAmount, expiryFilter, appliedStatus, showToast]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadTenders(controller.signal);
    return () => controller.abort();
  }, [loadTenders]);

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!applyTarget) return;
    setSubmitting(true);
    try {
      await api.post(`/api/tenders/${applyTarget.id}/apply`, {
        quoted_amount: Number(quotedAmount),
        proposal_note: proposalNote.trim(),
      });
      showToast('Quotation submitted successfully!');
      setApplyTarget(null);
      setQuotedAmount('');
      setProposalNote('');
      loadTenders();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const resetOpenFilters = () => {
    setQ('');
    setBudgetOp('gte');
    setBudgetAmount('');
    setExpiryFilter('all');
  };

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h2 className="page-title">Open Inquiries / Quotations</h2>
          <p className="page-subtitle">
            Browse verified project RFQs and track quotations you have submitted.
          </p>
        </div>
      </div>

      <div className="tabs-bar">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'open' ? 'active' : ''}`}
          onClick={() => setActiveTab('open')}
        >
          Open Quotations ({openItems.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'applied' ? 'active' : ''}`}
          onClick={() => setActiveTab('applied')}
        >
          My Applied Quotations ({appliedItems.length})
        </button>
      </div>

      {!hasListing && !loading && !apiError && (
        <div className="warning-banner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={17} />
            <span>Create and publish your business listing to submit quotations on open inquiries.</span>
          </div>
          <Link to="/my-account/manage-listing" className="btn btn-outline-primary btn-sm">
            Create Business Listing &rarr;
          </Link>
        </div>
      )}

      {apiError ? (
        <div className="empty-state-box">
          <div className="empty-state-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)', borderColor: '#f3c4be' }}>
            <AlertCircle size={24} />
          </div>
          <h3>Unable to Load Open Inquiries</h3>
          <p>{apiError}</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => loadTenders()}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      ) : activeTab === 'open' ? (
        <>
          <div className="filter-bar">
            <div className="auth-input-wrap">
              <Search size={15} className="auth-input-icon" />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: 36 }}
                placeholder="Search by specs, category, or RFQ #..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <select
                className="form-select"
                style={{ width: 124, flexShrink: 0 }}
                value={budgetOp}
                onChange={(e) => setBudgetOp(e.target.value)}
              >
                <option value="gte">Above &gt;=</option>
                <option value="lte">Below &lt;=</option>
              </select>
              <input
                type="number"
                className="form-control"
                style={{ minWidth: 110 }}
                placeholder="₹ Amount..."
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
              />
            </div>

            <select
              className="form-select"
              value={expiryFilter}
              onChange={(e) => setExpiryFilter(e.target.value)}
            >
              <option value="all">All Dates</option>
              <option value="today">Expire Today</option>
              <option value="week">Expire this week</option>
              <option value="month">Expire this month</option>
            </select>
          </div>

          {loading ? (
            <Loading message="Loading open quotations..." />
          ) : openItems.length === 0 ? (
            <div className="empty-state-box">
              <div className="empty-state-icon"><Gavel size={24} /></div>
              <h3>No Open Inquiries Found</h3>
              <p>Try adjusting your budget or search filters to view matching quotation opportunities.</p>
              {(q || budgetAmount || expiryFilter !== 'all') && (
                <button type="button" className="btn btn-outline-primary btn-sm" onClick={resetOpenFilters}>
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {openItems.map((rfq) => (
                <div key={rfq.id} className="form-section-card" style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 15, color: 'var(--dark-brown)' }}>{rfq.rfq_number}</strong>
                      <span className="badge badge-teal">{rfq.category_name}</span>
                      {rfq.is_demo && <span className="badge badge-amber">Demo Sample</span>}
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      Est. Budget: &#8377;{rfq.estimated_budget.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.55 }}>
                    {rfq.scope_of_work}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      Location: <strong>{rfq.city}, {rfq.state}</strong> &middot; Apply Till: <strong>{rfq.apply_till}</strong> &middot; Delivery: <strong>{rfq.delivery_date}</strong>
                    </div>
                    {rfq.has_applied ? (
                      <span className="badge badge-teal">Quotation Submitted</span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={!hasListing}
                        onClick={() => {
                          setQuotedAmount(String(rfq.estimated_budget));
                          setApplyTarget(rfq);
                        }}
                      >
                        Submit Quotation
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="filter-pills">
            {[
              { key: 'all', label: 'All Applied' },
              { key: 'winner', label: 'Winner' },
              { key: 'open', label: 'Open' },
              { key: 'action_pending', label: 'Action Pending' },
            ].map((pill) => (
              <button
                key={pill.key}
                type="button"
                className={`filter-pill ${appliedStatus === pill.key ? 'active' : ''}`}
                onClick={() => setAppliedStatus(pill.key)}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {loading ? (
            <Loading message="Loading applied quotations..." />
          ) : appliedItems.length === 0 ? (
            <div className="empty-state-box">
              <div className="empty-state-icon"><Gavel size={24} /></div>
              <h3>No Applied Quotations</h3>
              <p>Quotations you submit to open vendor inquiries will appear here.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>RFQ #</th>
                    <th>Category</th>
                    <th>City</th>
                    <th>Your Quote</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appliedItems.map((item) => (
                    <tr key={item.id}>
                      <td><strong>{item.rfq_number}</strong></td>
                      <td>{item.category_name}</td>
                      <td>{item.city}</td>
                      <td>&#8377;{item.quoted_amount.toLocaleString('en-IN')}</td>
                      <td><StatusBadge status={item.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={Boolean(applyTarget)}
        onClose={() => setApplyTarget(null)}
        title={`Submit Quotation — ${applyTarget?.rfq_number || ''}`}
      >
        <form onSubmit={handleApplySubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label className="form-label">Quoted Amount (&#8377;) <span className="req-star">*</span></label>
            <input
              type="number"
              className="form-control"
              min="1"
              value={quotedAmount}
              onChange={(e) => setQuotedAmount(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="form-label">Proposal &amp; Delivery Note <span className="req-star">*</span></label>
            <textarea
              className="form-textarea"
              placeholder="Include timeline, warranty, and pricing notes..."
              value={proposalNote}
              onChange={(e) => setProposalNote(e.target.value)}
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setApplyTarget(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Quotation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
