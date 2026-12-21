import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

const PLATFORM_LINKS = [
  { label: 'Public Verification Portal', to: '/verify' },
  { label: 'Holder Sign In', to: '/login' },
  { label: 'Create Account', to: '/register' },
  { label: 'Admin Portal', to: '/admin/login' },
];

const SOLUTION_LINKS = [
  { label: 'QR Code Attestation', href: '/#features' },
  { label: 'Partner Institutions', href: '/#institutions' },
  { label: 'Tamper-Evident Records', href: '/#how-it-works' },
  { label: 'Compliance & FAQ', href: '/#faq' },
];

/**
 * Reusable enterprise footer for public pages.
 */
export default function Footer() {
  return (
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
            <nav aria-label="Footer Platform Links" style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.85rem' }}>
              {PLATFORM_LINKS.map((link) => (
                <Link key={link.to} to={link.to} style={{ color: '#CBD5E1' }}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '0.9rem', marginBottom: 14 }}>Solutions</h4>
            <nav aria-label="Footer Solution Links" style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.85rem' }}>
              {SOLUTION_LINKS.map((item) => (
                <a key={item.label} href={item.href} style={{ color: '#CBD5E1' }}>
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '0.9rem', marginBottom: 14 }}>Verification Trust</h4>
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
                Tamper-evident credential registry with instant QR verification and institutional audit logs.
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
          <span>Digital Certificate Verification System</span>
        </div>
      </div>
    </footer>
  );
}
