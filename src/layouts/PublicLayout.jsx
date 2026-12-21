import { Link, Outlet } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import Navbar from '../components/layout/Navbar';

export default function PublicLayout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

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
