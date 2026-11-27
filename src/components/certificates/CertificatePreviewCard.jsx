import { QRCodeSVG } from 'qrcode.react';
import { Download, ShieldCheck, Calendar, Building2 } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatDate, getExpiryInfo } from '../../utils/formatters';
import { downloadDemoCertificate } from '../../utils/certificateGenerator';

export default function CertificatePreviewCard({ certificate, showDownload = true }) {
  if (!certificate) return null;

  const verifyUrl = `${window.location.origin}/verify?id=${encodeURIComponent(certificate.id)}`;
  const expiry = getExpiryInfo(certificate.expiryDate);

  return (
    <div
      className="card"
      style={{
        overflow: 'hidden',
        border: '1px solid var(--border-strong)',
      }}
    >
      {/* Top Navy Ribbon */}
      <div
        style={{
          backgroundColor: '#101D35',
          color: '#FFFFFF',
          padding: '16px 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ShieldCheck size={20} color="#38BDF8" />
          <div>
            <div style={{ fontSize: '0.72rem', letterSpacing: '0.08em', color: '#38BDF8', fontWeight: 700 }}>
              CERTIVERIFY DIGITAL CREDENTIAL
            </div>
            <div className="mono" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
              {certificate.id}
            </div>
          </div>
        </div>
        <StatusBadge status={certificate.status} />
      </div>

      {/* Main Credential Body */}
      <div
        style={{
          padding: 24,
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gap: 24,
          alignItems: 'center',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <span className="badge badge-info" style={{ marginBottom: 10 }}>
            {certificate.category}
          </span>
          <h3 style={{ fontSize: '1.35rem', fontWeight: 800, lineHeight: 1.25 }}>
            {certificate.title}
          </h3>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginTop: 6 }}>
            Awarded to <strong style={{ color: 'var(--text-primary)' }}>{certificate.studentName}</strong>
            {certificate.studentId ? ` (${certificate.studentId})` : ''}
          </p>

          <div
            style={{
              marginTop: 16,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12,
              paddingTop: 14,
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Building2 size={16} color="var(--color-royal)" />
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>INSTITUTION</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{certificate.institution}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={16} color="var(--color-royal)" />
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>ISSUED & EXPIRY</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                  {formatDate(certificate.issueDate)} • {expiry.label}
                </div>
              </div>
            </div>
          </div>

          {certificate.course && (
            <p style={{ marginTop: 12, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Course / Program: <strong style={{ color: 'var(--text-primary)' }}>{certificate.course}</strong>
            </p>
          )}
        </div>

        {/* QR Code Box */}
        <div
          style={{
            padding: 12,
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 12,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <QRCodeSVG value={verifyUrl} size={104} level="M" fgColor="#101D35" />
          <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#475569', letterSpacing: '0.04em' }}>
            SCAN TO VERIFY
          </span>
        </div>
      </div>

      {showDownload && (
        <div
          className="no-print"
          style={{
            padding: '12px 24px',
            backgroundColor: 'var(--bg-surface-subtle)',
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Submission Ref: <span className="mono">{certificate.submissionRef || '—'}</span>
          </span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => downloadDemoCertificate(certificate)}
          >
            <Download size={15} />
            Download Demo Certificate
          </button>
        </div>
      )}
    </div>
  );
}
