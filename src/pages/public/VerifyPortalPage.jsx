import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  QrCode,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  Printer,
  Download,
  ShieldCheck,
  History,
  Share2,
  RotateCcw,
} from 'lucide-react';
import { certificateService } from '../../services/certificateService';
import CertificatePreviewCard from '../../components/certificates/CertificatePreviewCard';
import StatusBadge from '../../components/common/StatusBadge';
import { formatDateTime, getExpiryInfo } from '../../utils/formatters';
import { downloadDemoCertificate } from '../../utils/certificateGenerator';
import { useToast } from '../../context/ToastContext';

export default function VerifyPortalPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const [query, setQuery] = useState(searchParams.get('id') || '');
  const [qrInput, setQrInput] = useState('');
  const [showQrModal, setShowQrModal] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [inputError, setInputError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => certificateService.getVerificationHistory());

  const runVerification = (rawInput, source = 'Public Portal Search') => {
    const cleaned = extractCertificateId(rawInput);
    if (!cleaned) return;

    setIsSearching(true);
    setTimeout(() => {
      const outcome = certificateService.verifyPublicCertificate(cleaned, source);
      setResult(outcome);
      setHistory(certificateService.getVerificationHistory());
      setIsSearching(false);
    }, 450);
  };

  useEffect(() => {
    const initialId = searchParams.get('id');
    const source = searchParams.get('source') || 'Direct Link / QR';
    if (initialId) {
      setQuery(initialId);
      setInputError('');
      runVerification(initialId, source);
    }
  }, [searchParams]);

  const extractCertificateId = (text) => {
    const trimmed = (text || '').trim();
    if (!trimmed) return '';
    try {
      if (trimmed.includes('id=')) {
        const url = new URL(trimmed.startsWith('http') ? trimmed : `https://certiverify.demo/verify?${trimmed.split('?')[1] || trimmed}`);
        const idParam = url.searchParams.get('id');
        if (idParam) return idParam.trim().toUpperCase();
      }
    } catch {
      // Fallback to raw string
    }
    return trimmed.toUpperCase();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const id = extractCertificateId(query);
    if (!id) {
      setInputError('Please enter a valid Certificate ID or verification URL.');
      return;
    }
    setInputError('');
    setSearchParams({ id, source: 'Public Portal Search' });
  };

  const handleClear = () => {
    setQuery('');
    setInputError('');
    setResult(null);
    setSearchParams({});
  };

  const handleShareLink = async () => {
    if (!result?.certificate?.id) return;
    const url = `${window.location.origin}/verify?id=${encodeURIComponent(result.certificate.id)}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast({ title: 'Verification link copied', message: url, type: 'success' });
    } catch {
      showToast({ title: 'Verification URL', message: url, type: 'info' });
    }
  };

  const handleQrDemoSubmit = (e) => {
    e.preventDefault();
    const id = extractCertificateId(qrInput);
    if (!id) return;
    setShowQrModal(false);
    setQrInput('');
    setQuery(id);
    setSearchParams({ id, source: 'QR Code Scan' });
  };

  const statusBannerConfig = {
    VERIFIED: {
      bg: 'var(--color-success-bg)',
      border: 'var(--color-success-border)',
      color: 'var(--color-success)',
      Icon: CheckCircle2,
      headline: 'VERIFIED CREDENTIAL',
      sub: 'This certificate is authentic, active in the CertiVerify registry, and issued by an accredited partner.',
    },
    PENDING: {
      bg: 'var(--color-warning-bg)',
      border: 'var(--color-warning-border)',
      color: '#B45309',
      Icon: Clock,
      headline: 'PENDING VERIFICATION',
      sub: 'This credential has been submitted and is awaiting final administrator review.',
    },
    REJECTED: {
      bg: 'var(--color-error-bg)',
      border: 'var(--color-error-border)',
      color: 'var(--color-error)',
      Icon: XCircle,
      headline: 'REJECTED CREDENTIAL',
      sub: 'This credential failed verification review and is not valid.',
    },
    NOT_FOUND: {
      bg: 'var(--color-error-bg)',
      border: 'var(--color-error-border)',
      color: 'var(--color-error)',
      Icon: AlertTriangle,
      headline: 'CERTIFICATE NOT FOUND',
      sub: 'No credential matching this Certificate ID exists in the CertiVerify registry.',
    },
  };

  const banner = result ? statusBannerConfig[result.status] || statusBannerConfig.NOT_FOUND : null;

  return (
    <div className="container page-enter" style={{ padding: '40px 24px 64px', maxWidth: 980 }}>
      {/* Header */}
      <div className="no-print" style={{ textAlign: 'center', marginBottom: 32 }}>
        <span className="badge badge-info">
          <ShieldCheck size={14} />
          Public Verification Portal
        </span>
        <h1 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', fontWeight: 800, marginTop: 10 }}>
          Verify a Digital Certificate
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 8, maxWidth: 600, marginInline: 'auto' }}>
          Enter a Certificate ID or simulate a QR code scan to inspect credential authenticity in real time.
        </p>
      </div>

      {/* Search Card */}
      <div className="card no-print" style={{ padding: 24, marginBottom: 28 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 240, position: 'relative' }}>
            <Search
              size={18}
              color="var(--text-muted)"
              style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              className="form-input mono"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Certificate ID (e.g. CV-2026-849201)"
              aria-label="Certificate ID"
              style={{ paddingLeft: 42, height: 46 }}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ height: 46 }} disabled={isSearching}>
            {isSearching ? 'Verifying...' : 'Verify Certificate'}
          </button>
          {(query || result) && (
            <button
              type="button"
              className="btn btn-ghost"
              style={{ height: 46 }}
              onClick={handleClear}
              title="Clear search"
            >
              <RotateCcw size={16} />
              Clear
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            style={{ height: 46 }}
            onClick={() => setShowQrModal(true)}
          >
            <QrCode size={17} />
            QR Scan Demo
          </button>
        </form>
        {inputError && <span className="form-error" style={{ marginTop: 8 }}>{inputError}</span>}

        {/* Quick Test Chips */}
        <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: '0.8rem' }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Sample IDs:</span>
          {[
            { id: 'CV-2026-849201', tag: 'Verified' },
            { id: 'CV-2026-550192', tag: 'Pending' },
            { id: 'CV-2026-118204', tag: 'Rejected' },
            { id: 'CV-9999-000000', tag: 'Unknown' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className="btn btn-ghost btn-sm mono"
              style={{ border: '1px solid var(--border-color)', fontSize: '0.75rem' }}
              onClick={() => {
                setQuery(item.id);
                setSearchParams({ id: item.id });
              }}
            >
              {item.id} ({item.tag})
            </button>
          ))}
        </div>
      </div>

      {/* Loading Animation */}
      {isSearching && (
        <div className="card" style={{ padding: 40, textAlign: 'center', marginBottom: 28 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              border: '3px solid var(--border-color)',
              borderTopColor: 'var(--color-royal)',
              margin: '0 auto 14px',
              animation: 'spin 0.7s linear infinite',
            }}
          />
          <p style={{ fontWeight: 600 }}>Checking CertiVerify Credential Registry...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Result Section */}
      {!isSearching && result && banner && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 36 }}>
          {/* Status Result Banner */}
          <div
            className="card"
            style={{
              padding: 22,
              backgroundColor: banner.bg,
              borderColor: banner.border,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <banner.Icon size={28} color={banner.color} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: banner.color }}>{banner.headline}</h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', marginTop: 4 }}>{banner.sub}</p>
                {result.certificate?.status === 'REJECTED' && result.certificate?.rejectionReason && (
                  <p style={{ fontSize: '0.86rem', color: 'var(--color-error)', marginTop: 6, fontWeight: 600 }}>
                    Reason: {result.certificate.rejectionReason}
                  </p>
                )}
                {result.certificate && getExpiryInfo(result.certificate.expiryDate).expired && (
                  <p style={{ fontSize: '0.86rem', color: '#B45309', marginTop: 6, fontWeight: 600 }}>
                    Notice: {getExpiryInfo(result.certificate.expiryDate).label}
                  </p>
                )}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                VERIFICATION REFERENCE
              </div>
              <div className="mono" style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {result.reference}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {formatDateTime(result.verifiedAt)}
              </div>
            </div>
          </div>

          {/* Certificate Details Card (only when found) */}
          {result.certificate && (
            <>
              <CertificatePreviewCard certificate={result.certificate} showDownload={false} />

              <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-secondary" onClick={handleShareLink}>
                  <Share2 size={16} />
                  Copy Verification Link
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
                  <Printer size={16} />
                  Print Verification Result
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => downloadDemoCertificate(result.certificate)}
                >
                  <Download size={16} />
                  Download Demo Certificate
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Recent Verification History */}
      <div className="card no-print" style={{ padding: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <History size={18} color="var(--color-royal)" />
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Recent Verification History</h3>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Certificate ID</th>
                <th>Status</th>
                <th>Source</th>
                <th>Reference</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {history.slice(0, 6).map((item) => (
                <tr key={item.id}>
                  <td>
                    <button
                      type="button"
                      className="mono"
                      onClick={() => {
                        setQuery(item.certificateId);
                        setSearchParams({ id: item.certificateId });
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-royal)',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      {item.certificateId}
                    </button>
                  </td>
                  <td>
                    <StatusBadge status={item.result} />
                  </td>
                  <td>{item.verifier}</td>
                  <td className="mono">{item.reference}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{formatDateTime(item.timestamp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Scan Demo Modal */}
      {showQrModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="QR Code Scanner Demo">
          <div className="modal-panel" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>QR Code Scan Simulator</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 6 }}>
              Paste a scanned QR payload URL or Certificate ID below, or pick a quick QR preset to simulate scanning.
            </p>
            <form onSubmit={handleQrDemoSubmit} style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <input
                type="text"
                className="form-input mono"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="https://certiverify.demo/verify?id=CV-2026-849201"
                required
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setQrInput('https://certiverify.demo/verify?id=CV-2026-849201')}
                >
                  Simulate Verified QR
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setQrInput('https://certiverify.demo/verify?id=CV-2026-904312')}
                >
                  Simulate Security QR
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowQrModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Decode &amp; Verify
                </button>
              </div>
            </form>
        {inputError && <span className="form-error" style={{ marginTop: 8 }}>{inputError}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
