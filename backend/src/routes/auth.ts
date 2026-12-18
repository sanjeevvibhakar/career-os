import { Router, type RequestHandler, type Response, type NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Pool } from 'pg';
import { z } from 'zod';
import type { EnvConfig } from '../config/env.js';
import { BCRYPT_ROUNDS } from '../db.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

const DUMMY_PASSWORD_HASH = bcrypt.hashSync('dummy-timing-guard-password', BCRYPT_ROUNDS);

const strongPasswordSchema = z
  .string()
  .min(10)
  .max(72)
  .refine(
    (password) => Buffer.byteLength(password, 'utf8') <= 72 && password.trim().length > 0,
    { message: 'Password must be non-whitespace and at most 72 UTF-8 bytes' }
  );

export const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255),
  password: strongPasswordSchema,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: strongPasswordSchema,
});

export interface UserRecord {
  id: number;
  email: string;
  name: string;
  role: string;
  passwordHash: string;
}

export interface PublicUser {
  id: number;
  email: string;
  name: string;
  role: string;
}

export interface UserStore {
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: number): Promise<UserRecord | null>;
  createUser(input: {
    email: string;
    name: string;
    role: string;
    passwordHash: string;
  }): Promise<UserRecord | null>;
  updatePassword(id: number, passwordHash: string): Promise<boolean>;
}

interface UserRow {
  id: number;
  email: string;
  name: string;
  role: string;
  password_hash: string;
}

function mapUserRow(row: UserRow): UserRecord {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    passwordHash: row.password_hash,
  };
}

function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

function isPgUniqueViolation(err: unknown): boolean {
  return (err as { code?: string } | null)?.code === '23505';
}

function signAuthToken(user: UserRecord, env: EnvConfig): string {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    env.jwtSecret,
    {
      algorithm: 'HS256',
      expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
    }
  );
}

function buildAuthResponse(user: UserRecord, env: EnvConfig) {
  return {
    success: true,
    data: {
      token: signAuthToken(user, env),
      user: toPublicUser(user),
    },
  };
}

function requireUserId(req: AuthenticatedRequest, res: Response): number | null {
  const userId = req.user?.userId;
  if (!userId) {
    res.status(401).json({ success: false, message: 'Authentication required' });
    return null;
  }
  return userId;
}

/**
 * Creates a PostgreSQL-backed `UserStore` using parameterized queries.
 */
export function createPostgresUserStore(pool: Pool): UserStore {
  return {
    async findByEmail(email: string): Promise<UserRecord | null> {
      const result = await pool.query<UserRow>(
        `SELECT id, email, name, role, password_hash
         FROM users
         WHERE LOWER(email) = $1
         LIMIT 1`,
        [email.toLowerCase()]
      );
      const row = result.rows[0];
      return row ? mapUserRow(row) : null;
    },

    async findById(id: number): Promise<UserRecord | null> {
      const result = await pool.query<UserRow>(
        `SELECT id, email, name, role, password_hash
         FROM users
         WHERE id = $1
         LIMIT 1`,
        [id]
      );
      const row = result.rows[0];
      return row ? mapUserRow(row) : null;
    },

    async createUser(input): Promise<UserRecord | null> {
      const normalizedEmail = input.email.toLowerCase();
      try {
        const result = await pool.query<UserRow>(
          `INSERT INTO users (email, password_hash, name, role)
           VALUES ($1, $2, $3, $4)
           RETURNING id, email, name, role, password_hash`,
          [normalizedEmail, input.passwordHash, input.name, input.role]
        );
        const row = result.rows[0];
        return row ? mapUserRow(row) : null;
      } catch (err) {
        if (isPgUniqueViolation(err)) {
          return null;
        }
        throw err;
      }
    },

    async updatePassword(id: number, passwordHash: string): Promise<boolean> {
      const result = await pool.query(
        `UPDATE users
         SET password_hash = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [passwordHash, id]
      );
      return (result.rowCount ?? 0) > 0;
    },
  };
}

async function createMemoryUserStore(env: EnvConfig): Promise<UserStore> {
  let users: UserRecord[] = [];
  let nextId = 1;

  if (env.ownerEmail && env.ownerPassword) {
    const passwordHash = await bcrypt.hash(env.ownerPassword, BCRYPT_ROUNDS);
    users = [
      {
        id: nextId,
        email: env.ownerEmail.toLowerCase(),
        name: env.ownerName,
        role: 'OWNER',
        passwordHash,
      },
    ];
    nextId += 1;
  }

  return {
    async findByEmail(email: string): Promise<UserRecord | null> {
      const normalizedEmail = email.toLowerCase();
      return users.find((u) => u.email === normalizedEmail) ?? null;
    },

    async findById(id: number): Promise<UserRecord | null> {
      return users.find((u) => u.id === id) ?? null;
    },

    async createUser(input): Promise<UserRecord | null> {
      const normalizedEmail = input.email.toLowerCase();
      if (users.some((u) => u.email === normalizedEmail)) {
        return null;
      }
      const created: UserRecord = {
        id: nextId,
        email: normalizedEmail,
        name: input.name,
        role: input.role,
        passwordHash: input.passwordHash,
      };
      nextId += 1;
      users = [...users, created];
      return created;
    },

    async updatePassword(id: number, passwordHash: string): Promise<boolean> {
      if (!users.some((u) => u.id === id)) {
        return false;
      }
      users = users.map((u) => (u.id === id ? { ...u, passwordHash } : u));
      return true;
    },
  };
}

export interface CreateAuthRouterDeps {
  env: EnvConfig;
  dbPool: Pool | null;
  requireAuth: RequestHandler;
  authRateLimiter: RequestHandler;
}

/**
 * Creates the `/api/auth` Express router backed by PostgreSQL when `dbPool` is provided
 * or an isolated per-app in-memory user store in DB-less mode.
 */
export async function createAuthRouter({
  env,
  dbPool,
  requireAuth,
  authRateLimiter,
}: CreateAuthRouterDeps): Promise<Router> {
  const router = Router();
  const userStore = dbPool ? createPostgresUserStore(dbPool) : await createMemoryUserStore(env);

  router.post('/login', authRateLimiter, async (req, res: Response, next: NextFunction) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: 'Valid email and password are required',
        });
        return;
      }

      const email = parsed.data.email.toLowerCase();
      const user = await userStore.findByEmail(email);
      const passwordValid = await bcrypt.compare(
        parsed.data.password,
        user ? user.passwordHash : DUMMY_PASSWORD_HASH
      );

      if (!user || !passwordValid) {
        res.status(401).json({ success: false, message: 'Invalid email or password' });
        return;
      }

      res.status(200).json(buildAuthResponse(user, env));
    } catch (err) {
      next(err);
    }
  });

  router.post('/register', authRateLimiter, async (req, res: Response, next: NextFunction) => {
    try {
      if (!env.allowRegistration) {
        res.status(403).json({ success: false, message: 'Registration is disabled' });
        return;
      }

      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          message: 'Valid name, email, and non-whitespace password (10-72 bytes) are required',
        });
        return;
      }

      const email = parsed.data.email.toLowerCase();
      const existing = await userStore.findByEmail(email);
      if (existing) {
        res.status(409).json({
          success: false,
          message: 'An account with this email already exists',
        });
        return;
      }

      const passwordHash = await bcrypt.hash(parsed.data.password, BCRYPT_ROUNDS);
      const created = await userStore.createUser({
        email,
        name: parsed.data.name,
        role: 'USER',
        passwordHash,
      });

      if (!created) {
        res.status(409).json({
          success: false,
          message: 'An account with this email already exists',
        });
        return;
      }

      res.status(201).json(buildAuthResponse(created, env));
    } catch (err) {
      next(err);
    }
  });

  router.get('/me', requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = requireUserId(req, res);
      if (!userId) {
        return;
      }

      const user = await userStore.findById(userId);
      if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
      }

      res.status(200).json({
        success: true,
        data: toPublicUser(user),
      });
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/password',
    authRateLimiter,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      try {
        const userId = requireUserId(req, res);
        if (!userId) {
          return;
        }

        const parsed = changePasswordSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({
            success: false,
            message: 'Current password and a non-whitespace new password (10-72 bytes) are required',
          });
          return;
        }

        const user = await userStore.findById(userId);
        if (!user) {
          res.status(404).json({ success: false, message: 'User not found' });
          return;
        }

        const matches = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
        if (!matches) {
          res.status(401).json({ success: false, message: 'Current password is incorrect' });
          return;
        }

        const newHash = await bcrypt.hash(parsed.data.newPassword, BCRYPT_ROUNDS);
        const updated = await userStore.updatePassword(user.id, newHash);
        if (!updated) {
          res.status(404).json({ success: false, message: 'User not found' });
          return;
        }

        res.status(200).json({
          success: true,
          message: 'Password updated successfully',
        });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
