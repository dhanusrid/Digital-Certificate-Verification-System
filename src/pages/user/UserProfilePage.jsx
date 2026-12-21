import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Save, Lock, Bell, LogOut, Trash2, RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import PasswordInput from '../../components/forms/PasswordInput';
import StatusBadge from '../../components/common/StatusBadge';

export default function UserProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    organization: user?.organization || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
  });

  const [notifications, setNotifications] = useState(
    user?.notifications || {
      emailVerification: true,
      expiryAlerts: true,
      securityDigest: false,
    }
  );

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast({ title: 'Invalid Image', message: 'Please select a PNG or JPG image.', type: 'error' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast({ title: 'Image Too Large', message: 'Avatar image must be under 2 MB.', type: 'error' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setProfileForm((prev) => ({ ...prev, avatar: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleResetProfile = () => {
    setProfileForm({
      name: user?.name || '',
      organization: user?.organization || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
      avatar: user?.avatar || '',
    });
    setNotifications(
      user?.notifications || {
        emailVerification: true,
        expiryAlerts: true,
        securityDigest: false,
      }
    );
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile({ ...profileForm, notifications });
    showToast({
      title: 'Profile Updated',
      message: 'Your profile and notification preferences have been saved.',
      type: 'success',
    });
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) {
      showToast({ title: 'Validation Error', message: 'New password must be at least 6 characters.', type: 'error' });
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showToast({ title: 'Validation Error', message: 'New passwords do not match.', type: 'error' });
      return;
    }
    try {
      authService.updatePassword(user.id, pwForm.currentPassword, pwForm.newPassword);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast({ title: 'Password Updated', message: 'Your demo password has been changed.', type: 'success' });
    } catch (err) {
      showToast({ title: 'Update Failed', message: err.message, type: 'error' });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="page-enter" style={{ maxWidth: 920, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Profile &amp; Account Settings</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
            Manage your personal details, avatar preview, security, and notifications.
          </p>
        </div>
        <button type="button" className="btn btn-danger-outline" onClick={handleLogout}>
          <LogOut size={16} />
          Sign Out
        </button>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSaveProfile} className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <div
            style={{
              width: 78,
              height: 78,
              borderRadius: '50%',
              backgroundColor: 'var(--color-royal)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.8rem',
              fontWeight: 800,
              overflow: 'hidden',
              border: '3px solid var(--border-color)',
            }}
          >
            {profileForm.avatar ? (
              <img src={profileForm.avatar} alt={profileForm.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              (profileForm.name || 'U').charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{user?.name}</div>
              <StatusBadge status={user?.status || 'Active'} />
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              {user?.email} • <span className="mono">{user?.studentId}</span>
              {user?.joinedAt ? ` • Joined ${user.joinedAt}` : ''}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              <label
                htmlFor="avatar-upload"
                className="btn btn-secondary btn-sm"
                style={{ cursor: 'pointer' }}
              >
                <Camera size={14} />
                Change Photo
                <input id="avatar-upload" type="file" accept="image/*" onChange={handleAvatarUpload} style={{ display: 'none' }} />
              </label>
              {profileForm.avatar && (
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => setProfileForm((prev) => ({ ...prev, avatar: '' }))}
                >
                  <Trash2 size={14} />
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          <div className="form-group">
            <label htmlFor="prof-name" className="form-label">Full Name</label>
            <input
              id="prof-name"
              type="text"
              className="form-input"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="prof-org" className="form-label">Organization / Institution</label>
            <input
              id="prof-org"
              type="text"
              className="form-input"
              value={profileForm.organization}
              onChange={(e) => setProfileForm({ ...profileForm, organization: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label htmlFor="prof-phone" className="form-label">Phone Number</label>
            <input
              id="prof-phone"
              type="text"
              className="form-input"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="prof-bio" className="form-label">Professional Bio</label>
          <textarea
            id="prof-bio"
            rows={3}
            className="form-textarea"
            value={profileForm.bio}
            onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
          />
        </div>

        {/* Notification Preferences */}
        <div style={{ paddingTop: 14, borderTop: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <Bell size={17} color="var(--color-royal)" />
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Notification Preferences</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { key: 'emailVerification', label: 'Email alerts when a certificate is verified or rejected' },
              { key: 'expiryAlerts', label: 'Reminders 60 days before credential expiration' },
              { key: 'securityDigest', label: 'Monthly public verification lookup summary' },
            ].map((pref) => (
              <label key={pref.key} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.88rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={Boolean(notifications[pref.key])}
                  onChange={(e) => setNotifications({ ...notifications, [pref.key]: e.target.checked })}
                />
                <span>{pref.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost" onClick={handleResetProfile}>
            <RotateCcw size={16} />
            Reset
          </button>
          <button type="submit" className="btn btn-primary">
            <Save size={16} />
            Save Profile Changes
          </button>
        </div>
      </form>

      {/* Password Update Demo Form */}
      <form onSubmit={handlePasswordUpdate} className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Lock size={17} color="var(--color-royal)" />
          <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Update Password (Demo)</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 16 }}>
          <PasswordInput
            id="pw-current"
            label="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            required
          />
          <PasswordInput
            id="pw-new"
            label="New Password"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            required
          />
          <PasswordInput
            id="pw-confirm"
            label="Confirm New Password"
            value={pwForm.confirmPassword}
            onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
            required
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-secondary">
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
