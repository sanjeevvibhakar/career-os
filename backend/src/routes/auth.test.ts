import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import type { Pool } from 'pg';
import { createApp } from '../app.js';
import { loadEnvConfig, type EnvConfig } from '../config/env.js';
import { createDbPool, initDb } from '../db.js';
import { createPostgresUserStore } from './auth.js';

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

  it('applies trust proxy setting, returns 429 on PUT /api/auth/password rate limit, and returns 400 on malformed JSON', async () => {
    const env = createTestEnv({ trustProxy: 1 });
    const app = await createApp({ env, dbPool: null });
    expect(app.get('trust proxy')).toBe(1);

    const malformedRes = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "owner@careeros.dev",');
    expect(malformedRes.status).toBe(400);
    expect(malformedRes.body).toEqual({
      success: false,
      message: 'Invalid JSON request body',
    });

    const token = jwt.sign(
      { userId: 1, email: 'owner@careeros.dev', role: 'OWNER' },
      env.jwtSecret,
      { algorithm: 'HS256', expiresIn: '1h' }
    );

    const passwordApp = await createApp({ env: createTestEnv(), dbPool: null });
    for (let i = 0; i < 10; i += 1) {
      const res = await request(passwordApp)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({ currentPassword: 'WrongPassword123!', newPassword: 'ValidNewPassword123!' });
      expect(res.status).toBe(401);
    }

    const limitedRes = await request(passwordApp)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'WrongPassword123!', newPassword: 'ValidNewPassword123!' });
    expect(limitedRes.status).toBe(429);
    expect(limitedRes.body.success).toBe(false);
  });

  it('enforces bcrypt 72-byte UTF-8 ceiling and non-whitespace password rules', async () => {
    const env = createTestEnv({ allowRegistration: true });
    const app = await createApp({ env, dbPool: null });

    const whitespacePwRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Whitespace User', email: 'ws@careeros.dev', password: '            ' });
    expect(whitespacePwRes.status).toBe(400);

    // 25 four-byte emojis = 25 UTF-16 code units * 2 = 50 length, 100 UTF-8 bytes (> 72)
    const multiByteTooLong = '😀'.repeat(25);
    const utf8OverflowRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Emoji User', email: 'emoji@careeros.dev', password: multiByteTooLong });
    expect(utf8OverflowRes.status).toBe(400);

    const token = jwt.sign(
      { userId: 1, email: 'owner@careeros.dev', role: 'OWNER' },
      env.jwtSecret,
      { algorithm: 'HS256', expiresIn: '1h' }
    );
    const changeWhitespaceRes = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'OwnerPassword123!', newPassword: '            ' });
    expect(changeWhitespaceRes.status).toBe(400);
  });
});

describe('Database pool, initialization, and PostgreSQL user store unit tests', () => {
  it('parses connection string hostnames and SSL options in createDbPool', async () => {
    expect(createDbPool(undefined)).toBeNull();
    expect(createDbPool('   ')).toBeNull();

    const localPool = createDbPool('postgres://user:pass@localhost:5432/careeros');
    expect(localPool).not.toBeNull();
    expect(localPool!.options.ssl).toBe(false);
    expect(localPool!.listenerCount('error')).toBeGreaterThanOrEqual(1);
    await localPool!.end();

    const ipv4LocalPool = createDbPool('postgres://user:pass@127.0.0.1:5432/careeros');
    expect(ipv4LocalPool!.options.ssl).toBe(false);
    await ipv4LocalPool!.end();

    const ipv6LocalPool = createDbPool('postgres://user:pass@[::1]:5432/careeros');
    expect(ipv6LocalPool!.options.ssl).toBe(false);
    await ipv6LocalPool!.end();

    const remotePoolStrict = createDbPool('postgres://user:pass@db.example.com:5432/careeros?host=localhost');
    expect(remotePoolStrict!.options.ssl).toEqual({ rejectUnauthorized: true });
    await remotePoolStrict!.end();

    const remotePoolRelaxed = createDbPool('postgres://user:pass@db.example.com:5432/careeros', false);
    expect(remotePoolRelaxed!.options.ssl).toEqual({ rejectUnauthorized: false });
    await remotePoolRelaxed!.end();

    const sslDisabledPool = createDbPool('postgres://user:pass@db.example.com:5432/careeros?sslmode=disable');
    expect(sslDisabledPool!.options.ssl).toBe(false);
    await sslDisabledPool!.end();
  });

  it('initializes schema and seeds owner account when users table is empty', async () => {
    const queryMock = vi
      .fn()
      .mockResolvedValueOnce({ rows: [] }) // DDL
      .mockResolvedValueOnce({ rows: [{ count: '0' }] }) // COUNT(*)
      .mockResolvedValueOnce({ rows: [] }); // INSERT owner
    const releaseMock = vi.fn();
    const mockPool = {
      connect: vi.fn().mockResolvedValue({
        query: queryMock,
        release: releaseMock,
      }),
    } as unknown as Pool;

    const env = createTestEnv();
    await initDb(mockPool, env);

    expect(queryMock).toHaveBeenCalledTimes(3);
    expect(queryMock.mock.calls[0][0]).toContain('CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx');
    expect(queryMock.mock.calls[1][0]).toContain('SELECT COUNT(*) AS count FROM users');
    expect(queryMock.mock.calls[2][0]).toContain('INSERT INTO users');

    const insertParams = queryMock.mock.calls[2][1] as string[];
    expect(insertParams[0]).toBe('owner@careeros.dev');
    expect(insertParams[2]).toBe('Sanjeev Vibhakar');
    expect(await bcrypt.compare('OwnerPassword123!', insertParams[1])).toBe(true);
    expect(releaseMock).toHaveBeenCalledTimes(1);
  });

  it('executes parameterized queries in createPostgresUserStore and handles duplicate emails', async () => {
    const queryMock = vi.fn();
    const mockPool = { query: queryMock } as unknown as Pool;
    const store = createPostgresUserStore(mockPool);

    queryMock.mockResolvedValueOnce({
      rows: [{ id: 1, email: 'owner@careeros.dev', name: 'Owner', role: 'OWNER', password_hash: 'hash' }],
    });
    const foundByEmail = await store.findByEmail('Owner@CareerOS.dev');
    expect(foundByEmail).toEqual({
      id: 1,
      email: 'owner@careeros.dev',
      name: 'Owner',
      role: 'OWNER',
      passwordHash: 'hash',
    });
    expect(queryMock.mock.calls[0][1]).toEqual(['owner@careeros.dev']);

    queryMock.mockResolvedValueOnce({
      rows: [{ id: 1, email: 'owner@careeros.dev', name: 'Owner', role: 'OWNER', password_hash: 'hash' }],
    });
    const foundById = await store.findById(1);
    expect(foundById?.id).toBe(1);
    expect(queryMock.mock.calls[1][1]).toEqual([1]);

    queryMock.mockResolvedValueOnce({
      rows: [{ id: 2, email: 'user@careeros.dev', name: 'User', role: 'USER', password_hash: 'h2' }],
    });
    const created = await store.createUser({
      email: 'User@CareerOS.dev',
      name: 'User',
      role: 'USER',
      passwordHash: 'h2',
    });
    expect(created?.id).toBe(2);
    expect(queryMock.mock.calls[2][1]).toEqual(['user@careeros.dev', 'h2', 'User', 'USER']);

    const dupError = Object.assign(new Error('duplicate key'), { code: '23505' });
    queryMock.mockRejectedValueOnce(dupError);
    const duplicate = await store.createUser({
      email: 'user@careeros.dev',
      name: 'User',
      role: 'USER',
      passwordHash: 'h2',
    });
    expect(duplicate).toBeNull();

    queryMock.mockResolvedValueOnce({ rowCount: 1 });
    const updated = await store.updatePassword(1, 'new-hash');
    expect(updated).toBe(true);
    expect(queryMock.mock.calls[4][1]).toEqual(['new-hash', 1]);
  });
});
