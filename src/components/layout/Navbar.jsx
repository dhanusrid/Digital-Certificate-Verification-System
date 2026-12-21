import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import ThemeToggle from '../common/ThemeToggle';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { label: 'Verify Credential', to: '/verify' },
  { label: 'Features', to: '/#features' },
  { label: 'How It Works', to: '/#how-it-works' },
  { label: 'Institutions', to: '/#institutions' },
  { label: 'FAQ', to: '/#faq' },
];

/**
 * Responsive top navigation bar for public pages.
 */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const dashboardPath = isAdmin ? '/admin/dashboard' : '/dashboard';

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header
      className="no-print"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-color)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <div
        className="container"
        style={{
          height: 68,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <Link to="/" aria-label="CertiVerify Home">
          <BrandLogo size="md" showTagline />
        </Link>

        {/* Desktop Nav */}
        <nav
          className="desktop-nav"
          aria-label="Primary Navigation"
          style={{ display: 'flex', alignItems: 'center', gap: 24 }}
        >
          {NAV_ITEMS.map((item) =>
            item.to.includes('#') ? (
              <a
                key={item.label}
                href={item.to}
                style={{
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  transition: 'color 150ms',
                }}
              >
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.label}
                to={item.to}
                style={({ isActive }) => ({
                  fontSize: '0.88rem',
                  fontWeight: 600,
                  color: isActive ? 'var(--color-royal)' : 'var(--text-secondary)',
                })}
              >
                {item.label}
              </NavLink>
            )
          )}
        </nav>

        {/* Right Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ThemeToggle />
          <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate(dashboardPath)}
                >
                  <LayoutDashboard size={15} />
                  Open Dashboard
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleLogout}
                  aria-label="Sign out"
                >
                  <LogOut size={15} />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Get Started
                  <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileOpen}
            aria-controls="public-mobile-nav"
            style={{ padding: 8 }}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="public-mobile-nav"
          style={{
            padding: '16px 24px 20px',
            borderTop: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-surface)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {NAV_ITEMS.map((item) =>
            item.to.includes('#') ? (
              <a
                key={item.label}
                href={item.to}
                onClick={() => setMobileOpen(false)}
                style={{ fontSize: '0.95rem', fontWeight: 600, padding: '6px 0', color: 'var(--text-primary)' }}
              >
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                style={({ isActive }) => ({
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  padding: '6px 0',
                  color: isActive ? 'var(--color-royal)' : 'var(--text-primary)',
                })}
              >
                {item.label}
              </NavLink>
            )
          )}
          <div style={{ display: 'flex', gap: 10, paddingTop: 8, borderTop: '1px solid var(--border-color)' }}>
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => setMobileOpen(false)}
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleLogout}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setMobileOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => setMobileOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
