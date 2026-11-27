import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  ShieldCheck,
  QrCode,
  FileCheck2,
  Building2,
  Lock,
  Zap,
  Globe,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  Award,
} from 'lucide-react';
import { INITIAL_INSTITUTIONS } from '../../data/mockData';

function AnimatedCounter({ target, suffix = '' }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1100;
    const stepTime = 20;
    const steps = duration / stepTime;
    const increment = target / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [target]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

const FEATURES = [
  {
    icon: QrCode,
    title: 'Instant QR Attestation',
    desc: 'Every digital credential embeds a unique scannable QR code linked directly to the verification registry.',
  },
  {
    icon: ShieldCheck,
    title: 'Tamper-Evident Records',
    desc: 'Structured credential metadata with clear issuer attribution, expiry tracking, and audit references.',
  },
  {
    icon: Zap,
    title: 'Sub-Second Lookup',
    desc: 'Employers and admissions teams verify any Certificate ID in seconds without phone calls or emails.',
  },
  {
    icon: Building2,
    title: 'Institution Registry',
    desc: 'Centralized onboarding and accreditation tracking for universities, academies, and certification boards.',
  },
  {
    icon: FileCheck2,
    title: 'Multi-Step Submission',
    desc: 'Guided credential upload workflow with file validation, PDF/image previews, and submission references.',
  },
  {
    icon: Globe,
    title: 'Exportable & Printable',
    desc: 'Download high-resolution credential certificates or print official verification reports on demand.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Submit Credential',
    desc: 'Holders or institutions upload credential metadata and supporting PDF/image documentation.',
  },
  {
    step: '02',
    title: 'Authority Review',
    desc: 'Administrators inspect the submitted document and approve or flag discrepancies with audit notes.',
  },
  {
    step: '03',
    title: 'QR & ID Issuance',
    desc: 'Approved records receive an active verified status, downloadable credential, and QR verification link.',
  },
  {
    step: '04',
    title: 'Public Verification',
    desc: 'Anyone can search the Certificate ID or scan the QR code to confirm authenticity immediately.',
  },
];

const FAQS = [
  {
    q: 'How does CertiVerify validate a Certificate ID?',
    a: 'Enter any Certificate ID in the public verification portal or scan its QR code. CertiVerify checks the registry and displays Verified, Pending, Rejected, or Not Found with full issuer metadata.',
  },
  {
    q: 'What happens if an unknown Certificate ID is searched?',
    a: 'Unknown or unregistered IDs always return a clear "Not Found" status. CertiVerify never fabricates or assumes a verified result.',
  },
  {
    q: 'Is this connected to a live backend database?',
    a: 'This is a frontend SaaS demonstration built with React and LocalStorage. Its service layer is structured for seamless integration with Java Spring Boot and MySQL.',
  },
  {
    q: 'Can I test both User and Admin workflows?',
    a: 'Yes! Use the User Login to upload and manage credentials, or sign in via the Admin Demo Portal to approve/reject submissions and manage institutions.',
  },
];

export default function LandingPage() {
  const [searchId, setSearchId] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const navigate = useNavigate();

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    const trimmed = searchId.trim();
    if (!trimmed) {
      navigate('/verify');
      return;
    }
    navigate(`/verify?id=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="page-enter">
      {/* HERO SECTION */}
      <section
        style={{
          backgroundColor: '#101D35',
          color: '#FFFFFF',
          padding: '76px 0 84px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: 780, margin: '0 auto', textAlign: 'center' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 14px',
                borderRadius: 999,
                backgroundColor: 'rgba(56, 189, 248, 0.14)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                color: '#38BDF8',
                fontSize: '0.8rem',
                fontWeight: 600,
                marginBottom: 20,
              }}
            >
              <ShieldCheck size={15} />
              Enterprise Digital Credential Verification Platform
            </span>

            <h1
              style={{
                color: '#FFFFFF',
                fontSize: 'clamp(2.1rem, 4.5vw, 3.35rem)',
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: '-0.03em',
              }}
            >
              Verify Digital Credentials with Confidence.
            </h1>

            <p
              style={{
                marginTop: 18,
                fontSize: '1.08rem',
                color: '#CBD5E1',
                maxWidth: 620,
                marginLeft: 'auto',
                marginRight: 'auto',
                lineHeight: 1.65,
              }}
            >
              Trust Every Credential. Verify Every Achievement. Instant, tamper-evident certificate verification for
              universities, employers, and credential holders.
            </p>

            {/* Direct Homepage Certificate Search */}
            <form
              onSubmit={handleVerifySubmit}
              style={{
                marginTop: 34,
                backgroundColor: '#FFFFFF',
                padding: 8,
                borderRadius: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25)',
                maxWidth: 640,
                marginLeft: 'auto',
                marginRight: 'auto',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1, minWidth: 220, display: 'flex', alignItems: 'center', paddingLeft: 12, gap: 10 }}>
                <Search size={19} color="#64748B" />
                <input
                  type="text"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  placeholder="Enter Certificate ID (e.g. CV-2026-849201)"
                  aria-label="Certificate ID"
                  style={{
                    border: 'none',
                    outline: 'none',
                    width: '100%',
                    fontSize: '0.95rem',
                    color: '#0F172A',
                    backgroundColor: 'transparent',
                  }}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg" style={{ borderRadius: 10 }}>
                Verify Now
                <ArrowRight size={17} />
              </button>
            </form>

            {/* Quick Sample IDs */}
            <div
              style={{
                marginTop: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: 8,
                fontSize: '0.8rem',
                color: '#94A3B8',
              }}
            >
              <span>Try sample IDs:</span>
              {['CV-2026-849201', 'CV-2026-550192', 'CV-2026-118204'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => navigate(`/verify?id=${sample}`)}
                  className="mono"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: '#E2E8F0',
                    padding: '4px 10px',
                    borderRadius: 6,
                    fontSize: '0.76rem',
                    cursor: 'pointer',
                  }}
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ANIMATED STATISTICS */}
      <section style={{ padding: '0 0 24px', marginTop: -34, position: 'relative', zIndex: 5 }}>
        <div className="container">
          <div
            className="card"
            style={{
              padding: '28px 24px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 24,
              textAlign: 'center',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--color-royal)' }}>
                <AnimatedCounter target={48290} suffix="+" />
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Credentials Verified
              </div>
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
                <AnimatedCounter target={142} suffix="+" />
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Partner Institutions
              </div>
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--color-success)' }}>
                99.98%
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Registry Accuracy
              </div>
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
                &lt; 0.4s
              </div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Average Lookup Time
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" style={{ padding: '64px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 44px' }}>
            <span className="badge badge-info">Platform Capabilities</span>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginTop: 10 }}>
              Built for Modern Credential Trust
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: 10 }}>
              Everything institutions, holders, and verifiers need in one unified SaaS workflow.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="card card-hover" style={{ padding: 24 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 11,
                      backgroundColor: 'var(--color-royal-soft)',
                      color: 'var(--color-royal)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 16,
                    }}
                  >
                    <Icon size={22} />
                  </div>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{feat.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.6 }}>
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" style={{ padding: '64px 0', backgroundColor: 'var(--bg-surface)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto 44px' }}>
            <span className="badge badge-info">Verification Lifecycle</span>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginTop: 10 }}>How CertiVerify Works</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="card"
                style={{ padding: 24, backgroundColor: 'var(--bg-page)' }}
              >
                <span
                  className="mono"
                  style={{
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: 'var(--color-royal)',
                  }}
                >
                  STEP {item.step}
                </span>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginTop: 8 }}>{item.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 8, lineHeight: 1.6 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECURITY & TRUST */}
      <section id="security" style={{ padding: '64px 0' }}>
        <div className="container">
          <div
            className="card"
            style={{
              padding: '36px 32px',
              backgroundColor: '#101D35',
              color: '#FFFFFF',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 32,
              alignItems: 'center',
            }}
          >
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  color: '#38BDF8',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                }}
              >
                <Lock size={15} />
                SECURITY &amp; COMPLIANCE
              </span>
              <h2 style={{ color: '#FFFFFF', fontSize: '1.85rem', fontWeight: 800, marginTop: 10 }}>
                Zero-Guesswork Verification Integrity
              </h2>
              <p style={{ color: '#CBD5E1', marginTop: 12, lineHeight: 1.65, fontSize: '0.95rem' }}>
                Every credential check produces a unique verification reference, tracks expiry status automatically,
                and logs audit activity for complete institutional transparency.
              </p>
              <div style={{ marginTop: 22, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to="/verify" className="btn btn-primary">
                  Open Verification Portal
                </Link>
                <Link to="/admin/login" className="btn btn-secondary" style={{ backgroundColor: 'rgba(255,255,255,0.1)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.2)' }}>
                  Try Admin Console
                </Link>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                'Strict ID matching — unknown IDs never return false positives',
                'Role-separated User & Administrator demo consoles',
                'Expiry alerts & real-time credential status updates',
                'Clean service layer ready for Spring Boot + MySQL APIs',
              ].map((point) => (
                <div
                  key={point}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 16px',
                    borderRadius: 10,
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    fontSize: '0.9rem',
                  }}
                >
                  <CheckCircle2 size={18} color="#38BDF8" style={{ flexShrink: 0 }} />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* INSTITUTION SHOWCASE */}
      <section id="institutions" style={{ padding: '48px 0 64px' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto 36px' }}>
            <span className="badge badge-info">Trusted Network</span>
            <h2 style={{ fontSize: '1.9rem', fontWeight: 800, marginTop: 10 }}>
              Sample Accredited Institutions
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>
            {INITIAL_INSTITUTIONS.map((inst) => (
              <div key={inst.id} className="card card-hover" style={{ padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 9,
                      backgroundColor: 'var(--color-royal-soft)',
                      color: 'var(--color-royal)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Award size={18} />
                  </div>
                  <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {inst.id}
                  </span>
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{inst.name}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  {inst.type} • {inst.location}
                </p>
                <div style={{ marginTop: 12, fontSize: '0.78rem', color: 'var(--color-royal)', fontWeight: 600 }}>
                  {inst.issuedCount.toLocaleString()} credentials issued
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" style={{ padding: '64px 0', backgroundColor: 'var(--bg-surface)' }}>
        <div className="container" style={{ maxWidth: 820 }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <span className="badge badge-info">FAQ</span>
            <h2 style={{ fontSize: '1.9rem', fontWeight: 800, marginTop: 10 }}>Frequently Asked Questions</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="card" style={{ overflow: 'hidden' }}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    style={{
                      width: '100%',
                      padding: '18px 20px',
                      background: 'transparent',
                      border: 'none',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      cursor: 'pointer',
                      textAlign: 'left',
                      color: 'var(--text-primary)',
                      fontWeight: 700,
                      fontSize: '0.96rem',
                    }}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 180ms',
                        flexShrink: 0,
                      }}
                    />
                  </button>
                  {isOpen && (
                    <div style={{ padding: '0 20px 18px', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
