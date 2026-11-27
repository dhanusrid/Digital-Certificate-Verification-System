import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Info } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import PasswordInput from '../../components/forms/PasswordInput';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    studentId: '',
    organization: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Full name must be at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (form.password.length < 6) next.password = 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword) next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    try {
      const created = register(form);
      showToast({
        title: 'Account created',
        message: `Welcome to CertiVerify, ${created.name}!`,
        type: 'success',
      });
      navigate('/dashboard');
    } catch (err) {
      setSubmitError(err.message);
    }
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
      <div className="card" style={{ width: '100%', maxWidth: 480, padding: 32 }}>
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <Link to="/">
            <BrandLogo size="md" />
          </Link>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: 16 }}>Create Demo Account</h1>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Register as a credential holder to upload and verify certificates.
          </p>
        </div>

        <div
          style={{
            padding: '10px 12px',
            borderRadius: 10,
            backgroundColor: 'var(--color-royal-soft)',
            fontSize: '0.78rem',
            display: 'flex',
            gap: 8,
            marginBottom: 16,
          }}
        >
          <Info size={16} color="var(--color-royal)" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>Demo registration persists locally in LocalStorage for frontend demonstration.</span>
        </div>

        {submitError && (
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
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label htmlFor="reg-name" className="form-label">
              Full Name <span style={{ color: 'var(--color-error)' }}>*</span>
            </label>
            <input
              id="reg-name"
              type="text"
              className={`form-input ${errors.name ? 'is-error' : ''}`}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Priya Sharma"
              required
            />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="reg-email" className="form-label">
              Email Address <span style={{ color: 'var(--color-error)' }}>*</span>
            </label>
            <input
              id="reg-email"
              type="email"
              className={`form-input ${errors.email ? 'is-error' : ''}`}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="priya@example.com"
              required
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label htmlFor="reg-student-id" className="form-label">
                Student / Holder ID
              </label>
              <input
                id="reg-student-id"
                type="text"
                className="form-input"
                value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                placeholder="STU-2026-XXXX"
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-org" className="form-label">
                Institution
              </label>
              <input
                id="reg-org"
                type="text"
                className="form-input"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                placeholder="University / Org"
              />
            </div>
          </div>

          <PasswordInput
            id="reg-password"
            label="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            error={errors.password}
            required
          />

          <PasswordInput
            id="reg-confirm"
            label="Confirm Password"
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            placeholder="Re-enter password"
            error={errors.confirmPassword}
            required
          />

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 6 }}>
            <UserPlus size={17} />
            Create Account
          </button>
        </form>

        <p style={{ marginTop: 18, textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--color-royal)', fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
