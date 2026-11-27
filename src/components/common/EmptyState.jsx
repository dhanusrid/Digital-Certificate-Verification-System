import { FileSearch } from 'lucide-react';

export default function EmptyState({
  icon: Icon = FileSearch,
  title = 'No records found',
  description = 'Try adjusting your search or filter criteria.',
  action,
}) {
  return (
    <div
      className="card"
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 14,
          backgroundColor: 'var(--bg-surface-subtle)',
          border: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-muted)',
        }}
      >
        <Icon size={24} />
      </div>
      <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{title}</h3>
      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', maxWidth: 400 }}>{description}</p>
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}
