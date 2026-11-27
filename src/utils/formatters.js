export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatFileSize(bytes) {
  if (!bytes || Number.isNaN(bytes)) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getExpiryInfo(expiryDate) {
  if (!expiryDate) {
    return {
      label: 'Lifetime / No Expiry',
      code: 'NONE',
      tone: 'neutral',
    };
  }
  const now = new Date();
  const exp = new Date(expiryDate);
  if (Number.isNaN(exp.getTime())) {
    return { label: 'Unknown', code: 'NONE', tone: 'neutral' };
  }
  const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return {
      label: `Expired (${Math.abs(diffDays)}d ago)`,
      code: 'EXPIRED',
      tone: 'rejected',
    };
  }
  if (diffDays <= 60) {
    return {
      label: `Expiring in ${diffDays}d`,
      code: 'EXPIRING',
      tone: 'pending',
    };
  }
  return {
    label: `Valid until ${formatDate(expiryDate)}`,
    code: 'ACTIVE',
    tone: 'verified',
  };
}

export function generateCertificateId() {
  const year = new Date().getFullYear();
  const num = Math.floor(100000 + Math.random() * 900000);
  return `CV-${year}-${num}`;
}

export function generateSubmissionRef() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `SUB-${num}`;
}

export function generateVerificationRef() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `REF-${num}`;
}
