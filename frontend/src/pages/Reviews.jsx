import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, MessageSquareReply, RefreshCw, Star } from 'lucide-react';
import api, { extractErrorMessage, toArray } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';

export default function Reviews() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('received');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [replyTargetId, setReplyTargetId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [savingReply, setSavingReply] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const [recRes, sentRes] = await Promise.all([
        api.get('/api/reviews/received'),
        api.get('/api/reviews/sent'),
      ]);
      setReceived(toArray(recRes.data?.items));
      setSent(toArray(sentRes.data?.items));
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load reviews.');
      setApiError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const submitReply = async (reviewId) => {
    if (!replyText.trim()) return;
    setSavingReply(true);
    try {
      await api.put(`/api/reviews/${reviewId}/reply`, { vendor_reply: replyText.trim() });
      showToast('Reply published.');
      setReplyTargetId(null);
      setReplyText('');
      loadReviews();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSavingReply(false);
    }
  };

  const items = tab === 'received' ? received : sent;

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h2 className="page-title">Business Reviews</h2>
          <p className="page-subtitle">
            Manage feedback received on your listing and view reviews you have written.
          </p>
        </div>
      </div>

      <div className="tabs-bar">
        <button
          type="button"
          className={`tab-btn ${tab === 'received' ? 'active' : ''}`}
          onClick={() => setTab('received')}
        >
          Received Reviews ({received.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'sent' ? 'active' : ''}`}
          onClick={() => setTab('sent')}
        >
          Sent Reviews ({sent.length})
        </button>
      </div>

      {loading ? (
        <Loading message="Loading reviews..." />
      ) : apiError ? (
        <div className="empty-state-box">
          <div className="empty-state-icon"><AlertCircle size={24} /></div>
          <h3>Unable to Load Reviews</h3>
          <p>{apiError}</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={loadReviews}>
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon"><Star size={24} /></div>
          <h3>
            {tab === 'received'
              ? "You haven't received any reviews yet."
              : "You haven't written any reviews yet."}
          </h3>
          <p>
            {tab === 'received'
              ? 'Customer and architect reviews for your vendor listing will appear here.'
              : 'Reviews you leave on vendor directory listings will appear here.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {items.map((rev) => (
            <div key={rev.id} className="form-section-card" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                <div>
                  <strong style={{ fontSize: 15 }}>
                    {tab === 'received' ? rev.author_name : rev.vendor_name}
                  </strong>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 10 }}>
                    {new Date(rev.created_at).toLocaleDateString()}
                  </span>
                </div>
                <span className="badge badge-amber">{rev.rating} / 5 Stars</span>
              </div>

              <p style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--text-body)' }}>{rev.comment}</p>

              {rev.vendor_reply && (
                <div style={{ padding: '10px 12px', background: 'var(--primary-soft)', borderRadius: 8, fontSize: 13 }}>
                  <strong>Vendor Reply:</strong> {rev.vendor_reply}
                </div>
              )}

              {tab === 'received' && (
                <div style={{ marginTop: 10 }}>
                  {replyTargetId === rev.id ? (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <input
                        type="text"
                        className="form-control"
                        style={{ flex: 1, minWidth: 200 }}
                        placeholder="Write your reply..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                      />
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setReplyTargetId(null)}>
                        Cancel
                      </button>
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => submitReply(rev.id)} disabled={savingReply}>
                        Save Reply
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => {
                        setReplyTargetId(rev.id);
                        setReplyText(rev.vendor_reply || '');
                      }}
                    >
                      <MessageSquareReply size={14} /> {rev.vendor_reply ? 'Edit Reply' : 'Reply'}
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
