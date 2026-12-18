import { Loader2 } from 'lucide-react';

export default function Loading({ message = 'Loading...' }) {
  return (
    <div className="spinner-wrap" role="status">
      <Loader2 size={20} className="spin" style={{ color: 'var(--primary)' }} />
      <span>{message}</span>
    </div>
  );
}
