import crypto from 'crypto';

export type NodeEnv = 'development' | 'production' | 'test';

export interface EnvConfig {
  port: number;
  nodeEnv: NodeEnv;
  databaseUrl: string | undefined;
  jwtSecret: string;
  jwtExpiresIn: string;
  corsOrigins: string[];
  ownerEmail: string | undefined;
  ownerPassword: string | undefined;
  ownerName: string;
  allowRegistration: boolean;
  trustProxy: boolean | number;
  dbSslRejectUnauthorized: boolean;
}

const VALID_NODE_ENVS: ReadonlySet<NodeEnv> = new Set(['development', 'production', 'test']);
const MIN_PRODUCTION_JWT_SECRET_LENGTH = 32;
const DEFAULT_PORT = 8080;
const DEFAULT_CORS_ORIGIN = 'http://localhost:5173';
const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');

function parseNodeEnv(rawNodeEnv: string | undefined): NodeEnv {
  const normalized = rawNodeEnv?.trim();
  if (!normalized) {
    return 'development';
  }
  if (VALID_NODE_ENVS.has(normalized as NodeEnv)) {
    return normalized as NodeEnv;
  }
  throw new Error(
    `Invalid NODE_ENV: "${normalized}". Expected one of: development, production, test.`
  );
}

function parsePort(rawPort: string | undefined): number {
  const normalized = rawPort?.trim();
  if (!normalized) {
    return DEFAULT_PORT;
  }
  const port = Number(normalized);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT: "${normalized}". Must be an integer between 1 and 65535.`);
  }
  return port;
}

function parseCorsOrigins(rawCorsOrigins: string | undefined): string[] {
  const origins = (rawCorsOrigins || DEFAULT_CORS_ORIGIN)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return origins.length > 0 ? origins : [DEFAULT_CORS_ORIGIN];
}

function parseTrustProxy(rawTrustProxy: string | undefined, nodeEnv: NodeEnv): boolean | number {
  const normalized = rawTrustProxy?.trim().toLowerCase();
  if (!normalized) {
    return nodeEnv === 'production' ? 1 : false;
  }
  if (normalized === 'true') {
    return true;
  }
  if (normalized === 'false') {
    return false;
  }
  const hops = Number(normalized);
  if (Number.isInteger(hops) && hops >= 0) {
    return hops;
  }
  throw new Error(
    `Invalid TRUST_PROXY: "${rawTrustProxy}". Expected "true", "false", or a non-negative integer.`
  );
}

/**
 * Loads and validates runtime environment configuration, failing fast in production
 * when required security settings (such as a strong JWT_SECRET) are missing or invalid.
 */
export function loadEnvConfig(rawEnv: NodeJS.ProcessEnv = process.env): EnvConfig {
  const nodeEnv = parseNodeEnv(rawEnv.NODE_ENV);
  const port = parsePort(rawEnv.PORT);
  const rawSecret = rawEnv.JWT_SECRET?.trim();

  if (nodeEnv === 'production' && (!rawSecret || rawSecret.length < MIN_PRODUCTION_JWT_SECRET_LENGTH)) {
    throw new Error(
      `JWT_SECRET must be set and at least ${MIN_PRODUCTION_JWT_SECRET_LENGTH} characters in production.`
    );
  }

  if (!rawSecret && nodeEnv !== 'test') {
    console.warn('⚠️ JWT_SECRET not set; using ephemeral dev secret (tokens invalidate on restart).');
  }

  return {
    port,
    nodeEnv,
    databaseUrl: rawEnv.DATABASE_URL?.trim() || undefined,
    jwtSecret: rawSecret || EPHEMERAL_DEV_SECRET,
    jwtExpiresIn: rawEnv.JWT_EXPIRES_IN?.trim() || '7d',
    corsOrigins: parseCorsOrigins(rawEnv.CORS_ORIGINS),
    ownerEmail: rawEnv.OWNER_EMAIL?.trim().toLowerCase() || undefined,
    ownerPassword: rawEnv.OWNER_PASSWORD || undefined,
    ownerName: rawEnv.OWNER_NAME?.trim() || 'Sanjeev Vibhakar',
    allowRegistration: rawEnv.ALLOW_REGISTRATION === 'true',
    trustProxy: parseTrustProxy(rawEnv.TRUST_PROXY, nodeEnv),
    dbSslRejectUnauthorized: rawEnv.DB_SSL_REJECT_UNAUTHORIZED?.trim().toLowerCase() !== 'false',
  };
}
