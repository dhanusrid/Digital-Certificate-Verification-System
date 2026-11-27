import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, Info } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import PasswordInput from '../../components/forms/PasswordInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    try {
      const admin = login(email, password, 'admin');
      showToast({
        title: 'Admin Console Unlocked',
        message: `Signed in as ${admin.name}.`,
        type: 'success',
      });
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  const fillDemoAdmin = () => {
    setEmail('admin@certiverify.demo');
    setPassword('Admin@123');
    setError('');
  };

  return (
    <div
      className="page-enter"
      style={{
        minHeight: 'calc(100vh - 68px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
      }}
    >
      <div className="card" style={{ width: '100%', maxWidth: 440, padding: 32, borderTop: '4px solid #101D35' }}>
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <Link to="/">
            <BrandLogo size="md" />
          </Link>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: 16 }}>Admin Demo Console</h1>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Review certificate submissions, approve or reject credentials, and manage institutions.
          </p>
        </div>

        <div
          style={{
            padding: '10px 12px',
            borderRadius: 10,
            backgroundColor: 'var(--color-warning-bg)',
            border: '1px solid var(--color-warning-border)',
            fontSize: '0.78rem',
            display: 'flex',
            gap: 8,
            marginBottom: 16,
          }}
        >
          <Info size={16} color="#B45309" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Frontend Demo Admin:</strong> Not production authentication.{' '}
            <button
              type="button"
              onClick={fillDemoAdmin}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-royal)',
                fontWeight: 700,
                cursor: 'pointer',
                padding: 0,
                textDecoration: 'underline',
              }}
            >
              Auto-fill Admin Credentials
            </button>
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 8,
              backgroundColor: 'var(--color-error-bg)',
              color: 'var(--color-error)',
              fontSize: '0.84rem',
              marginBottom: 14,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label htmlFor="admin-email" className="form-label">
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@certiverify.demo"
              required
            />
          </div>

          <PasswordInput
            id="admin-password"
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <ShieldAlert size={17} />
            Sign In to Admin Console
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: 'center', fontSize: '0.84rem' }}>
          <Link to="/login" style={{ color: 'var(--color-royal)', fontWeight: 600 }}>
            Back to Credential Holder Login
          </Link>
        </div>
      </div>
    </div>
  );
}
