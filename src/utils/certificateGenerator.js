import { formatDate, getExpiryInfo } from './formatters';

/**
 * Generates an official-looking digital certificate PNG in the browser using HTML5 Canvas
 * and triggers an immediate download.
 */
export function downloadDemoCertificate(cert) {
  if (!cert) return;

  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 980;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle watermark grid
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(40, 40, canvas.width - 80, canvas.height - 80);

  // Outer Navy Border
  ctx.strokeStyle = '#101D35';
  ctx.lineWidth = 14;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  // Inner Royal Blue Accent Border
  ctx.strokeStyle = '#2563EB';
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, canvas.width - 112, canvas.height - 112);

  // Top Header Bar
  ctx.fillStyle = '#101D35';
  ctx.fillRect(56, 56, canvas.width - 112, 118);

  // Brand Title in Header
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText('CertiVerify', 110, 120);

  ctx.fillStyle = '#38BDF8';
  ctx.font = '600 16px Inter, sans-serif';
  ctx.fillText('TRUST EVERY CREDENTIAL. VERIFY EVERY ACHIEVEMENT.', 110, 148);

  // Status Pill in Header
  const statusColors = {
    VERIFIED: { bg: '#16A34A', text: 'VERIFIED CREDENTIAL' },
    PENDING: { bg: '#F59E0B', text: 'PENDING VERIFICATION' },
    REJECTED: { bg: '#DC2626', text: 'REJECTED CREDENTIAL' },
  };
  const badge = statusColors[cert.status] || statusColors.PENDING;
  ctx.fillStyle = badge.bg;
  ctx.beginPath();
  ctx.roundRect(canvas.width - 370, 92, 260, 44, 22);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 15px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(badge.text, canvas.width - 240, 120);

  // Certificate Body
  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748B';
  ctx.font = 'bold 18px Inter, sans-serif';
  ctx.fillText('OFFICIAL DIGITAL CERTIFICATE OF ACHIEVEMENT', canvas.width / 2, 250);

  ctx.fillStyle = '#475569';
  ctx.font = '400 22px Inter, sans-serif';
  ctx.fillText('This is to certify that', canvas.width / 2, 305);

  // Recipient Name
  ctx.fillStyle = '#101D35';
  ctx.font = 'bold 54px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText(cert.studentName || 'Recipient Name', canvas.width / 2, 378);

  // Divider line under name
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(380, 405);
  ctx.lineTo(canvas.width - 380, 405);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = '400 22px Inter, sans-serif';
  ctx.fillText('has successfully completed the credential requirements for', canvas.width / 2, 460);

  // Certificate Title
  ctx.fillStyle = '#2563EB';
  ctx.font = 'bold 36px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText(cert.title || 'Credential Title', canvas.width / 2, 520);

  // Course & Institution
  ctx.fillStyle = '#334155';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText(`Course: ${cert.course || '—'}`, canvas.width / 2, 575);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 24px Inter, sans-serif';
  ctx.fillText(`Issued by ${cert.institution || 'Accredited Institution'}`, canvas.width / 2, 622);

  // Metadata Box at Bottom
  ctx.fillStyle = '#F1F5F9';
  ctx.beginPath();
  ctx.roundRect(110, 695, canvas.width - 220, 160, 12);
  ctx.fill();

  const expiry = getExpiryInfo(cert.expiryDate);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748B';
  ctx.font = 'bold 14px Inter, sans-serif';
  ctx.fillText('CERTIFICATE ID', 150, 738);
  ctx.fillText('ISSUE DATE', 480, 738);
  ctx.fillText('EXPIRY STATUS', 780, 738);
  ctx.fillText('CATEGORY', 1080, 738);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.fillText(cert.id, 150, 772);

  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillText(formatDate(cert.issueDate), 480, 772);
  ctx.fillText(expiry.label, 780, 772);
  ctx.fillText(cert.category || 'Credential', 1080, 772);

  // Footer Signature / Verification Line
  ctx.fillStyle = '#64748B';
  ctx.font = '400 14px Inter, sans-serif';
  ctx.fillText(
    `Verification URL: certiverify.demo/verify/${cert.id}  •  Frontend Demo Digital Credential`,
    150,
    828
  );

  // Trigger Download
  const link = document.createElement('a');
  link.download = `${cert.id}_CertiVerify_Credential.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
