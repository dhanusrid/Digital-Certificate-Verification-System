import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, ShieldCheck, ArrowRight, LayoutDashboard } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import ThemeToggle from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Verify Credential', to: '/verify' },
    { label: 'Features', to: '/#features' },
    { label: 'How It Works', to: '/#how-it-works' },
    { label: 'Institutions', to: '/#institutions' },
    { label: 'FAQ', to: '/#faq' },
  ];

  const dashboardPath = isAdmin ? '/admin/dashboard' : '/dashboard';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navbar */}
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
            {navItems.map((item) =>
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
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate(dashboardPath)}
                >
                  <LayoutDashboard size={15} />
                  Open Dashboard
                </button>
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
              style={{ padding: 8 }}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            style={{
              padding: '16px 24px 20px',
              borderTop: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-surface)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.to}
                onClick={() => setMobileOpen(false)}
                style={{ fontSize: '0.95rem', fontWeight: 600, padding: '6px 0', color: 'var(--text-primary)' }}
              >
                {item.label}
              </a>
            ))}
            <div style={{ display: 'flex', gap: 10, paddingTop: 8, borderTop: '1px solid var(--border-color)' }}>
              {isAuthenticated ? (
                <Link
                  to={dashboardPath}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => setMobileOpen(false)}
                >
                  Open Dashboard
                </Link>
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

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* Enterprise Footer */}
      <footer
        className="no-print"
        style={{
          backgroundColor: '#101D35',
          color: '#CBD5E1',
          padding: '56px 0 28px',
          marginTop: 48,
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 36,
              paddingBottom: 36,
              borderBottom: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <div>
              <BrandLogo size="md" lightText />
              <p style={{ marginTop: 14, fontSize: '0.86rem', color: '#94A3B8', lineHeight: 1.65 }}>
                Trust Every Credential. Verify Every Achievement. Enterprise-grade digital certificate issuance and
                instant public verification platform.
              </p>
            </div>

            <div>
              <h4 style={{ color: '#FFFFFF', fontSize: '0.9rem', marginBottom: 14 }}>Platform</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.85rem' }}>
                <Link to="/verify">Public Verification Portal</Link>
                <Link to="/login">Holder Sign In</Link>
                <Link to="/register">Create Account</Link>
                <Link to="/admin/login">Admin Demo Portal</Link>
              </div>
            </div>

            <div>
              <h4 style={{ color: '#FFFFFF', fontSize: '0.9rem', marginBottom: 14 }}>Solutions</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.85rem' }}>
                <a href="/#features">QR Code Attestation</a>
                <a href="/#institutions">Partner Institutions</a>
                <a href="/#security">Tamper-Evident Records</a>
                <a href="/#faq">Compliance & FAQ</a>
              </div>
            </div>

            <div>
              <h4 style={{ color: '#FFFFFF', fontSize: '0.9rem', marginBottom: 14 }}>Demo Notice</h4>
              <div
                style={{
                  padding: 12,
                  borderRadius: 10,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  fontSize: '0.8rem',
                  color: '#94A3B8',
                  display: 'flex',
                  gap: 8,
                }}
              >
                <ShieldCheck size={18} color="#38BDF8" style={{ flexShrink: 0 }} />
                <span>
                  Frontend SaaS Demonstration. Data is persisted locally in your browser via LocalStorage.
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              paddingTop: 22,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              fontSize: '0.8rem',
              color: '#94A3B8',
            }}
          >
            <span>© {new Date().getFullYear()} CertiVerify Platform. All rights reserved.</span>
            <span>Built with React, Vite &amp; LocalStorage Demo Architecture</span>
          </div>
        </div>
      </footer>

      <style>{`
        .mobile-menu-btn { display: none !important; }
        @media (max-width: 900px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: inline-flex !important; }
        }
      `}</style>
    </div>
  );
}
