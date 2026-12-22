import { STORAGE_KEYS, initializeDemoDatabase, readStorage, writeStorage } from './storageService';
import { generateSubmissionRef, generateVerificationRef } from '../utils/formatters';
import { apiClient } from './apiClient';

initializeDemoDatabase();

export const certificateService = {
  getAll() {
    return readStorage(STORAGE_KEYS.CERTIFICATES, []);
  },

  getByUser(userId) {
    return this.getAll().filter((c) => c.userId === userId);
  },

  getById(certId) {
    if (!certId) return null;
    const normalized = certId.trim().toUpperCase();
    return this.getAll().find((c) => c.id.toUpperCase() === normalized) || null;
  },

  getActivities() {
    return readStorage(STORAGE_KEYS.ACTIVITIES, []);
  },

  getVerificationHistory() {
    return readStorage(STORAGE_KEYS.VERIFICATION_HISTORY, []);
  },

  logActivity(activity) {
    const list = this.getActivities();
    const entry = {
      id: `ACT-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...activity,
    };
    const updated = [entry, ...list].slice(0, 40);
    writeStorage(STORAGE_KEYS.ACTIVITIES, updated);
    return entry;
  },

  createCertificate(payload, user) {
    const all = this.getAll();
    const normalizedId = payload.id.trim().toUpperCase();

    if (all.some((c) => c.id.toUpperCase() === normalizedId)) {
      throw new Error(`Certificate ID "${normalizedId}" already exists in the registry.`);
    }

    const submissionRef = generateSubmissionRef();
    const newCert = {
      id: normalizedId,
      submissionRef,
      userId: user?.id || 'USR-GUEST',
      studentName: payload.studentName.trim(),
      studentEmail: payload.studentEmail.trim(),
      studentId: payload.studentId.trim(),
      title: payload.title.trim(),
      institution: payload.institution.trim(),
      course: payload.course.trim(),
      category: payload.category,
      issueDate: payload.issueDate,
      expiryDate: payload.expiryDate || '',
      status: 'PENDING',
      rejectionReason: '',
      verifiedBy: '',
      verifiedAt: '',
      fileName: payload.fileName || '',
      fileType: payload.fileType || '',
      fileSize: payload.fileSize || 0,
      filePreviewUrl: payload.filePreviewUrl || '',
      verificationCount: 0,
    };

    const updated = [newCert, ...all];
    writeStorage(STORAGE_KEYS.CERTIFICATES, updated);

    this.logActivity({
      type: 'UPLOADED',
      title: 'New Credential Submitted',
      description: `${newCert.id} (${newCert.title}) submitted for verification by ${newCert.studentName}.`,
      certificateId: newCert.id,
      actor: newCert.studentName,
    });

    return newCert;
  },

  approveCertificate(certId, adminName = 'Admin') {
    const all = this.getAll();
    let updatedCert = null;
    const next = all.map((c) => {
      if (c.id === certId) {
        updatedCert = {
          ...c,
          status: 'VERIFIED',
          rejectionReason: '',
          verifiedBy: adminName,
          verifiedAt: new Date().toISOString(),
        };
        return updatedCert;
      }
      return c;
    });

    writeStorage(STORAGE_KEYS.CERTIFICATES, next);

    if (updatedCert) {
      this.logActivity({
        type: 'VERIFIED',
        title: 'Certificate Approved',
        description: `${updatedCert.id} (${updatedCert.title}) verified by ${adminName}.`,
        certificateId: updatedCert.id,
        actor: adminName,
      });
    }
    return updatedCert;
  },

  rejectCertificate(certId, reason, adminName = 'Admin') {
    const all = this.getAll();
    let updatedCert = null;
    const next = all.map((c) => {
      if (c.id === certId) {
        updatedCert = {
          ...c,
          status: 'REJECTED',
          rejectionReason: reason.trim() || 'Document did not meet verification requirements.',
          verifiedBy: adminName,
          verifiedAt: new Date().toISOString(),
        };
        return updatedCert;
      }
      return c;
    });

    writeStorage(STORAGE_KEYS.CERTIFICATES, next);

    if (updatedCert) {
      this.logActivity({
        type: 'REJECTED',
        title: 'Certificate Rejected',
        description: `${updatedCert.id} rejected: ${updatedCert.rejectionReason}`,
        certificateId: updatedCert.id,
        actor: adminName,
      });
    }
    return updatedCert;
  },

  deleteCertificate(certId, actorName = 'User') {
    const all = this.getAll();
    const target = all.find((c) => c.id === certId);
    const next = all.filter((c) => c.id !== certId);
    writeStorage(STORAGE_KEYS.CERTIFICATES, next);

    if (target) {
      this.logActivity({
        type: 'DELETED',
        title: 'Certificate Removed',
        description: `${target.id} (${target.title}) removed from repository.`,
        certificateId: target.id,
        actor: actorName,
      });
    }
  },

  verifyPublicCertificate(certId, verifierSource = 'Public Portal Search') {
    const cert = this.getById(certId);
    const reference = generateVerificationRef();
    const timestamp = new Date().toISOString();

    const resultStatus = cert ? cert.status : 'NOT_FOUND';

    if (cert) {
      const all = this.getAll();
      const next = all.map((c) =>
        c.id === cert.id ? { ...c, verificationCount: (c.verificationCount || 0) + 1 } : c
      );
      writeStorage(STORAGE_KEYS.CERTIFICATES, next);
    }

    const history = this.getVerificationHistory();
    const entry = {
      id: `VH-${Date.now()}`,
      certificateId: certId.trim().toUpperCase(),
      result: resultStatus,
      verifier: verifierSource,
      reference,
      timestamp,
    };
    writeStorage(STORAGE_KEYS.VERIFICATION_HISTORY, [entry, ...history].slice(0, 30));

    this.logActivity({
      type: 'LOOKUP',
      title: 'Verification Lookup',
      description: `Lookup for ${certId.trim().toUpperCase()} returned ${resultStatus}.`,
      certificateId: certId.trim().toUpperCase(),
      actor: verifierSource,
    });

    return {
      certificate: cert,
      status: resultStatus,
      reference,
      verifiedAt: timestamp,
    };
  },

  async fetchCertificatesFromApi() {
    try {
      const response = await apiClient.get('/certificates');
      return { source: 'api', data: response.data || [] };
    } catch {
      return { source: 'local', data: this.getAll() };
    }
  },

  async verifyCertificateViaApi(certId, verifierSource = 'Public Portal Search') {
    const normalized = (certId || '').trim().toUpperCase();
    try {
      const response = await apiClient.get(`/certificates/verify/${encodeURIComponent(normalized)}`);
      return {
        source: 'api',
        certificate: response.certificate || null,
        status: response.status || 'NOT_FOUND',
        reference: generateVerificationRef(),
        verifiedAt: new Date().toISOString(),
      };
    } catch {
      return {
        source: 'local',
        ...this.verifyPublicCertificate(normalized, verifierSource),
      };
    }
  },

  async submitCertificateViaApi(payload, user) {
    const localRecord = this.createCertificate(payload, user);
    try {
      const response = await apiClient.post('/certificates', {
        id: localRecord.id,
        title: localRecord.title,
        studentName: localRecord.studentName,
        institution: localRecord.institution,
        issueDate: localRecord.issueDate,
      });
      return { source: 'api', certificate: response.data || localRecord };
    } catch {
      return { source: 'local', certificate: localRecord };
    }
  },
};
