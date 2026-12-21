import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Building2, IdCard, Info, Mail, User, UserPlus } from 'lucide-react';
import { BrandLogo, Button, Card } from '../../components/common';
import { FormInput, PasswordInput } from '../../components/forms';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

function getPasswordStrength(password) {
  if (!password) return null;
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: 'Weak', color: 'var(--color-error)', width: '33%' };
  if (score <= 2) return { label: 'Fair', color: 'var(--color-warning)', width: '66%' };
  return { label: 'Strong', color: 'var(--color-success)', width: '100%' };
}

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
  const [submitting, setSubmitting] = useState(false);

  const { register, isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />;
  }

  const strength = getPasswordStrength(form.password);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Full name must be at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (form.password.length < 6) next.password = 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword) next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const created = await Promise.resolve(register(form));
      showToast({
        title: 'Account created',
        message: `Welcome to CertiVerify, ${created.name}!`,
        type: 'success',
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setSubmitError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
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
      <Card padding={32} style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 22 }}>
          <Link to="/">
            <BrandLogo size="md" />
          </Link>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: 16 }}>Create Account</h1>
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
            role="alert"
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

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormInput
            id="reg-name"
            label="Full Name"
            icon={User}
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="e.g. Priya Sharma"
            error={errors.name}
            autoComplete="name"
            required
          />

          <FormInput
            id="reg-email"
            label="Email Address"
            type="email"
            icon={Mail}
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="priya@example.com"
            error={errors.email}
            autoComplete="email"
            required
          />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            <FormInput
              id="reg-student-id"
              label="Student / Holder ID"
              icon={IdCard}
              value={form.studentId}
              onChange={(e) => updateField('studentId', e.target.value)}
              placeholder="STU-2026-XXXX"
            />
            <FormInput
              id="reg-org"
              label="Institution"
              icon={Building2}
              value={form.organization}
              onChange={(e) => updateField('organization', e.target.value)}
              placeholder="University / Org"
            />
          </div>

          <div>
            <PasswordInput
              id="reg-password"
              label="Password"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              error={errors.password}
              required
            />
            {strength && (
              <div style={{ marginTop: 6 }}>
                <div style={{ height: 4, borderRadius: 999, backgroundColor: 'var(--border-color)', overflow: 'hidden' }}>
                  <div style={{ width: strength.width, height: '100%', backgroundColor: strength.color, transition: 'width 200ms ease' }} />
                </div>
                <span style={{ fontSize: '0.75rem', color: strength.color, fontWeight: 600 }}>
                  Password strength: {strength.label}
                </span>
              </div>
            )}
          </div>

          <PasswordInput
            id="reg-confirm"
            label="Confirm Password"
            value={form.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            placeholder="Re-enter password"
            error={errors.confirmPassword}
            required
          />

          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={submitting}
            leftIcon={UserPlus}
            style={{ marginTop: 6 }}
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <p style={{ marginTop: 18, textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--color-royal)', fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
