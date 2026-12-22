/**
 * Environment-based database configuration for CertiVerify backend.
 * Reads DATABASE_URL from process.env and falls back cleanly to in-memory
 * demo mode when no external database driver/URL is configured.
 */

export function getDatabaseConfig() {
  const url = process.env.DATABASE_URL || '';
  const ssl = process.env.DATABASE_SSL === 'true';
  const poolSize = Number(process.env.DATABASE_POOL_SIZE || 10);

  return {
    configured: Boolean(url),
    url,
    ssl,
    poolSize: Number.isFinite(poolSize) && poolSize > 0 ? poolSize : 10,
    mode: url ? 'external' : 'in-memory-fallback',
  };
}

/**
 * Returns a standardized database health summary without leaking secrets.
 */
export function getDatabaseHealth() {
  const config = getDatabaseConfig();
  let protocol = null;

  if (config.configured) {
    try {
      protocol = new URL(config.url).protocol.replace(':', '');
    } catch {
      return {
        ok: false,
        mode: 'invalid-url',
        message: 'DATABASE_URL is set but is not a valid connection URI.',
      };
    }
  }

  return {
    ok: true,
    mode: config.mode,
    protocol,
    ssl: config.ssl,
    poolSize: config.poolSize,
    message: config.configured
      ? `Database configured (${protocol}). Attach driver (e.g. pg) to execute queries.`
      : 'No DATABASE_URL set. Running in safe in-memory/LocalStorage fallback mode.',
  };
}
