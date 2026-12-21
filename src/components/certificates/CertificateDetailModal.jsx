import { useEffect, useState } from 'react';
import { X, Download, ExternalLink, FileText, AlertCircle, Printer, Maximize2, Minimize2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import CertificatePreviewCard from './CertificatePreviewCard';
import { formatDateTime, formatFileSize } from '../../utils/formatters';
import { downloadDemoCertificate } from '../../utils/certificateGenerator';

export default function CertificateDetailModal({ certificate, onClose }) {
  const [expandedPreview, setExpandedPreview] = useState(false);

  useEffect(() => {
    if (!certificate) return;
    setExpandedPreview(false);
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [certificate, onClose]);

  if (!certificate) return null;

  const isImage = certificate.fileType?.startsWith('image/') && certificate.filePreviewUrl;
  const isPdf = certificate.fileType === 'application/pdf' && certificate.filePreviewUrl;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Certificate Details"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="modal-panel modal-panel-lg" style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Credential Details</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Inspect verified metadata, QR code, and attached document.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close modal"
            style={{ padding: 6 }}
          >
            <X size={20} />
          </button>
        </div>

        <CertificatePreviewCard certificate={certificate} showDownload={false} />

        {certificate.status === 'REJECTED' && certificate.rejectionReason && (
          <div
            style={{
              marginTop: 16,
              padding: '12px 16px',
              borderRadius: 10,
              backgroundColor: 'var(--color-error-bg)',
              border: '1px solid var(--color-error-border)',
              color: 'var(--color-error)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              fontSize: '0.86rem',
            }}
          >
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Rejection Reason:</strong> {certificate.rejectionReason}
            </div>
          </div>
        )}

        {/* Attached Document Section */}
        <div className="card" style={{ marginTop: 16, padding: 16, backgroundColor: 'var(--bg-surface-subtle)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <FileText size={18} color="var(--color-royal)" />
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                  {certificate.fileName || 'credential_document.pdf'}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  {certificate.fileType || 'application/pdf'} • {formatFileSize(certificate.fileSize)}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {certificate.verifiedAt && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Reviewed {formatDateTime(certificate.verifiedAt)} by {certificate.verifiedBy}
                </span>
              )}
              {(isImage || isPdf) && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setExpandedPreview((prev) => !prev)}
                >
                  {expandedPreview ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                  {expandedPreview ? 'Compact' : 'Expand Preview'}
                </button>
              )}
            </div>
          </div>

          {isImage && (
            <div style={{ marginTop: 12, textAlign: 'center' }}>
              <img
                src={certificate.filePreviewUrl}
                alt={certificate.title}
                style={{
                  maxWidth: '100%',
                  maxHeight: expandedPreview ? 520 : 280,
                  borderRadius: 8,
                  border: '1px solid var(--border-color)',
                  transition: 'max-height 200ms ease',
                }}
              />
            </div>
          )}

          {isPdf && (
            <div style={{ marginTop: 12 }}>
              <iframe
                src={certificate.filePreviewUrl}
                title="Uploaded PDF Preview"
                style={{
                  width: '100%',
                  height: expandedPreview ? 480 : 260,
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  transition: 'height 200ms ease',
                }}
              />
            </div>
          )}
        </div>

        <div className="no-print" style={{ marginTop: 20, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <Link
            to={`/verify?id=${encodeURIComponent(certificate.id)}`}
            className="btn btn-secondary"
            onClick={onClose}
          >
            <ExternalLink size={16} />
            Open Public Verification
          </Link>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => window.print()}
            >
              <Printer size={16} />
              Print
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => downloadDemoCertificate(certificate)}
            >
              <Download size={16} />
              Download Certificate
            </button>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
