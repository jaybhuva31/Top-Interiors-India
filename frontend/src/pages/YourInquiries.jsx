import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Eye, MessageSquare, RefreshCw, Search } from 'lucide-react';
import api, { extractErrorMessage, toArray } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';

export default function YourInquiries() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [activeInquiry, setActiveInquiry] = useState(null);

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    setApiError('');
    try {
      const { data } = await api.get('/api/inquiries', {
        params: {
          q,
          status_filter: statusFilter,
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
          page,
          page_size: pageSize,
        },
      });
      setItems(toArray(data?.items));
      setTotal(Number(data?.total) || 0);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load inquiries.');
      setApiError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter, dateFrom, dateTo, page, pageSize, showToast]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const handleStatusChange = async (inquiryId, nextStatus) => {
    try {
      const { data } = await api.put(`/api/inquiries/${inquiryId}`, { status: nextStatus });
      setItems((prev) => prev.map((i) => (i.id === inquiryId ? data.inquiry : i)));
      if (activeInquiry?.id === inquiryId) setActiveInquiry(data.inquiry);
      showToast('Inquiry status updated.');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="page-header-row">
        <h2 className="page-title">Inquiries</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, marginBottom: 18 }}>
        <div className="auth-input-wrap">
          <Search size={15} className="auth-input-icon" />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: 36 }}
            placeholder="Search inquiries..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          className="form-select"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="quoted">Quoted</option>
          <option value="closed">Closed</option>
        </select>

        <input
          type="date"
          className="form-control"
          title="From date"
          value={dateFrom}
          onChange={(e) => {
            setDateFrom(e.target.value);
            setPage(1);
          }}
        />
        <input
          type="date"
          className="form-control"
          title="To date"
          value={dateTo}
          onChange={(e) => {
            setDateTo(e.target.value);
            setPage(1);
          }}
        />
      </div>

      <div className="form-section-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-card)', fontWeight: 700, fontSize: 14.5 }}>
          Inquiry Details
        </div>

        {loading ? (
          <Loading message="Loading inquiries..." />
        ) : apiError ? (
          <div style={{ padding: '44px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13.5 }}>
            <AlertCircle size={26} style={{ color: 'var(--danger)', marginBottom: 8 }} />
            <div style={{ marginBottom: 12, color: 'var(--text-body)' }}>{apiError}</div>
            <button type="button" className="btn btn-outline-primary btn-sm" onClick={fetchInquiries}>
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div style={{ padding: '44px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13.5 }}>
            <MessageSquare size={26} style={{ color: 'var(--primary)', marginBottom: 8 }} />
            <div>No inquiries found matching filters.</div>
          </div>
        ) : (
          <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((inq) => (
                  <tr key={inq.id}>
                    <td><strong>{inq.sender_name}</strong></td>
                    <td>
                      <div style={{ fontSize: 12.5 }}>{inq.sender_mobile}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{inq.sender_email}</div>
                    </td>
                    <td>{inq.subject}</td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: 12.5 }}>
                      {new Date(inq.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <select
                        className="form-select"
                        style={{ height: 32, fontSize: 12.5, width: 125 }}
                        value={inq.status}
                        onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="quoted">Quoted</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => setActiveInquiry(inq)}
                      >
                        <Eye size={14} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="pagination-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>Show</span>
          <select
            className="form-select"
            style={{ width: 76, height: 34 }}
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
          >
            {[10, 20, 50, 100].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <span>entries</span>
        </div>

        <div>
          {total === 0 ? 'No records' : `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} of ${total}`}
        </div>

        {total > pageSize && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Prev
            </button>
            <button type="button" className="btn btn-secondary btn-sm" disabled={page * pageSize >= total} onClick={() => setPage((p) => p + 1)}>
              Next
            </button>
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(activeInquiry)}
        onClose={() => setActiveInquiry(null)}
        title="Inquiry Details"
      >
        {activeInquiry && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 16 }}>{activeInquiry.subject}</strong>
              <StatusBadge status={activeInquiry.status} />
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              From: <strong>{activeInquiry.sender_name}</strong> ({activeInquiry.sender_email}, {activeInquiry.sender_mobile})
            </div>
            <div className="form-section-card" style={{ marginBottom: 0, padding: 16, background: 'var(--cream)' }}>
              {activeInquiry.message}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
