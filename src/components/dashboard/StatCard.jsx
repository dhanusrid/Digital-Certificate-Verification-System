export default function StatCard({ label, value, icon: Icon, tone = 'royal', subtext }) {
  const toneStyles = {
    royal: { bg: 'var(--color-royal-soft)', color: 'var(--color-royal)' },
    success: { bg: 'var(--color-success-bg)', color: 'var(--color-success)' },
    warning: { bg: 'var(--color-warning-bg)', color: '#B45309' },
    error: { bg: 'var(--color-error-bg)', color: 'var(--color-error)' },
    navy: { bg: 'rgba(16, 29, 53, 0.08)', color: 'var(--text-primary)' },
  };
  const activeTone = toneStyles[tone] || toneStyles.royal;

  return (
    <div className="card card-hover" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <p style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>{label}</p>
          <p
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.75rem',
              fontWeight: 800,
              marginTop: 6,
              color: 'var(--text-primary)',
              lineHeight: 1.1,
            }}
          >
            {value}
          </p>
          {subtext && (
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 6 }}>{subtext}</p>
          )}
        </div>
        {Icon && (
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 11,
              backgroundColor: activeTone.bg,
              color: activeTone.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon size={20} />
          </div>
        )}
      </div>
    </div>
  );
}
