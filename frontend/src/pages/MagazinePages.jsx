import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, BookOpen, Download, Receipt, RefreshCw } from 'lucide-react';
import api, { extractErrorMessage, toArray } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';

export function MagazineSubscription() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [orders, setOrders] = useState([]);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const res = await api.get('/api/magazine');
      setOrders(toArray(res.data?.orders));
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load magazine subscriptions.');
      setApiError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  if (loading) return <Loading message="Loading magazine subscriptions..." />;

  return (
    <div>
      <div className="page-header-row">
        <h2 className="page-title">Your Subscription</h2>
        <Link to="/my-account/magazine/subscribe" className="btn btn-primary btn-sm">
          Subscribe / Order Now
        </Link>
      </div>

      {apiError ? (
        <div className="empty-state-box">
          <div className="empty-state-icon"><AlertCircle size={24} /></div>
          <h3>Unable to Load Magazine Subscriptions</h3>
          <p>{apiError}</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={loadOrders}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon"><BookOpen size={24} /></div>
          <h3>No Active Subscription or Orders</h3>
          <p>Subscribe to TII Magazine print editions or order a single issue to view active orders here.</p>
          <Link to="/my-account/magazine/subscribe" className="btn btn-primary btn-sm">
            Subscribe / Order Now
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {orders.map((order) => (
            <div key={order.id} className="form-section-card" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <strong style={{ fontSize: 16 }}>{order.edition_label}</strong>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                    Ref: {order.transaction_ref} &middot; {new Date(order.created_at).toLocaleDateString()}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <strong>&#8377;{order.amount.toLocaleString('en-IN')}</strong>
                  <StatusBadge status={order.payment_status} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function MagazineSubscribe() {
  const { showToast } = useToast();
  const [ordering, setOrdering] = useState('');
  const [edition, setEdition] = useState('December 2026');

  const placeOrder = async (planType) => {
    setOrdering(planType);
    try {
      const { data } = await api.post('/api/magazine/order', {
        plan_type: planType,
        edition_label: edition,
      });
      showToast(data.message);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setOrdering('');
    }
  };

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h2 className="page-title">TII Magazine</h2>
          <p className="page-subtitle">Quarterly print and digital interior architecture editions.</p>
        </div>
      </div>

      <div className="plans-grid">
        <div className="plan-card popular">
          <div>
            <span className="badge badge-teal" style={{ marginBottom: 10 }}>4 PRINT EDITIONS</span>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Yearly Subscription</h3>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--primary)', marginBottom: 12 }}>
              &#8377;999/year
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
              Receive all 4 annual print editions delivered to your office or studio address.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={ordering === 'yearly'}
            onClick={() => placeOrder('yearly')}
          >
            {ordering === 'yearly' ? 'Processing...' : 'Subscribe Now'}
          </button>
        </div>

        <div className="plan-card">
          <div>
            <span className="badge badge-gray" style={{ marginBottom: 10 }}>SINGLE COPY</span>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Single Issue</h3>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--text-dark)', marginBottom: 12 }}>
              &#8377;399/copy
            </div>
            <label className="form-label">Edition</label>
            <select className="form-select" value={edition} onChange={(e) => setEdition(e.target.value)} style={{ marginBottom: 14 }}>
              <option value="December 2026">December 2026</option>
              <option value="September 2026">September 2026</option>
              <option value="June 2026">June 2026</option>
            </select>
          </div>
          <button
            type="button"
            className="btn btn-outline-primary"
            style={{ width: '100%' }}
            disabled={ordering === 'single_issue'}
            onClick={() => placeOrder('single_issue')}
          >
            {ordering === 'single_issue' ? 'Processing...' : 'Order Now'}
          </button>
        </div>

        <div className="plan-card">
          <div>
            <span className="badge badge-amber" style={{ marginBottom: 10 }}>DIGITAL EDITION</span>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Sample Magazine</h3>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--text-dark)', marginBottom: 12 }}>
              Free Preview
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
              Explore editorial highlights, vendor spotlights, and material guides in our sample digital preview.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%' }}
            onClick={() => showToast('Sample Digital Edition preview is ready in your browser.', 'info')}
          >
            <Download size={15} /> Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}

export function MagazineHistory() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [orders, setOrders] = useState([]);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const { data } = await api.get('/api/magazine');
      setOrders(toArray(data?.orders));
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load payment history.');
      setApiError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  if (loading) return <Loading message="Loading payment history..." />;

  return (
    <div>
      <div className="page-header-row">
        <h2 className="page-title">History of Payments</h2>
      </div>

      {apiError ? (
        <div className="empty-state-box">
          <div className="empty-state-icon"><AlertCircle size={24} /></div>
          <h3>Unable to Load Payment History</h3>
          <p>{apiError}</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={loadHistory}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon"><Receipt size={24} /></div>
          <h3>No payment history yet</h3>
          <p>Your TII Magazine subscription and single-issue payment receipts will appear here.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Transaction Ref</th>
                <th>Edition / Plan</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.transaction_ref}</strong></td>
                  <td>{o.edition_label}</td>
                  <td>&#8377;{o.amount.toLocaleString('en-IN')}</td>
                  <td>{new Date(o.created_at).toLocaleDateString()}</td>
                  <td><StatusBadge status={o.payment_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
