import { CheckCircle2, Clock, XCircle, AlertCircle } from 'lucide-react';

const STATUS_MAP = {
  VERIFIED: { label: 'Verified', className: 'badge-verified', Icon: CheckCircle2 },
  ACTIVE: { label: 'Active', className: 'badge-verified', Icon: CheckCircle2 },
  PENDING: { label: 'Pending', className: 'badge-pending', Icon: Clock },
  'PENDING REVIEW': { label: 'Pending Review', className: 'badge-pending', Icon: Clock },
  REJECTED: { label: 'Rejected', className: 'badge-rejected', Icon: XCircle },
  SUSPENDED: { label: 'Suspended', className: 'badge-rejected', Icon: XCircle },
  NOT_FOUND: { label: 'Not Found', className: 'badge-not-found', Icon: AlertCircle },
};

export default function StatusBadge({ status }) {
  const key = (status || 'PENDING').toUpperCase();
  const config = STATUS_MAP[key] || {
    label: status || 'Unknown',
    className: 'badge-neutral',
    Icon: AlertCircle,
  };
  const { Icon } = config;

  return (
    <span className={`badge ${config.className}`}>
      <Icon size={13} strokeWidth={2.3} />
      <span>{config.label}</span>
    </span>
  );
}
