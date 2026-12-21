import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Award,
  UploadCloud,
  CheckCircle2,
  FileText,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { CERTIFICATE_CATEGORIES } from '../../data/mockData';
import { certificateService } from '../../services/certificateService';
import { institutionService } from '../../services/institutionService';
import { formatDate, formatFileSize, generateCertificateId } from '../../utils/formatters';

const STEPS = [
  { num: 1, label: 'Personal Info', icon: User },
  { num: 2, label: 'Certificate Info', icon: Award },
  { num: 3, label: 'Document Upload', icon: UploadCloud },
  { num: 4, label: 'Review & Submit', icon: CheckCircle2 },
];

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

export default function UploadCertificatePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const institutions = institutionService.getAll();

  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [form, setForm] = useState({
    studentName: user?.name || '',
    studentEmail: user?.email || '',
    studentId: user?.studentId || '',
    title: '',
    id: generateCertificateId(),
    institution: institutions[0]?.name || '',
    course: '',
    category: CERTIFICATE_CATEGORIES[0],
    issueDate: new Date().toISOString().split('T')[0],
    expiryDate: '',
    fileName: '',
    fileType: '',
    fileSize: 0,
    filePreviewUrl: '',
  });

  const validateStep = (targetStep) => {
    const next = {};
    if (targetStep === 1) {
      if (!form.studentName.trim()) next.studentName = 'Student full name is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.studentEmail)) next.studentEmail = 'Valid email is required.';
      if (!form.studentId.trim()) next.studentId = 'Student ID is required.';
    }
    if (targetStep === 2) {
      if (!form.title.trim()) next.title = 'Certificate title is required.';
      if (!form.id.trim()) next.id = 'Unique Certificate ID is required.';
      if (!form.institution.trim()) next.institution = 'Institution name is required.';
      if (!form.course.trim()) next.course = 'Course name is required.';
      if (!form.issueDate) next.issueDate = 'Issue date is required.';
      if (form.expiryDate && form.issueDate && form.expiryDate < form.issueDate) {
        next.expiryDate = 'Expiry date must be on or after the issue date.';
      }
    }
    if (targetStep === 3) {
      if (!form.fileName) next.file = 'Please upload a PDF, JPG, or PNG certificate document.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const processFile = (file) => {
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrors({ file: 'Invalid file type. Only PDF, JPG, and PNG files are allowed.' });
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrors({ file: 'File exceeds the 5 MB upload limit.' });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setErrors({});
      setForm((prev) => ({
        ...prev,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        // Keep data URL for images and small PDFs for preview
        filePreviewUrl: file.size < 1.5 * 1024 * 1024 ? reader.result : '',
      }));
    };
    reader.onerror = () => {
      setErrors({ file: 'Could not read the selected file. Please try another file.' });
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    processFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  const removeFile = () => {
    setForm((prev) => ({
      ...prev,
      fileName: '',
      fileType: '',
      fileSize: 0,
      filePreviewUrl: '',
    }));
  };

  const handleSubmit = () => {
    try {
      const created = certificateService.createCertificate(form, user);
      setSubmittedRecord(created);
      showToast({
        title: 'Certificate Submitted',
        message: `Reference ${created.submissionRef} created and queued for admin review.`,
        type: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Submission Failed',
        message: err.message,
        type: 'error',
      });
    }
  };

  if (submittedRecord) {
    return (
      <div className="page-enter" style={{ maxWidth: 640, margin: '24px auto' }}>
        <div className="card" style={{ padding: 36, textAlign: 'center' }}>
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              backgroundColor: 'var(--color-success-bg)',
              color: 'var(--color-success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <CheckCircle2 size={32} />
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Submission Confirmed!</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
            Your digital certificate has been saved to LocalStorage and is now pending administrator verification.
          </p>

          <div
            style={{
              marginTop: 22,
              padding: 16,
              borderRadius: 12,
              backgroundColor: 'var(--bg-surface-subtle)',
              border: '1px solid var(--border-color)',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 12,
              textAlign: 'left',
            }}
          >
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>SUBMISSION REF</div>
              <div className="mono" style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-royal)' }}>
                {submittedRecord.submissionRef}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>CERTIFICATE ID</div>
              <div className="mono" style={{ fontWeight: 700, fontSize: '1rem' }}>
                {submittedRecord.id}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 26, display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/certificates" className="btn btn-primary">
              Go to My Certificates
            </Link>
            <Link to={`/verify?id=${submittedRecord.id}`} className="btn btn-secondary">
              Check Public Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter" style={{ maxWidth: 820, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Upload Digital Certificate</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
          Complete all 4 steps to submit your credential for verification.
        </p>
      </div>

      {/* Stepper */}
      <div
        className="card"
        style={{
          padding: '16px 20px',
          marginBottom: 22,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 10,
        }}
      >
        {STEPS.map((s) => {
          const Icon = s.icon;
          const active = step === s.num;
          const completed = step > s.num;
          return (
            <div
              key={s.num}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                opacity: active || completed ? 1 : 0.55,
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: completed
                    ? 'var(--color-success)'
                    : active
                    ? 'var(--color-royal)'
                    : 'var(--bg-surface-subtle)',
                  color: active || completed ? '#FFFFFF' : 'var(--text-muted)',
                  flexShrink: 0,
                }}
              >
                <Icon size={17} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  STEP {s.num}
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {s.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Form Card */}
      <div className="card" style={{ padding: 28 }}>
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Step 1: Personal Information</h2>
            <div className="form-group">
              <label htmlFor="up-name" className="form-label">Student Full Name *</label>
              <input
                id="up-name"
                type="text"
                className={`form-input ${errors.studentName ? 'is-error' : ''}`}
                value={form.studentName}
                onChange={(e) => setForm({ ...form, studentName: e.target.value })}
              />
              {errors.studentName && <span className="form-error">{errors.studentName}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              <div className="form-group">
                <label htmlFor="up-email" className="form-label">Email Address *</label>
                <input
                  id="up-email"
                  type="email"
                  className={`form-input ${errors.studentEmail ? 'is-error' : ''}`}
                  value={form.studentEmail}
                  onChange={(e) => setForm({ ...form, studentEmail: e.target.value })}
                />
                {errors.studentEmail && <span className="form-error">{errors.studentEmail}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="up-student-id" className="form-label">Student ID *</label>
                <input
                  id="up-student-id"
                  type="text"
                  className={`form-input mono ${errors.studentId ? 'is-error' : ''}`}
                  value={form.studentId}
                  onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                />
                {errors.studentId && <span className="form-error">{errors.studentId}</span>}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Step 2: Certificate Information</h2>
            <div className="form-group">
              <label htmlFor="up-title" className="form-label">Certificate Title *</label>
              <input
                id="up-title"
                type="text"
                className={`form-input ${errors.title ? 'is-error' : ''}`}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Certified Cloud Solutions Architect"
              />
              {errors.title && <span className="form-error">{errors.title}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              <div className="form-group">
                <label htmlFor="up-cert-id" className="form-label">Unique Certificate ID *</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    id="up-cert-id"
                    type="text"
                    className={`form-input mono ${errors.id ? 'is-error' : ''}`}
                    value={form.id}
                    onChange={(e) => setForm({ ...form, id: e.target.value })}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setForm({ ...form, id: generateCertificateId() })}
                    title="Generate Unique ID"
                  >
                    <Sparkles size={15} />
                  </button>
                </div>
                {errors.id && <span className="form-error">{errors.id}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="up-category" className="form-label">Certificate Category *</label>
                <select
                  id="up-category"
                  className="form-select"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CERTIFICATE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              <div className="form-group">
                <label htmlFor="up-inst" className="form-label">Institution Name *</label>
                <input
                  id="up-inst"
                  list="institution-suggestions"
                  className={`form-input ${errors.institution ? 'is-error' : ''}`}
                  value={form.institution}
                  onChange={(e) => setForm({ ...form, institution: e.target.value })}
                />
                <datalist id="institution-suggestions">
                  {institutions.map((i) => (
                    <option key={i.id} value={i.name} />
                  ))}
                </datalist>
                {errors.institution && <span className="form-error">{errors.institution}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="up-course" className="form-label">Course / Program Name *</label>
                <input
                  id="up-course"
                  type="text"
                  className={`form-input ${errors.course ? 'is-error' : ''}`}
                  value={form.course}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                  placeholder="e.g. CS401 Cloud Infrastructure"
                />
                {errors.course && <span className="form-error">{errors.course}</span>}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              <div className="form-group">
                <label htmlFor="up-issue" className="form-label">Issue Date *</label>
                <input
                  id="up-issue"
                  type="date"
                  className={`form-input ${errors.issueDate ? 'is-error' : ''}`}
                  value={form.issueDate}
                  onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                />
                {errors.issueDate && <span className="form-error">{errors.issueDate}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="up-expiry" className="form-label">Expiry Date (Optional)</label>
                <input
                  id="up-expiry"
                  type="date"
                  className={`form-input ${errors.expiryDate ? 'is-error' : ''}`}
                  value={form.expiryDate}
                  onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                />
                {errors.expiryDate && <span className="form-error">{errors.expiryDate}</span>}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Step 3: Document Upload</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Upload your certificate file in PDF, JPG, or PNG format (max 5 MB). Used for browser preview only.
            </p>

            {!form.fileName ? (
              <label
                htmlFor="cert-file-input"
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                style={{
                  border: `2px dashed ${isDragging ? 'var(--color-royal)' : 'var(--border-strong)'}`,
                  borderRadius: 14,
                  padding: '44px 24px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  backgroundColor: isDragging ? 'var(--color-royal-soft)' : 'var(--bg-surface-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                  transition: 'border-color 150ms, background-color 150ms',
                }}
              >
                <UploadCloud size={34} color="var(--color-royal)" />
                <span style={{ fontWeight: 700 }}>
                  {isDragging ? 'Drop your certificate file here' : 'Drag & drop or click to choose PDF, JPG, or PNG'}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Maximum file size: 5 MB</span>
                <input
                  id="cert-file-input"
                  type="file"
                  accept=".pdf,image/jpeg,image/png"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </label>
            ) : (
              <div className="card" style={{ padding: 16, backgroundColor: 'var(--bg-surface-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <FileText size={20} color="var(--color-royal)" />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{form.fileName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {form.fileType} • {formatFileSize(form.fileSize)}
                      </div>
                    </div>
                  </div>
                  <button type="button" className="btn btn-danger-outline btn-sm" onClick={removeFile}>
                    <Trash2 size={15} />
                    Remove
                  </button>
                </div>

                {form.filePreviewUrl && form.fileType.startsWith('image/') && (
                  <div style={{ marginTop: 14, textAlign: 'center' }}>
                    <img
                      src={form.filePreviewUrl}
                      alt="Uploaded certificate preview"
                      style={{ maxWidth: '100%', maxHeight: 260, borderRadius: 8 }}
                    />
                  </div>
                )}

                {form.filePreviewUrl && form.fileType === 'application/pdf' && (
                  <div style={{ marginTop: 14 }}>
                    <iframe
                      src={form.filePreviewUrl}
                      title="Uploaded PDF preview"
                      style={{ width: '100%', height: 240, borderRadius: 8, border: '1px solid var(--border-color)' }}
                    />
                  </div>
                )}
              </div>
            )}
            {errors.file && <span className="form-error">{errors.file}</span>}
          </div>
        )}

        {step === 4 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Step 4: Review &amp; Submit</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Confirm all credential details before submitting for verification.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 14,
                padding: 18,
                borderRadius: 12,
                backgroundColor: 'var(--bg-surface-subtle)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>HOLDER</div>
                <div style={{ fontWeight: 600 }}>{form.studentName}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{form.studentEmail}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>STUDENT ID</div>
                <div className="mono" style={{ fontWeight: 600 }}>{form.studentId}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>CERTIFICATE ID</div>
                <div className="mono" style={{ fontWeight: 700, color: 'var(--color-royal)' }}>{form.id}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>TITLE</div>
                <div style={{ fontWeight: 600 }}>{form.title}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>INSTITUTION</div>
                <div style={{ fontWeight: 600 }}>{form.institution}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>COURSE &amp; CATEGORY</div>
                <div style={{ fontWeight: 600 }}>{form.course}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{form.category}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>DATES</div>
                <div style={{ fontWeight: 600 }}>
                  Issued {formatDate(form.issueDate)}
                  {form.expiryDate ? ` • Expires ${formatDate(form.expiryDate)}` : ' • No Expiry'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>ATTACHMENT</div>
                <div style={{ fontWeight: 600 }}>{form.fileName}</div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div
          style={{
            marginTop: 28,
            paddingTop: 18,
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <button
            type="button"
            className="btn btn-secondary"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
          >
            <ArrowLeft size={16} />
            Previous
          </button>

          {step < 4 ? (
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              Next Step
              <ArrowRight size={16} />
            </button>
          ) : (
            <button type="button" className="btn btn-success" onClick={handleSubmit}>
              <CheckCircle2 size={17} />
              Confirm &amp; Submit
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
