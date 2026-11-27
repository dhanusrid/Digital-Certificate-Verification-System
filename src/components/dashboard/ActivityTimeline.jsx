import { CheckCircle2, UploadCloud, XCircle, Search, Building2, Trash2 } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';

const TYPE_META = {
  VERIFIED: { Icon: CheckCircle2, color: 'var(--color-success)', bg: 'var(--color-success-bg)' },
  UPLOADED: { Icon: UploadCloud, color: 'var(--color-royal)', bg: 'var(--color-royal-soft)' },
  REJECTED: { Icon: XCircle, color: 'var(--color-error)', bg: 'var(--color-error-bg)' },
  LOOKUP: { Icon: Search, color: '#0284C7', bg: 'var(--color-sky-soft)' },
  INSTITUTION: { Icon: Building2, color: 'var(--color-royal)', bg: 'var(--color-royal-soft)' },
  DELETED: { Icon: Trash2, color: 'var(--text-muted)', bg: 'var(--bg-surface-subtle)' },
};

export default function ActivityTimeline({ activities = [], limit = 6 }) {
  const items = activities.slice(0, limit);

  if (items.length === 0) {
    return (
      <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', padding: '16px 0' }}>
        No recent activity recorded yet.
      </p>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {items.map((item, idx) => {
        const meta = TYPE_META[item.type] || TYPE_META.LOOKUP;
        const { Icon } = meta;
        return (
          <div key={item.id} style={{ display: 'flex', gap: 12, position: 'relative' }}>
            {idx < items.length - 1 && (
              <div
                style={{
                  position: 'absolute',
                  left: 16,
                  top: 34,
                  bottom: -14,
                  width: 1,
                  backgroundColor: 'var(--border-color)',
                }}
              />
            )}
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 9,
                backgroundColor: meta.bg,
                color: meta.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                zIndex: 1,
              }}
            >
              <Icon size={16} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {item.title}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {formatDateTime(item.timestamp)}
                </span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                {item.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
