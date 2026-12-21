import { useEffect, useRef, useState } from 'react';
import { Camera, ImageUp, QrCode, X } from 'lucide-react';

/**
 * Reusable QR Code Scanner modal supporting live camera (BarcodeDetector),
 * QR image upload, and manual payload entry.
 */
export default function QRScannerModal({ open, onClose, onScan }) {
  const [qrInput, setQrInput] = useState('');
  const [mode, setMode] = useState('camera'); // 'camera' | 'manual'
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!open) {
      stopCamera();
      setCameraError('');
      return;
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      stopCamera();
    };
  }, [open, onClose]);

  const startCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is not supported in this browser. Use image upload or manual payload.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);

      if ('BarcodeDetector' in window) {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        const scanFrame = async () => {
          if (!videoRef.current || !streamRef.current) return;
          try {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes.length > 0 && barcodes[0].rawValue) {
              stopCamera();
              onScan?.(barcodes[0].rawValue);
              return;
            }
          } catch {
            // Continue scanning frames
          }
          rafRef.current = requestAnimationFrame(scanFrame);
        };
        rafRef.current = requestAnimationFrame(scanFrame);
      } else {
        setCameraError('Live QR decoding requires Chrome/Edge BarcodeDetector. You can still paste the QR URL below.');
      }
    } catch {
      setCameraError('Unable to access camera. Check browser permissions or use manual payload.');
      stopCamera();
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraError('');

    if (!('BarcodeDetector' in window)) {
      setCameraError('QR image decoding is not supported in this browser. Please paste the QR payload below.');
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      const results = await detector.detect(bitmap);
      if (results.length > 0 && results[0].rawValue) {
        onScan?.(results[0].rawValue);
      } else {
        setCameraError('No QR code detected in the selected image.');
      }
    } catch {
      setCameraError('Could not decode the uploaded QR image.');
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!qrInput.trim()) return;
    onScan?.(qrInput.trim());
    setQrInput('');
  };

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="QR Code Scanner"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: 500, padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <QrCode size={20} color="var(--color-royal)" />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>QR Code Scanner</h3>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close scanner"
            style={{ padding: 6 }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'camera' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setMode('camera')}
          >
            <Camera size={15} />
            Camera / Image
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'manual' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              stopCamera();
              setMode('manual');
            }}
          >
            Manual / Simulator
          </button>
        </div>

        {cameraError && (
          <div
            role="alert"
            style={{
              padding: '10px 12px',
              borderRadius: 8,
              backgroundColor: 'var(--color-warning-bg)',
              color: '#92400E',
              fontSize: '0.82rem',
              marginBottom: 14,
            }}
          >
            {cameraError}
          </div>
        )}

        {mode === 'camera' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
            <div
              style={{
                borderRadius: 12,
                overflow: 'hidden',
                backgroundColor: '#0F172A',
                minHeight: 180,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              <video
                ref={videoRef}
                muted
                playsInline
                style={{
                  width: '100%',
                  maxHeight: 240,
                  objectFit: 'cover',
                  display: cameraActive ? 'block' : 'none',
                }}
              />
              {!cameraActive && (
                <div style={{ textAlign: 'center', padding: 24, color: '#CBD5E1' }}>
                  <Camera size={32} style={{ margin: '0 auto 8px', opacity: 0.7 }} />
                  <p style={{ fontSize: '0.84rem' }}>Start camera or upload a QR code image to scan.</p>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {!cameraActive ? (
                <button type="button" className="btn btn-primary btn-sm" onClick={startCamera}>
                  <Camera size={15} />
                  Start Camera
                </button>
              ) : (
                <button type="button" className="btn btn-danger-outline btn-sm" onClick={stopCamera}>
                  Stop Camera
                </button>
              )}
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <ImageUp size={15} />
                Scan QR Image
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
              </label>
            </div>
          </div>
        )}

        <form onSubmit={handleManualSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            type="text"
            className="form-input mono"
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder="https://certiverify.demo/verify?id=CV-2026-849201"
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
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={!qrInput.trim()}>
              Decode &amp; Verify
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
