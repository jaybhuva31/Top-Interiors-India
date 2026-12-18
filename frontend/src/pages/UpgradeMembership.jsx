import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Check, Crown, RefreshCw, X } from 'lucide-react';
import api, { extractErrorMessage, toArray, toPlainObject } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';

export default function UpgradeMembership() {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState('upgrade');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [info, setInfo] = useState(null);
  const [upgradingKey, setUpgradingKey] = useState('');

  const loadMembership = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const { data } = await api.get('/api/membership');
      setInfo(toPlainObject(data));
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load membership details.');
      setApiError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadMembership();
  }, [loadMembership]);

  const handleUpgrade = async (planKey) => {
    setUpgradingKey(planKey);
    try {
      const { data } = await api.post('/api/membership/upgrade', { plan_key: planKey });
      await Promise.all([loadMembership(), refreshUser()]);
      showToast(data.message);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setUpgradingKey('');
    }
  };

  if (loading) return <Loading message="Loading membership plans..." />;

  if (apiError) {
    return (
      <div className="empty-state-box">
        <div className="empty-state-icon"><AlertCircle size={24} /></div>
        <h3>Unable to Load Membership Plans</h3>
        <p>{apiError}</p>
        <button type="button" className="btn btn-primary btn-sm" onClick={loadMembership}>
          <RefreshCw size={14} />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const currentPlan = info?.current_plan || 'free';
  const plans = toArray(info?.plans);
  const orders = toArray(info?.orders);

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h2 className="page-title">Membership</h2>
          <p className="page-subtitle">Company Vendor Membership Plans</p>
        </div>
      </div>

      <div className="tabs-bar">
        <button
          type="button"
          className={`tab-btn ${tab === 'current' ? 'active' : ''}`}
          onClick={() => setTab('current')}
        >
          Current
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'upgrade' ? 'active' : ''}`}
          onClick={() => setTab('upgrade')}
        >
          Upgrade
        </button>
      </div>

      {tab === 'current' ? (
        <div>
          <div className="form-section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="kpi-icon"><Crown size={20} /></div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Active Plan</div>
                  <div style={{ fontSize: 20, fontWeight: 700, textTransform: 'capitalize' }}>{currentPlan} Plan</div>
                </div>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setTab('upgrade')}>
                Compare / Upgrade Plans
              </button>
            </div>
            {info?.expires_at && (
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 10 }}>
                Valid until: {new Date(info.expires_at).toLocaleDateString()}
              </div>
            )}
          </div>

          <div className="form-section-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-card)', fontWeight: 700 }}>
              Membership Payment History
            </div>
            {orders.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                No paid membership transactions yet.
              </div>
            ) : (
              <div className="table-wrap" style={{ border: 'none' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Ref</th>
                      <th>Plan</th>
                      <th>Amount</th>
                      <th>Valid Until</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td><strong>{o.transaction_ref}</strong></td>
                        <td style={{ textTransform: 'capitalize' }}>{o.plan_key}</td>
                        <td>&#8377;{o.amount.toLocaleString('en-IN')}</td>
                        <td>{new Date(o.valid_until).toLocaleDateString()}</td>
                        <td><StatusBadge status={o.payment_status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="plans-grid">
            {plans.map((plan) => {
              const isCurrent = currentPlan === plan.key;
              const isPremium = plan.key === 'premium';
              const isPopular = plan.key === 'professional';
              return (
                <div
                  key={plan.key}
                  className={`plan-card ${isPopular ? 'popular' : ''} ${isPremium ? 'premium' : ''}`}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span
                        className={`badge ${isPremium ? 'badge-violet' : isPopular ? 'badge-teal' : 'badge-gray'}`}
                      >
                        {isCurrent ? 'CURRENT PLAN' : plan.badge}
                      </span>
                      <span className="badge badge-amber">{plan.discount_label}</span>
                    </div>

                    <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>{plan.name}</h3>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                      &#8377;{plan.original_price.toLocaleString('en-IN')}
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 26,
                        fontWeight: 800,
                        color: isPremium ? 'var(--premium-violet)' : 'var(--primary)',
                        margin: '4px 0 16px',
                      }}
                    >
                      {plan.billing_label}
                    </div>

                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 18px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {toArray(plan.included).map((feat) => (
                        <li key={feat} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                          <Check size={15} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                          <span>{feat}</span>
                        </li>
                      ))}
                      {toArray(plan.excluded).map((feat) => (
                        <li key={feat} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)' }}>
                          <X size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    className={`btn ${isCurrent ? 'btn-secondary' : isPremium ? 'btn-violet' : 'btn-primary'}`}
                    style={{ width: '100%' }}
                    disabled={isCurrent || upgradingKey === plan.key}
                    onClick={() => handleUpgrade(plan.key)}
                  >
                    {isCurrent
                      ? 'Current Plan'
                      : upgradingKey === plan.key
                      ? 'Updating...'
                      : `Upgrade to ${plan.name}`}
                  </button>
                </div>
              );
            })}
          </div>

          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 18 }}>
            All paid memberships carry 365-day validity. Need assistance? Visit the Help &amp; Support desk.
          </p>
        </>
      )}
    </div>
  );
}
