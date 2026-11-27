import { STORAGE_KEYS, initializeDemoDatabase, readStorage, writeStorage } from './storageService';
import { certificateService } from './certificateService';

initializeDemoDatabase();

export const institutionService = {
  getAll() {
    return readStorage(STORAGE_KEYS.INSTITUTIONS, []);
  },

  create(payload) {
    const all = this.getAll();
    const normalizedId = payload.id.trim().toUpperCase();
    if (all.some((inst) => inst.id.toUpperCase() === normalizedId)) {
      throw new Error(`Institution ID "${normalizedId}" already exists.`);
    }

    const newInst = {
      id: normalizedId,
      name: payload.name.trim(),
      type: payload.type,
      email: payload.email.trim(),
      status: payload.status || 'Active',
      location: payload.location?.trim() || 'Global',
      accreditationCode: payload.accreditationCode?.trim() || `ACC-${Math.floor(1000 + Math.random() * 9000)}`,
      issuedCount: Number(payload.issuedCount) || 0,
      joinedAt: new Date().toISOString().split('T')[0],
    };

    const next = [newInst, ...all];
    writeStorage(STORAGE_KEYS.INSTITUTIONS, next);

    certificateService.logActivity({
      type: 'INSTITUTION',
      title: 'Institution Added',
      description: `${newInst.name} (${newInst.id}) registered in CertiVerify.`,
      certificateId: '',
      actor: 'Administrator',
    });

    return newInst;
  },

  update(instId, updates) {
    const all = this.getAll();
    let updatedInst = null;
    const next = all.map((inst) => {
      if (inst.id === instId) {
        updatedInst = { ...inst, ...updates };
        return updatedInst;
      }
      return inst;
    });
    writeStorage(STORAGE_KEYS.INSTITUTIONS, next);
    return updatedInst;
  },
};
