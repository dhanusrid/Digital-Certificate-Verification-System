import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Info, ShieldCheck } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import PasswordInput from '../../components/forms/PasswordInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { validateLoginForm } from '../../utils/validators';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const validationErrors = validateLoginForm({ email, password });
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }
    try {
      const user = login(email, password, 'user');
      showToast({
        title: `Welcome back, ${user.name}`,
        message: 'Signed in to your credential holder dashboard.',
        type: 'success',
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  const fillDemoUser = () => {
    setEmail('aarav.mehta@certiverify.demo');
    setPassword('User@123');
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
      <div className="card" style={{ width: '100%', maxWidth: 440, padding: 32 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Link to="/">
            <BrandLogo size="md" />
          </Link>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: 18 }}>Credential Holder Sign In</h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 6 }}>
            Access your certificates, upload new credentials, and track verification status.
          </p>
        </div>

        {/* Frontend Demo Notice */}
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 10,
            backgroundColor: 'var(--color-royal-soft)',
            border: '1px solid rgba(37, 99, 235, 0.25)',
            fontSize: '0.78rem',
            color: 'var(--text-primary)',
            display: 'flex',
            gap: 8,
            marginBottom: 18,
          }}
        >
          <Info size={16} color="var(--color-royal)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Frontend Demo Auth:</strong> Stored locally in your browser (not production security).{' '}
            <button
              type="button"
              onClick={fillDemoUser}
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
              Auto-fill Demo User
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
              fontWeight: 500,
              marginBottom: 16,
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label htmlFor="login-email" className="form-label">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              className={`form-input ${fieldErrors.email ? 'is-error' : ''}`}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
              }}
              placeholder="you@example.com"
              required
            />
            {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
          </div>

          <PasswordInput
            id="login-password"
            label="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
            }}
            error={fieldErrors.password}
            required
          />

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 4 }}>
            <LogIn size={17} />
            Sign In
          </button>
        </form>

        <div
          style={{
            marginTop: 22,
            paddingTop: 18,
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            textAlign: 'center',
            fontSize: '0.85rem',
          }}
        >
          <span style={{ color: 'var(--text-secondary)' }}>
            New to CertiVerify?{' '}
            <Link to="/register" style={{ color: 'var(--color-royal)', fontWeight: 600 }}>
              Create an account
            </Link>
          </span>
          <Link
            to="/admin/login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              color: 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.82rem',
            }}
          >
            <ShieldCheck size={15} />
            Switch to Admin Demo Login
          </Link>
        </div>
      </div>
    </div>
  );
}
