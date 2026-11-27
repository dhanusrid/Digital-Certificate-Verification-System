export default function BrandLogo({ size = 'md', showTagline = false, lightText = false }) {
  const iconSize = size === 'sm' ? 28 : size === 'lg' ? 40 : 34;
  const titleSize = size === 'sm' ? '1.05rem' : size === 'lg' ? '1.45rem' : '1.22rem';

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="10" fill="#101D35" />
        <path
          d="M20 6L31 10.6V19.4C31 26.2 26.3 32.1 20 34C13.7 32.1 9 26.2 9 19.4V10.6L20 6Z"
          fill="#2563EB"
          fillOpacity="0.24"
          stroke="#38BDF8"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M15.2 20.2L18.5 23.5L25.4 16.5"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="29" cy="11" r="2.5" fill="#38BDF8" />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: titleSize,
            letterSpacing: '-0.03em',
            color: lightText ? '#FFFFFF' : 'var(--text-primary)',
          }}
        >
          Certi<span style={{ color: lightText ? '#38BDF8' : 'var(--color-royal)' }}>Verify</span>
        </span>
        {showTagline && (
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: 500,
              color: lightText ? 'rgba(255,255,255,0.72)' : 'var(--text-muted)',
              letterSpacing: '0.02em',
            }}
          >
            Trust Every Credential
          </span>
        )}
      </div>
    </div>
  );
}
