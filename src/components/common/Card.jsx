/**
 * Reusable surface card with optional header, subtitle, and action slot.
 */
export default function Card({
  title,
  subtitle,
  headerAction,
  hoverable = false,
  padding = 24,
  className = '',
  style = {},
  children,
  ...props
}) {
  const hasHeader = title || subtitle || headerAction;

  return (
    <div
      className={`card ${hoverable ? 'card-hover' : ''} ${className}`.trim()}
      style={{ padding, ...style }}
      {...props}
    >
      {hasHeader && (
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div>
            {title && (
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {title}
              </h3>
            )}
            {subtitle && (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                {subtitle}
              </p>
            )}
          </div>
          {headerAction && <div style={{ flexShrink: 0 }}>{headerAction}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
