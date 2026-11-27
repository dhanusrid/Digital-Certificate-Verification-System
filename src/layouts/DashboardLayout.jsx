import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  UploadCloud,
  Award,
  SearchCheck,
  UserCircle,
  ShieldAlert,
  Building2,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import ThemeToggle from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const userLinks = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
    { label: 'My Certificates', to: '/certificates', icon: Award },
    { label: 'Upload Certificate', to: '/upload', icon: UploadCloud },
    { label: 'Verify Portal', to: '/verify', icon: SearchCheck },
    { label: 'Profile & Settings', to: '/profile', icon: UserCircle },
  ];

  const adminLinks = [
    { label: 'Admin Overview', to: '/admin/dashboard', icon: ShieldAlert },
    { label: 'Institutions', to: '/institutions', icon: Building2 },
    { label: 'All Certificates', to: '/certificates', icon: Award },
    { label: 'Verify Portal', to: '/verify', icon: SearchCheck },
    { label: 'Profile & Settings', to: '/profile', icon: UserCircle },
  ];

  const navLinks = isAdmin ? adminLinks : userLinks;

  const handleLogout = () => {
    logout();
    showToast({
      title: 'Signed out',
      message: 'Your demo session has been closed.',
      type: 'info',
    });
    navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', backgroundColor: 'var(--bg-page)' }}>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(10,18,34,0.5)',
            zIndex: 45,
          }}
          className="sidebar-backdrop"
        />
      )}

      {/* Sidebar */}
      <aside className={`app-sidebar no-print ${sidebarOpen ? 'is-open' : ''}`}>
        <div
          style={{
            height: 64,
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <BrandLogo size="sm" lightText />
          </Link>
          <button
            type="button"
            className="btn btn-ghost btn-sm sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            style={{ color: '#CBD5E1', padding: 6 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Role Pill */}
        <div style={{ padding: '16px 18px 8px' }}>
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div style={{ fontSize: '0.7rem', color: '#38BDF8', fontWeight: 700, letterSpacing: '0.06em' }}>
              {isAdmin ? 'ADMINISTRATOR CONSOLE' : 'CREDENTIAL HOLDER'}
            </div>
            <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#FFFFFF', marginTop: 2 }}>
              {user?.name}
            </div>
            <div style={{ fontSize: '0.74rem', color: '#94A3B8', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.email}
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Dashboard Navigation"
          style={{ flex: 1, padding: '12px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}
        >
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `sidebar-link ${isActive ? 'is-active' : ''}`}
              >
                <Icon size={18} />
                <span style={{ flex: 1 }}>{item.label}</span>
                <ChevronRight size={14} opacity={0.5} />
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div style={{ padding: 14, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <button
            type="button"
            onClick={handleLogout}
            className="sidebar-link"
            style={{
              width: '100%',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              color: '#FCA5A5',
            }}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header
          className="no-print"
          style={{
            height: 64,
            backgroundColor: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border-color)',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm sidebar-open-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              style={{ padding: 8 }}
            >
              <Menu size={20} />
            </button>
            <span className="badge badge-info" style={{ fontSize: '0.72rem' }}>
              Frontend Demo Mode
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ThemeToggle />
            <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-royal)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  overflow: 'hidden',
                }}
              >
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  (user?.name || 'U').charAt(0).toUpperCase()
                )}
              </div>
            </Link>
          </div>
        </header>

        <main style={{ flex: 1, padding: '28px 24px', maxWidth: 1320, width: '100%', margin: '0 auto' }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        .app-sidebar {
          width: 260px;
          background-color: #101D35;
          color: #CBD5E1;
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          height: 100vh;
          flex-shrink: 0;
          z-index: 50;
          transition: transform 220ms ease;
        }
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 10px 14px;
          border-radius: 9px;
          font-size: 0.88rem;
          font-weight: 500;
          color: #CBD5E1;
          transition: background-color 150ms, color 150ms;
        }
        .sidebar-link:hover {
          background-color: rgba(255,255,255,0.08);
          color: #FFFFFF;
        }
        .sidebar-link.is-active {
          background-color: #2563EB;
          color: #FFFFFF;
          font-weight: 600;
        }
        .sidebar-open-btn, .sidebar-close-btn, .sidebar-backdrop { display: none; }
        @media (max-width: 960px) {
          .app-sidebar {
            position: fixed;
            left: 0;
            top: 0;
            transform: translateX(-100%);
          }
          .app-sidebar.is-open {
            transform: translateX(0);
          }
          .sidebar-open-btn, .sidebar-close-btn, .sidebar-backdrop {
            display: inline-flex;
          }
        }
      `}</style>
    </div>
  );
}
