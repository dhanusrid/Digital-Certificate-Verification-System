/**
 * Centralized environment configuration for the CertiVerify frontend.
 */
export const env = {
  appName: import.meta.env.VITE_APP_NAME || 'CertiVerify',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
};
