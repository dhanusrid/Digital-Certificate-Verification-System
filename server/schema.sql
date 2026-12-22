-- CertiVerify Digital Certificate Verification System
-- Database Schema (PostgreSQL compatible)

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(16) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  student_id VARCHAR(64),
  organization VARCHAR(160),
  phone VARCHAR(32),
  bio TEXT,
  status VARCHAR(24) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Suspended')),
  joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS institutions (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(180) NOT NULL UNIQUE,
  code VARCHAR(32) NOT NULL UNIQUE,
  country VARCHAR(100),
  accreditation_status VARCHAR(32) NOT NULL DEFAULT 'Accredited',
  website VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS certificates (
  id VARCHAR(48) PRIMARY KEY,
  submission_ref VARCHAR(48) UNIQUE,
  user_id VARCHAR(32) REFERENCES users(id) ON DELETE SET NULL,
  institution_id VARCHAR(32) REFERENCES institutions(id) ON DELETE SET NULL,
  student_name VARCHAR(120) NOT NULL,
  student_email VARCHAR(160) NOT NULL,
  student_id VARCHAR(64),
  title VARCHAR(200) NOT NULL,
  institution VARCHAR(180) NOT NULL,
  course VARCHAR(160),
  category VARCHAR(80),
  issue_date DATE NOT NULL,
  expiry_date DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'VERIFIED', 'REJECTED', 'REVOKED')),
  rejection_reason TEXT,
  verified_by VARCHAR(120),
  verified_at TIMESTAMP,
  file_name VARCHAR(255),
  file_type VARCHAR(80),
  file_size INTEGER DEFAULT 0,
  verification_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS verification_logs (
  id VARCHAR(48) PRIMARY KEY,
  certificate_id VARCHAR(48) NOT NULL,
  result_status VARCHAR(20) NOT NULL,
  verifier_source VARCHAR(120) NOT NULL,
  reference VARCHAR(64) NOT NULL UNIQUE,
  checked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_certificates_user_id ON certificates(user_id);
CREATE INDEX IF NOT EXISTS idx_certificates_status ON certificates(status);
CREATE INDEX IF NOT EXISTS idx_verification_logs_cert_id ON verification_logs(certificate_id);
