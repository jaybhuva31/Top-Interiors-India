import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Award, Building2, Copy, Mail, RefreshCw, Share2, Users } from 'lucide-react';
import api, { extractErrorMessage, toPlainObject } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';

export default function ReferralProgram() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [summary, setSummary] = useState(null);

  const loadReferrals = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const res = await api.get('/api/referrals');
      setSummary(toPlainObject(res.data));
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load referral details.');
      setApiError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadReferrals();
  }, [loadReferrals]);

  if (loading) return <Loading message="Loading referral program..." />;

  if (apiError) {
    return (
      <div className="empty-state-box">
        <div className="empty-state-icon"><AlertCircle size={24} /></div>
        <h3>Unable to Load Referral Program</h3>
        <p>{apiError}</p>
        <button type="button" className="btn btn-primary btn-sm" onClick={loadReferrals}>
          <RefreshCw size={14} /> Retry
        </button>
      </div>
    );
  }

  const code = summary?.referral_code || '';
  const shareUrl = `${window.location.origin}/sign-up?ref=${encodeURIComponent(code)}`;

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copied to clipboard.`);
    } catch {
      showToast(`Copy failed — please copy manually: ${text}`, 'info');
    }
  };

  return (
    <div>
      <div className="page-header-row">
        <h2 className="page-title">Referral Program</h2>
      </div>

      <div
        className="form-section-card"
        style={{ background: 'linear-gradient(135deg, #F7F3EC 0%, #FFFFFF 100%)', borderColor: '#E8D9C5' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, marginBottom: 18 }}>
          <div>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Share &amp; Grow Your Network</h3>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)' }}>
              Invite Vendors, Suppliers, Architects &amp; Interior Designers
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <a
              className="btn btn-outline-primary btn-sm"
              href={`https://wa.me/?text=${encodeURIComponent(`Join Top Interiors India using my referral link: ${shareUrl}`)}`}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
            <a
              className="btn btn-secondary btn-sm"
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>
            <a
              className="btn btn-secondary btn-sm"
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent('Join Top Interiors India')}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
            >
              X
            </a>
            <a
              className="btn btn-secondary btn-sm"
              href={`mailto:?subject=${encodeURIComponent('Join Top Interiors India')}&body=${encodeURIComponent(shareUrl)}`}
            >
              <Mail size={14} /> Email
            </a>
          </div>
        </div>

        <div className="form-grid-2">
          <div>
            <label className="form-label">Your Unique Referral Code</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="text" className="form-control" value={code} readOnly style={{ fontWeight: 700 }} />
              <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => copyText(code, 'Referral code')}>
                <Copy size={14} /> Copy
              </button>
            </div>
          </div>
          <div>
            <label className="form-label">Shareable Referral Link</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="text" className="form-control" value={shareUrl} readOnly />
              <button type="button" className="btn btn-primary btn-sm" onClick={() => copyText(shareUrl, 'Referral link')}>
                <Share2 size={14} /> Copy Link
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="kpi-grid-3">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Accounts Referred</div>
            <div className="kpi-value">{summary?.accounts_referred ?? 0}</div>
          </div>
          <div className="kpi-icon"><Users size={18} /></div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Listings Created</div>
            <div className="kpi-value">{summary?.listings_created ?? 0}</div>
          </div>
          <div className="kpi-icon"><Building2 size={18} /></div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Paid Memberships</div>
            <div className="kpi-value">{summary?.paid_memberships ?? 0}</div>
          </div>
          <div className="kpi-icon"><Award size={18} /></div>
        </div>
      </div>
    </div>
  );
}
