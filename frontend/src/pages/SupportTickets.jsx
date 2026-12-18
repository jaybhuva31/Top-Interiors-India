import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, LifeBuoy, Plus, RefreshCw, Upload } from 'lucide-react';
import api, { extractErrorMessage, getAssetUrl, toArray } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

export default function SupportTickets() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [tickets, setTickets] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const { data } = await api.get('/api/support-tickets');
      setTickets(toArray(data?.items));
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load support tickets.');
      setApiError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleUploadScreenshot = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post('/api/uploads?folder=tickets', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setScreenshotUrl(data.url);
      showToast('Screenshot attached.');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/api/support-tickets', {
        message: message.trim(),
        screenshot_url: screenshotUrl || null,
      });
      showToast(data.message);
      setModalOpen(false);
      setMessage('');
      setScreenshotUrl('');
      loadTickets();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="form-section-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h2 className="page-title">Raise Ticket</h2>
          <p className="page-subtitle">Submit operational, listing, profile, or membership queries to the admin.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Raise Ticket
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <h3 style={{ fontSize: 17, fontWeight: 700 }}>Support Tickets History</h3>
        <span className="badge badge-gray">{tickets.length} filed</span>
      </div>

      {loading ? (
        <Loading message="Loading support tickets..." />
      ) : apiError ? (
        <div className="empty-state-box">
          <div className="empty-state-icon"><AlertCircle size={24} /></div>
          <h3>Unable to Load Support Tickets</h3>
          <p>{apiError}</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={loadTickets}>
            <RefreshCw size={14} />
            <span>Retry</span>
          </button>
        </div>
      ) : tickets.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon"><LifeBuoy size={24} /></div>
          <h3>No support tickets submitted yet.</h3>
          <p>Click &ldquo;Raise Ticket&rdquo; above whenever you need help from our vendor support desk.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {tickets.map((t) => (
            <div key={t.id} className="form-section-card" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <strong>{t.ticket_number}</strong>
                  <StatusBadge status={t.status} />
                </div>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {new Date(t.created_at).toLocaleString()}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-body)', lineHeight: 1.5 }}>{t.message}</p>
              {t.screenshot_url && (
                <div style={{ marginTop: 10 }}>
                  <a
                    href={getAssetUrl(t.screenshot_url)}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: 12.5, color: 'var(--primary)', fontWeight: 600 }}
                  >
                    View Attached Screenshot
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Raise Ticket">
        <form onSubmit={handleSubmitTicket} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="form-label">Message details <span className="req-star">*</span></label>
            <textarea
              className="form-textarea"
              placeholder="Describe your issue or question in detail..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="form-label">Attach Screenshot (optional, PNG/JPG/JPEG up to 5MB)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> {uploading ? 'Uploading...' : 'Attach Screenshot'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  hidden
                  onChange={(e) => handleUploadScreenshot(e.target.files?.[0])}
                />
              </label>
              {screenshotUrl && <span className="badge badge-teal">Attached</span>}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Raise Ticket'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
