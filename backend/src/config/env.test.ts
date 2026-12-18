import { describe, it, expect, vi } from 'vitest';
import { loadEnvConfig } from './env.js';

describe('loadEnvConfig', () => {
  it('throws in production when JWT_SECRET is missing', () => {
    expect(() =>
      loadEnvConfig({ NODE_ENV: 'production' } as NodeJS.ProcessEnv)
    ).toThrow(/JWT_SECRET/);
  });

  it('throws in production when JWT_SECRET is shorter than 32 chars', () => {
    expect(() =>
      loadEnvConfig({ NODE_ENV: 'production', JWT_SECRET: 'short' } as NodeJS.ProcessEnv)
    ).toThrow(/JWT_SECRET/);
  });

  it('throws in production when JWT_SECRET is only whitespace even if >= 32 chars', () => {
    expect(() =>
      loadEnvConfig({
        NODE_ENV: 'production',
        JWT_SECRET: '                                    ',
      } as NodeJS.ProcessEnv)
    ).toThrow(/JWT_SECRET/);
  });

  it('succeeds in production when JWT_SECRET is at least 32 chars', () => {
    const secret = 'a'.repeat(32);
    const cfg = loadEnvConfig({
      NODE_ENV: 'production',
      JWT_SECRET: secret,
      PORT: '3000',
      DATABASE_URL: 'postgres://user:pass@localhost:5432/careeros',
      OWNER_EMAIL: ' Owner@Example.COM ',
      OWNER_PASSWORD: 'secret-password',
      OWNER_NAME: ' Custom Owner ',
      ALLOW_REGISTRATION: 'true',
    } as NodeJS.ProcessEnv);

    expect(cfg).toEqual({
      port: 3000,
      nodeEnv: 'production',
      databaseUrl: 'postgres://user:pass@localhost:5432/careeros',
      jwtSecret: secret,
      jwtExpiresIn: '7d',
      corsOrigins: ['http://localhost:5173'],
      ownerEmail: 'owner@example.com',
      ownerPassword: 'secret-password',
      ownerName: 'Custom Owner',
      allowRegistration: true,
      trustProxy: 1,
      dbSslRejectUnauthorized: true,
    });
  });

  it('parses comma-separated CORS_ORIGINS and defaults in development', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const cfg = loadEnvConfig({
        NODE_ENV: 'development',
        CORS_ORIGINS: 'http://localhost:5173, https://careeros.example.com ',
      } as NodeJS.ProcessEnv);

      expect(cfg.corsOrigins).toEqual(['http://localhost:5173', 'https://careeros.example.com']);
      expect(cfg.jwtSecret.length).toBeGreaterThanOrEqual(32);
      expect(cfg.allowRegistration).toBe(false);
      expect(cfg.port).toBe(8080);
      expect(cfg.nodeEnv).toBe('development');
      expect(cfg.ownerName).toBe('Sanjeev Vibhakar');
      expect(warnSpy).toHaveBeenCalledTimes(1);
    } finally {
      warnSpy.mockRestore();
    }
  });

  it('does not warn in test mode when JWT_SECRET is omitted', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const cfg = loadEnvConfig({ NODE_ENV: 'test' } as NodeJS.ProcessEnv);
      expect(cfg.nodeEnv).toBe('test');
      expect(cfg.jwtSecret.length).toBeGreaterThanOrEqual(32);
      expect(warnSpy).not.toHaveBeenCalled();
    } finally {
      warnSpy.mockRestore();
    }
  });

  it('throws when NODE_ENV has an unexpected value', () => {
    expect(() =>
      loadEnvConfig({ NODE_ENV: 'staging' } as NodeJS.ProcessEnv)
    ).toThrow(/NODE_ENV/);
  });

  it('throws when PORT is invalid', () => {
    expect(() =>
      loadEnvConfig({ NODE_ENV: 'test', PORT: 'not-a-number' } as NodeJS.ProcessEnv)
    ).toThrow(/PORT/);
    expect(() =>
      loadEnvConfig({ NODE_ENV: 'test', PORT: '70000' } as NodeJS.ProcessEnv)
    ).toThrow(/PORT/);
  });

  it('parses TRUST_PROXY defaults and explicit values', () => {
    const devDefault = loadEnvConfig({ NODE_ENV: 'test' } as NodeJS.ProcessEnv);
    expect(devDefault.trustProxy).toBe(false);

    const prodDefault = loadEnvConfig({
      NODE_ENV: 'production',
      JWT_SECRET: 'a'.repeat(32),
    } as NodeJS.ProcessEnv);
    expect(prodDefault.trustProxy).toBe(1);

    expect(
      loadEnvConfig({ NODE_ENV: 'test', TRUST_PROXY: 'true' } as NodeJS.ProcessEnv).trustProxy
    ).toBe(true);
    expect(
      loadEnvConfig({ NODE_ENV: 'test', TRUST_PROXY: 'false' } as NodeJS.ProcessEnv).trustProxy
    ).toBe(false);
    expect(
      loadEnvConfig({ NODE_ENV: 'test', TRUST_PROXY: '2' } as NodeJS.ProcessEnv).trustProxy
    ).toBe(2);
    expect(
      loadEnvConfig({ NODE_ENV: 'test', TRUST_PROXY: '0' } as NodeJS.ProcessEnv).trustProxy
    ).toBe(0);

    expect(() =>
      loadEnvConfig({ NODE_ENV: 'test', TRUST_PROXY: 'invalid' } as NodeJS.ProcessEnv)
    ).toThrow(/TRUST_PROXY/);
    expect(() =>
      loadEnvConfig({ NODE_ENV: 'test', TRUST_PROXY: '-1' } as NodeJS.ProcessEnv)
    ).toThrow(/TRUST_PROXY/);
  });

  it('parses DB_SSL_REJECT_UNAUTHORIZED defaulting to true and false only when "false"', () => {
    expect(
      loadEnvConfig({ NODE_ENV: 'test' } as NodeJS.ProcessEnv).dbSslRejectUnauthorized
    ).toBe(true);
    expect(
      loadEnvConfig({ NODE_ENV: 'test', DB_SSL_REJECT_UNAUTHORIZED: 'true' } as NodeJS.ProcessEnv)
        .dbSslRejectUnauthorized
    ).toBe(true);
    expect(
      loadEnvConfig({ NODE_ENV: 'test', DB_SSL_REJECT_UNAUTHORIZED: 'false' } as NodeJS.ProcessEnv)
        .dbSslRejectUnauthorized
    ).toBe(false);
  });
});
