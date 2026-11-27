import {
  INITIAL_ACTIVITIES,
  INITIAL_CERTIFICATES,
  INITIAL_INSTITUTIONS,
  INITIAL_USERS,
  INITIAL_VERIFICATION_HISTORY,
} from '../data/mockData';

export const STORAGE_KEYS = {
  USERS: 'certiverify_users_v1',
  SESSION: 'certiverify_session_v1',
  CERTIFICATES: 'certiverify_certificates_v1',
  INSTITUTIONS: 'certiverify_institutions_v1',
  ACTIVITIES: 'certiverify_activities_v1',
  VERIFICATION_HISTORY: 'certiverify_verification_history_v1',
  THEME: 'certiverify_theme_v1',
};

export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('LocalStorage write failed:', err);
  }
}

export function initializeDemoDatabase() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    writeStorage(STORAGE_KEYS.USERS, INITIAL_USERS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.CERTIFICATES)) {
    writeStorage(STORAGE_KEYS.CERTIFICATES, INITIAL_CERTIFICATES);
  }
  if (!localStorage.getItem(STORAGE_KEYS.INSTITUTIONS)) {
    writeStorage(STORAGE_KEYS.INSTITUTIONS, INITIAL_INSTITUTIONS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ACTIVITIES)) {
    writeStorage(STORAGE_KEYS.ACTIVITIES, INITIAL_ACTIVITIES);
  }
  if (!localStorage.getItem(STORAGE_KEYS.VERIFICATION_HISTORY)) {
    writeStorage(STORAGE_KEYS.VERIFICATION_HISTORY, INITIAL_VERIFICATION_HISTORY);
  }
}
