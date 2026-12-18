import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createRequireAuth, type AuthenticatedRequest } from './auth.js';
import { createAuthRateLimiter } from './rateLimit.js';

const SECRET = 'test-secret-key-minimum-32-characters-long';

function createAuthTestApp(secret = SECRET) {
  const app = express();
  app.get('/protected', createRequireAuth(secret), (req: AuthenticatedRequest, res) => {
    res.json({ success: true, user: req.user });
  });
  return app;
}

function makeUnsignedAlgNoneToken(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.`;
}

describe('createRequireAuth', () => {
  it('throws if jwtSecret is empty or whitespace', () => {
    expect(() => createRequireAuth('')).toThrow();
    expect(() => createRequireAuth('   ')).toThrow();
  });

  it('returns 401 when Authorization header is missing, non-Bearer, or empty Bearer', async () => {
    const app = createAuthTestApp();

    const missingRes = await request(app).get('/protected');
    expect(missingRes.status).toBe(401);
    expect(missingRes.body).toEqual({ success: false, message: 'Authentication required' });

    const basicRes = await request(app).get('/protected').set('Authorization', 'Basic dXNlcjpwYXNz');
    expect(basicRes.status).toBe(401);
    expect(basicRes.body).toEqual({ success: false, message: 'Authentication required' });

    const emptyBearerRes = await request(app).get('/protected').set('Authorization', 'Bearer   ');
    expect(emptyBearerRes.status).toBe(401);
    expect(emptyBearerRes.body).toEqual({ success: false, message: 'Authentication required' });
  });

  it('returns 401 for tampered, wrong-secret, alg:none, or expired tokens', async () => {
    const app = createAuthTestApp();

    const wrongSecret = jwt.sign(
      { userId: 1, email: 'owner@careeros.dev', role: 'OWNER' },
      'another-secret-key-minimum-32-characters',
      { algorithm: 'HS256' },
    );
    const wrongSecretRes = await request(app).get('/protected').set('Authorization', `Bearer ${wrongSecret}`);
    expect(wrongSecretRes.status).toBe(401);
    expect(wrongSecretRes.body).toEqual({ success: false, message: 'Invalid or expired token' });

    const tamperedRes = await request(app).get('/protected').set('Authorization', 'Bearer invalid.token.sig');
    expect(tamperedRes.status).toBe(401);
    expect(tamperedRes.body).toEqual({ success: false, message: 'Invalid or expired token' });

    const unsignedToken = makeUnsignedAlgNoneToken({ userId: 1, email: 'owner@careeros.dev', role: 'OWNER' });
    const algNoneRes = await request(app).get('/protected').set('Authorization', `Bearer ${unsignedToken}`);
    expect(algNoneRes.status).toBe(401);
    expect(algNoneRes.body).toEqual({ success: false, message: 'Invalid or expired token' });

    const expired = jwt.sign(
      { userId: 1, email: 'owner@careeros.dev', role: 'OWNER' },
      SECRET,
      { algorithm: 'HS256', expiresIn: '-1s' },
    );
    const expiredRes = await request(app).get('/protected').set('Authorization', `Bearer ${expired}`);
    expect(expiredRes.status).toBe(401);
    expect(expiredRes.body).toEqual({ success: false, message: 'Invalid or expired token' });
  });

  it('returns 401 when payload claims are invalid (userId, email, or role)', async () => {
    const app = createAuthTestApp();

    const invalidPayloads: Array<Record<string, unknown>> = [
      { userId: 0, email: 'owner@careeros.dev', role: 'OWNER' },
      { userId: -1, email: 'owner@careeros.dev', role: 'OWNER' },
      { userId: 1.5, email: 'owner@careeros.dev', role: 'OWNER' },
      { userId: 1, email: '', role: 'OWNER' },
      { userId: 1, email: '   ', role: 'OWNER' },
      { userId: 1, email: 'owner@careeros.dev' },
      { userId: 1, email: 'owner@careeros.dev', role: '' },
      { userId: 1, email: 'owner@careeros.dev', role: '   ' },
    ];

    for (const payload of invalidPayloads) {
      const token = jwt.sign(payload, SECRET, { algorithm: 'HS256' });
      const res = await request(app).get('/protected').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(401);
      expect(res.body).toEqual({ success: false, message: 'Invalid token payload' });
    }
  });

  it('attaches req.user and calls next for valid Bearer JWT (case-insensitive scheme)', async () => {
    const app = createAuthTestApp();
    const token = jwt.sign(
      { userId: 1, email: 'owner@careeros.dev', role: 'OWNER' },
      SECRET,
      { algorithm: 'HS256' },
    );

    const res = await request(app).get('/protected').set('Authorization', `bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      user: { userId: 1, email: 'owner@careeros.dev', role: 'OWNER' },
    });
  });
});

describe('createAuthRateLimiter', () => {
  it('throws if limit is not a positive integer', () => {
    expect(() => createAuthRateLimiter(0)).toThrow();
    expect(() => createAuthRateLimiter(-1)).toThrow();
    expect(() => createAuthRateLimiter(1.5)).toThrow();
  });

  it('blocks requests exceeding limit with 429, sets standard RateLimit-* headers only, and isolates instances', async () => {
    const app1 = express();
    app1.post('/login', createAuthRateLimiter(2), (_req, res) => res.json({ ok: true }));

    const app2 = express();
    app2.post('/login', createAuthRateLimiter(2), (_req, res) => res.json({ ok: true }));

    const first = await request(app1).post('/login');
    expect(first.status).toBe(200);
    expect(first.headers['ratelimit-limit']).toBe('2');
    expect(first.headers['ratelimit-remaining']).toBe('1');
    expect(first.headers['ratelimit-reset']).toBeDefined();
    expect(first.headers['x-ratelimit-limit']).toBeUndefined();
    expect(first.headers['x-ratelimit-remaining']).toBeUndefined();
    expect(first.headers['x-ratelimit-reset']).toBeUndefined();

    expect((await request(app1).post('/login')).status).toBe(200);

    const blocked = await request(app1).post('/login');
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({
      success: false,
      message: 'Too many authentication attempts. Try again in 15 minutes.',
    });

    // Separate app instance should have independent rate-limit state
    expect((await request(app2).post('/login')).status).toBe(200);
  });
});
