import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ChevronRight, Eye, MessageSquare, Phone, RefreshCw, Star, Store } from 'lucide-react';
import api, { extractErrorMessage, toArray, toPlainObject } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [data, setData] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const res = await api.get('/api/dashboard/stats');
      setData(toPlainObject(res.data));
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load vendor dashboard.');
      setApiError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) return <Loading message="Loading dashboard..." />;

  if (apiError) {
    return (
      <div className="empty-state-box" style={{ minHeight: 420 }}>
        <div className="empty-state-icon" style={{ width: 64, height: 64 }}>
          <AlertCircle size={28} />
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 10 }}>Unable to Load Vendor Dashboard</h2>
        <p>{apiError}</p>
        <button type="button" className="btn btn-primary" onClick={loadDashboard}>
          <RefreshCw size={15} />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  if (!data?.has_listing) {
    return (
      <div className="empty-state-box" style={{ minHeight: 520 }}>
        <div className="empty-state-icon" style={{ width: 64, height: 64 }}>
          <Store size={28} />
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 10 }}>No Active Vendor Listing Found</h2>
        <p>
          Create and publish your business profile on Top Interiors India to start tracking real-time impressions,
          page visits, customer phone calls, WhatsApp leads, and reviews.
        </p>
        <Link to="/my-account/manage-listing" className="btn btn-primary">
          <span>Create Listing Profile</span>
          <ChevronRight size={16} />
        </Link>
      </div>
    );
  }

  const listing = toPlainObject(data?.listing);
  const stats = toPlainObject(data?.stats);
  const recent_inquiries = toArray(data?.recent_inquiries);
  const recent_reviews = toArray(data?.recent_reviews);

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h2 className="page-title">Vendor Dashboard</h2>
          <p className="page-subtitle">
            {listing.company_name} &middot; {listing.city}, {listing.state}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/my-account/manage-listing" className="btn btn-outline-primary btn-sm">
            Edit Listing
          </Link>
          <Link to="/my-account/tenders" className="btn btn-primary btn-sm">
            Browse Open Inquiries
          </Link>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Impressions &amp; Visits</div>
            <div className="kpi-value">{stats.impressions}</div>
          </div>
          <div className="kpi-icon"><Eye size={18} /></div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Total Inquiries</div>
            <div className="kpi-value">{stats.total_inquiries}</div>
            <div style={{ fontSize: 12, color: 'var(--primary)' }}>{stats.new_inquiries} new</div>
          </div>
          <div className="kpi-icon"><MessageSquare size={18} /></div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Phone / WhatsApp Leads</div>
            <div className="kpi-value">{stats.phone_calls + stats.whatsapp_leads}</div>
          </div>
          <div className="kpi-icon"><Phone size={18} /></div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Business Rating</div>
            <div className="kpi-value">{stats.average_rating || '0.0'}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{stats.total_reviews} review(s)</div>
          </div>
          <div className="kpi-icon"><Star size={18} /></div>
        </div>
      </div>

      <div className="form-grid-2">
        <div className="form-section-card" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>Recent Inquiries</h3>
            <Link to="/my-account/inquiries" style={{ fontSize: 12.5, color: 'var(--primary)', fontWeight: 600 }}>
              View All
            </Link>
          </div>
          {recent_inquiries.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>No direct inquiries received yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recent_inquiries.map((inq) => (
                <div
                  key={inq.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    border: '1px solid var(--border-card)',
                    borderRadius: 10,
                    gap: 10,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{inq.sender_name}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{inq.subject}</div>
                  </div>
                  <StatusBadge status={inq.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-section-card" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>Recent Reviews</h3>
            <Link to="/my-account/reviews" style={{ fontSize: 12.5, color: 'var(--primary)', fontWeight: 600 }}>
              View All
            </Link>
          </div>
          {recent_reviews.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>No reviews received yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recent_reviews.map((rev) => (
                <div
                  key={rev.id}
                  style={{
                    padding: '10px 12px',
                    border: '1px solid var(--border-card)',
                    borderRadius: 10,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong style={{ fontSize: 13.5 }}>{rev.author_name}</strong>
                    <span className="badge badge-amber">{rev.rating} / 5</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-body)' }}>{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
