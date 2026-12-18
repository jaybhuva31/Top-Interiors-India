export default function StatusBadge({ status }) {
  const normalized = String(status || '').toLowerCase();
  const map = {
    open: { label: 'Open', cls: 'badge-teal' },
    new: { label: 'New', cls: 'badge-teal' },
    paid: { label: 'Paid', cls: 'badge-teal' },
    winner: { label: 'Winner', cls: 'badge-teal' },
    resolved: { label: 'Resolved', cls: 'badge-teal' },
    contacted: { label: 'Contacted', cls: 'badge-amber' },
    action_pending: { label: 'Action Pending', cls: 'badge-amber' },
    in_progress: { label: 'In Progress', cls: 'badge-amber' },
    pending: { label: 'Pending', cls: 'badge-amber' },
    quoted: { label: 'Quoted', cls: 'badge-violet' },
    closed: { label: 'Closed', cls: 'badge-gray' },
    cancelled: { label: 'Cancelled', cls: 'badge-red' },
    rejected: { label: 'Rejected', cls: 'badge-red' },
  };
  const entry = map[normalized] || { label: status || 'Unknown', cls: 'badge-gray' };
  return <span className={`badge ${entry.cls}`}>{entry.label}</span>;
}
