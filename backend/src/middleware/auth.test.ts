import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createRequireAuth } from './auth.js';
import { createAuthRateLimiter } from './rateLimit.js';

const SECRET = 'test-secret-key-minimum-32-characters-long';

function mockRes() {
  const res: any = { statusCode: 200, body: null };
  res.status = (code: number) => { res.statusCode = code; return res; };
  res.json = (data: unknown) => { res.body = data; return res; };
  return res;
}

describe('createRequireAuth', () => {
  const requireAuth = createRequireAuth(SECRET);

  it('returns 401 when Authorization header is missing', () => {
    const req: any = { headers: {} };
    const res = mockRes();
    const next = vi.fn();
    requireAuth(req, res, next);
    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 when Bearer token is empty', () => {
    const req: any = { headers: { authorization: 'Bearer   ' } };
    const res = mockRes();
    const next = vi.fn();
    requireAuth(req, res, next);
    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('returns 401 on invalid or expired Bearer JWT', () => {
    const res1 = mockRes();
    const next1 = vi.fn();
    requireAuth({ headers: { authorization: 'Bearer invalid.token' } } as any, res1, next1);
    expect(res1.statusCode).toBe(401);
    expect(next1).not.toHaveBeenCalled();

    const expired = jwt.sign({ userId: 1, email: 'owner@careeros.dev', role: 'OWNER' }, SECRET, { expiresIn: '-1s' });
    const res2 = mockRes();
    const next2 = vi.fn();
    requireAuth({ headers: { authorization: `Bearer ${expired}` } } as any, res2, next2);
    expect(res2.statusCode).toBe(401);
    expect(next2).not.toHaveBeenCalled();
  });

  it('returns 401 when JWT payload lacks required userId or email', () => {
    const badPayloadToken = jwt.sign({ role: 'OWNER' }, SECRET);
    const req: any = { headers: { authorization: `Bearer ${badPayloadToken}` } };
    const res = mockRes();
    const next = vi.fn();
    requireAuth(req, res, next);
    expect(res.statusCode).toBe(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('attaches req.user and calls next for valid Bearer JWT', () => {
    const token = jwt.sign({ userId: 1, email: 'owner@careeros.dev', role: 'OWNER' }, SECRET);
    const req: any = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = vi.fn();
    requireAuth(req, res, next);
    expect(next).toHaveBeenCalledOnce();
    expect(req.user).toMatchObject({ userId: 1, email: 'owner@careeros.dev', role: 'OWNER' });
  });
});

describe('createAuthRateLimiter', () => {
  it('blocks requests exceeding max limit with 429 and isolates limiter instances', async () => {
    const app1 = express();
    app1.post('/login', createAuthRateLimiter(2), (_req, res) => res.json({ ok: true }));

    const app2 = express();
    app2.post('/login', createAuthRateLimiter(2), (_req, res) => res.json({ ok: true }));

    expect((await request(app1).post('/login')).status).toBe(200);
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
