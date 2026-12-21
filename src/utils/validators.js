/**
 * Centralized form validation helpers for CertiVerify.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CERT_ID_REGEX = /^[A-Z0-9-]{4,32}$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim());
}

export function isValidCertificateId(certId) {
  return CERT_ID_REGEX.test(String(certId || '').trim().toUpperCase());
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!password || password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  return errors;
}

export function validateRegisterForm({ name, email, password, confirmPassword }) {
  const errors = {};
  if (!name || name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }
  if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!password || password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

export function validateProfileForm({ name, phone }) {
  const errors = {};
  if (!name || name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }
  if (phone && !/^[+\d\s()-]{7,20}$/.test(phone.trim())) {
    errors.phone = 'Enter a valid phone number.';
  }
  return errors;
}
