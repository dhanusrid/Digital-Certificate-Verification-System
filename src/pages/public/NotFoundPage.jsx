import { Link } from 'react-router-dom';
import { FileQuestion, Home, SearchCheck } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div
      className="page-enter container"
      style={{
        minHeight: 'calc(100vh - 220px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 20px',
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: 480,
          width: '100%',
          padding: 36,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: '50%',
            backgroundColor: 'var(--color-royal-soft)',
            color: 'var(--color-royal)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FileQuestion size={28} />
        </div>
        <div className="mono" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--color-royal)' }}>
          ERROR 404
        </div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Page Not Found</h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          The page you are looking for does not exist or may have been moved.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
          <Link to="/" className="btn btn-primary">
            <Home size={16} />
            Back to Home
          </Link>
          <Link to="/verify" className="btn btn-secondary">
            <SearchCheck size={16} />
            Verify a Certificate
          </Link>
        </div>
      </div>
    </div>
  );
}
