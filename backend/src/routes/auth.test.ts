import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../app.js';
import { loadEnvConfig, type EnvConfig } from '../config/env.js';

function createTestEnv(overrides: Partial<EnvConfig> = {}): EnvConfig {
  const base = loadEnvConfig({
    NODE_ENV: 'test',
    JWT_SECRET: 'test-jwt-secret-key-at-least-32-characters-long',
    JWT_EXPIRES_IN: '1h',
    CORS_ORIGINS: 'http://localhost:5173,https://careeros.example.com',
    OWNER_EMAIL: 'owner@careeros.dev',
    OWNER_PASSWORD: 'OwnerPassword123!',
    OWNER_NAME: 'Sanjeev Vibhakar',
    ALLOW_REGISTRATION: 'false',
  } as NodeJS.ProcessEnv);

  return {
    ...base,
    ...overrides,
  };
}

describe('Auth routes, CORS, and protected endpoints integration', () => {
  it('rejects legacy PIN login with 400 and invalid password with 401', async () => {
    const app = await createApp({ env: createTestEnv(), dbPool: null });

    const pinRes = await request(app)
      .post('/api/auth/login')
      .send({ pin: '1234' });
    expect(pinRes.status).toBe(400);
    expect(pinRes.body.success).toBe(false);

    const wrongPasswordRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'owner@careeros.dev', password: 'WrongPassword123!' });
    expect(wrongPasswordRes.status).toBe(401);
    expect(wrongPasswordRes.body.success).toBe(false);

    const unknownUserRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'unknown@careeros.dev', password: 'SomePassword123!' });
    expect(unknownUserRes.status).toBe(401);
    expect(unknownUserRes.body.success).toBe(false);
  });

  it('rejects missing, tampered, and expired Bearer tokens with 401 on protected routes', async () => {
    const env = createTestEnv();
    const app = await createApp({ env, dbPool: null });

    const tamperedToken = 'tampered.jwt.token';
    const expiredToken = jwt.sign(
      { userId: 1, email: 'owner@careeros.dev', role: 'OWNER' },
      env.jwtSecret,
      { algorithm: 'HS256', expiresIn: '-1s' }
    );

    const protectedRequests = [
      () => request(app).get('/api/auth/me'),
      () => request(app).put('/api/auth/password').send({ currentPassword: 'OwnerPassword123!', newPassword: 'NewOwnerPassword123!' }),
      () => request(app).get('/api/sync/status'),
    ];

    for (const makeReq of protectedRequests) {
      const missingRes = await makeReq();
      expect(missingRes.status).toBe(401);
      expect(missingRes.body.success).toBe(false);

      const tamperedRes = await makeReq().set('Authorization', `Bearer ${tamperedToken}`);
      expect(tamperedRes.status).toBe(401);
      expect(tamperedRes.body.success).toBe(false);

      const expiredRes = await makeReq().set('Authorization', `Bearer ${expiredToken}`);
      expect(expiredRes.status).toBe(401);
      expect(expiredRes.body.success).toBe(false);
    }
  });

  it('returns 429 after exceeding login rate limit (10 attempts) on POST /api/auth/login', async () => {
    const app = await createApp({ env: createTestEnv(), dbPool: null });

    for (let i = 0; i < 10; i += 1) {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@careeros.dev', password: 'InvalidPassword123!' });
      expect(res.status).toBe(401);
    }

    const rateLimitedRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@careeros.dev', password: 'InvalidPassword123!' });
    expect(rateLimitedRes.status).toBe(429);
    expect(rateLimitedRes.body.success).toBe(false);
  });

  it('authenticates owner, returns profile without passwordHash, and updates password', async () => {
    const app = await createApp({ env: createTestEnv(), dbPool: null });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'Owner@CareerOS.dev', password: 'OwnerPassword123!' });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.success).toBe(true);
    expect(typeof loginRes.body.data?.token).toBe('string');
    expect(loginRes.body.data?.user).toEqual({
      id: 1,
      email: 'owner@careeros.dev',
      name: 'Sanjeev Vibhakar',
      role: 'OWNER',
    });
    expect(loginRes.body.data?.user?.passwordHash).toBeUndefined();

    const token = loginRes.body.data.token as string;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body).toEqual({
      success: true,
      data: {
        id: 1,
        email: 'owner@careeros.dev',
        name: 'Sanjeev Vibhakar',
        role: 'OWNER',
      },
    });
    expect(meRes.body.data.passwordHash).toBeUndefined();

    const badChangeRes = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'WrongCurrentPassword', newPassword: 'UpdatedPassword123!' });
    expect(badChangeRes.status).toBe(401);
    expect(badChangeRes.body.success).toBe(false);

    const changeRes = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'OwnerPassword123!', newPassword: 'UpdatedPassword123!' });
    expect(changeRes.status).toBe(200);
    expect(changeRes.body.success).toBe(true);

    const oldLoginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'owner@careeros.dev', password: 'OwnerPassword123!' });
    expect(oldLoginRes.status).toBe(401);

    const newLoginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'owner@careeros.dev', password: 'UpdatedPassword123!' });
    expect(newLoginRes.status).toBe(200);
    expect(newLoginRes.body.success).toBe(true);
    expect(typeof newLoginRes.body.data?.token).toBe('string');
  });

  it('respects allowRegistration and enforces password length and duplicate email checks', async () => {
    const disabledApp = await createApp({
      env: createTestEnv({ allowRegistration: false }),
      dbPool: null,
    });

    const disabledRes = await request(disabledApp)
      .post('/api/auth/register')
      .send({ name: 'New User', email: 'newuser@careeros.dev', password: 'ValidPassword123!' });
    expect(disabledRes.status).toBe(403);
    expect(disabledRes.body.success).toBe(false);

    const enabledApp = await createApp({
      env: createTestEnv({ allowRegistration: true }),
      dbPool: null,
    });

    const shortPwRes = await request(enabledApp)
      .post('/api/auth/register')
      .send({ name: 'New User', email: 'newuser@careeros.dev', password: 'short' });
    expect(shortPwRes.status).toBe(400);
    expect(shortPwRes.body.success).toBe(false);

    const createdRes = await request(enabledApp)
      .post('/api/auth/register')
      .send({ name: 'New User', email: 'NewUser@CareerOS.dev', password: 'ValidPassword123!' });
    expect(createdRes.status).toBe(201);
    expect(createdRes.body.success).toBe(true);
    expect(typeof createdRes.body.data?.token).toBe('string');
    expect(createdRes.body.data?.user).toMatchObject({
      email: 'newuser@careeros.dev',
      name: 'New User',
      role: 'USER',
    });
    expect(createdRes.body.data?.user?.passwordHash).toBeUndefined();

    const duplicateRes = await request(enabledApp)
      .post('/api/auth/register')
      .send({ name: 'Another User', email: 'newuser@careeros.dev', password: 'ValidPassword123!' });
    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.success).toBe(false);
  });

  it('enforces strict CORS origins without throwing 500s', async () => {
    const app = await createApp({ env: createTestEnv(), dbPool: null });

    const allowedRes = await request(app)
      .get('/health')
      .set('Origin', 'http://localhost:5173');
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers['access-control-allow-origin']).toBe('http://localhost:5173');

    const secondAllowedRes = await request(app)
      .get('/health')
      .set('Origin', 'https://careeros.example.com');
    expect(secondAllowedRes.status).toBe(200);
    expect(secondAllowedRes.headers['access-control-allow-origin']).toBe('https://careeros.example.com');

    const disallowedRes = await request(app)
      .get('/health')
      .set('Origin', 'https://evil.example.com');
    expect(disallowedRes.status).toBeLessThan(500);
    expect(disallowedRes.headers['access-control-allow-origin']).toBeUndefined();

    const preflightDisallowedRes = await request(app)
      .options('/api/auth/login')
      .set('Origin', 'https://evil.example.com')
      .set('Access-Control-Request-Method', 'POST');
    expect(preflightDisallowedRes.status).toBeLessThan(500);
    expect(preflightDisallowedRes.headers['access-control-allow-origin']).toBeUndefined();
  });
});
