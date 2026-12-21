import { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Copy, Download } from 'lucide-react';

/**
 * Generates a scannable verification QR code with PNG download and URL copy actions.
 */
export default function CertificateQRCode({
  certificateId,
  size = 112,
  showActions = true,
}) {
  const wrapperRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const verifyUrl = `${window.location.origin}/verify?id=${encodeURIComponent(certificateId)}`;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleDownloadPng = () => {
    const svg = wrapperRef.current?.querySelector('svg');
    if (!svg) return;

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svg);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const padding = 24;
      const canvas = document.createElement('canvas');
      canvas.width = size + padding * 2;
      canvas.height = size + padding * 2;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, padding, padding, size, size);
      URL.revokeObjectURL(url);

      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = pngUrl;
      link.download = `${certificateId}-qr.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    img.src = url;
  };

  return (
    <div
      style={{
        padding: 12,
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: 12,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <div ref={wrapperRef} style={{ lineHeight: 0 }}>
        <QRCodeSVG
          value={verifyUrl}
          size={size}
          level="M"
          fgColor="#101D35"
          bgColor="#FFFFFF"
        />
      </div>
      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#475569', letterSpacing: '0.04em' }}>
        SCAN TO VERIFY
      </span>
      {showActions && (
        <div className="no-print" style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleDownloadPng}
            title="Download QR Code PNG"
            style={{ padding: '4px 8px', fontSize: '0.72rem', color: '#0F172A' }}
          >
            <Download size={12} />
            PNG
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleCopyUrl}
            title="Copy Verification URL"
            style={{ padding: '4px 8px', fontSize: '0.72rem', color: '#0F172A' }}
          >
            {copied ? <Check size={12} color="#16A34A" /> : <Copy size={12} />}
            {copied ? 'Copied' : 'URL'}
          </button>
        </div>
      )}
    </div>
  );
}
