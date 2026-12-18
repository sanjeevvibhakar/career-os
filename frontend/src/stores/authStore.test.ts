import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { AxiosAdapter, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore, PIN_LOCKOUT_MS, MAX_PIN_ATTEMPTS } from './authStore';
import { apiClient, authApi } from '../services/api';

const TEST_USER = {
  id: 1,
  email: 'sanjeev@example.com',
  name: 'Sanjeev Vibhakar',
  role: 'OWNER',
};

const SECOND_USER = {
  id: 2,
  email: 'other@example.com',
  name: 'Other User',
  role: 'USER',
};

function resetAuthStore() {
  useAuthStore.setState({
    isAuthenticated: false,
    token: null,
    user: null,
    userName: 'Sanjeev',
    devicePinHash: null,
    devicePinSalt: null,
    pinAttempts: 0,
    pinLockedUntil: null,
  });
}

describe('authStore & apiClient auth integration', () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    localStorage.clear();
    resetAuthStore();
  });

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('unlockWithDevicePin returns false when no token or no devicePinHash is configured', async () => {
    expect(await useAuthStore.getState().unlockWithDevicePin('2580')).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);

    useAuthStore.setState({ token: 'valid-jwt-token', devicePinHash: null, devicePinSalt: null });
    expect(await useAuthStore.getState().unlockWithDevicePin('2580')).toBe(false);

    await useAuthStore.getState().setDevicePin('2580');
    useAuthStore.setState({ token: null, isAuthenticated: false });
    expect(await useAuthStore.getState().unlockWithDevicePin('2580')).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('setDevicePin validates 4-6 digit PIN and hashes with random salt via PBKDF2 without storing plaintext', async () => {
    await expect(useAuthStore.getState().setDevicePin('123')).rejects.toThrow();
    await expect(useAuthStore.getState().setDevicePin('1234567')).rejects.toThrow();
    await expect(useAuthStore.getState().setDevicePin('abcd')).rejects.toThrow();
    await expect(useAuthStore.getState().setDevicePin('')).rejects.toThrow();

    const importKeySpy = vi.spyOn(crypto.subtle, 'importKey');
    const deriveBitsSpy = vi.spyOn(crypto.subtle, 'deriveBits');

    await useAuthStore.getState().setDevicePin('73915');
    expect(importKeySpy).toHaveBeenCalledWith('raw', expect.anything(), 'PBKDF2', false, ['deriveBits']);
    expect(deriveBitsSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'PBKDF2',
        iterations: 100_000,
        hash: 'SHA-256',
      }),
      expect.anything(),
      256
    );

    const firstState = useAuthStore.getState();
    expect(firstState.devicePinHash).toBeTruthy();
    expect(firstState.devicePinSalt).toBeTruthy();
    expect(firstState.devicePinHash).not.toContain('73915');

    const persistedRaw = localStorage.getItem('career-os-auth') ?? '';
    expect(persistedRaw).not.toContain('73915');

    await useAuthStore.getState().setDevicePin('73915');
    const secondState = useAuthStore.getState();
    expect(secondState.devicePinSalt).not.toBe(firstState.devicePinSalt);
    expect(secondState.devicePinHash).not.toBe(firstState.devicePinHash);
  });

  it('lockSession retains token, user, and PIN hash/salt while unlockWithDevicePin restores authentication', async () => {
    useAuthStore.setState({
      isAuthenticated: true,
      token: 'jwt-token-123',
      user: TEST_USER,
      userName: TEST_USER.name,
    });
    await useAuthStore.getState().setDevicePin('4826');

    useAuthStore.getState().lockSession();

    const lockedState = useAuthStore.getState();
    expect(lockedState.isAuthenticated).toBe(false);
    expect(lockedState.token).toBe('jwt-token-123');
    expect(lockedState.user).toEqual(TEST_USER);
    expect(lockedState.devicePinHash).toBeTruthy();
    expect(lockedState.devicePinSalt).toBeTruthy();

    expect(await useAuthStore.getState().unlockWithDevicePin('0000')).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);

    expect(await useAuthStore.getState().unlockWithDevicePin('4826')).toBe(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().pinAttempts).toBe(0);
  });

  it('unlockWithDevicePin aborts and stays unauthenticated if logout or handleUnauthorized runs while hashing is pending', async () => {
    useAuthStore.setState({
      isAuthenticated: true,
      token: 'jwt-pending-logout',
      user: TEST_USER,
      userName: TEST_USER.name,
    });
    await useAuthStore.getState().setDevicePin('4826');
    const storedHash = useAuthStore.getState().devicePinHash!;
    useAuthStore.getState().lockSession();

    let resolveDeriveBits!: (bits: ArrayBuffer) => void;
    const pendingDerive = new Promise<ArrayBuffer>((resolve) => {
      resolveDeriveBits = resolve;
    });
    vi.spyOn(crypto.subtle, 'deriveBits').mockReturnValueOnce(pendingDerive);

    // Case 1: logout() executes while PBKDF2 derivation is still in-flight
    const unlockDuringLogout = useAuthStore.getState().unlockWithDevicePin('4826');
    useAuthStore.getState().logout();

    const matchingBytes = new Uint8Array(
      storedHash.match(/.{2}/g)!.map((hex) => parseInt(hex, 16))
    );
    resolveDeriveBits(matchingBytes.buffer);

    expect(await unlockDuringLogout).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().token).toBeNull();

    // Case 2: handleUnauthorized() executes while PBKDF2 derivation is in-flight
    useAuthStore.setState({
      isAuthenticated: false,
      token: 'jwt-pending-401',
      user: TEST_USER,
      userName: TEST_USER.name,
    });
    await useAuthStore.getState().setDevicePin('4826');
    const storedHash2 = useAuthStore.getState().devicePinHash!;
    useAuthStore.getState().lockSession();

    let resolveDeriveBits2!: (bits: ArrayBuffer) => void;
    const pendingDerive2 = new Promise<ArrayBuffer>((resolve) => {
      resolveDeriveBits2 = resolve;
    });
    vi.spyOn(crypto.subtle, 'deriveBits').mockReturnValueOnce(pendingDerive2);

    const unlockDuring401 = useAuthStore.getState().unlockWithDevicePin('4826');
    useAuthStore.getState().handleUnauthorized();

    const matchingBytes2 = new Uint8Array(
      storedHash2.match(/.{2}/g)!.map((hex) => parseInt(hex, 16))
    );
    resolveDeriveBits2(matchingBytes2.buffer);

    expect(await unlockDuring401).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().token).toBeNull();
  });

  it('triggers a 60-second cooldown after 5 consecutive failed unlockWithDevicePin attempts', async () => {
    vi.useFakeTimers();
    const startTime = new Date('2026-06-01T12:00:00.000Z').getTime();
    vi.setSystemTime(startTime);

    useAuthStore.setState({
      isAuthenticated: true,
      token: 'jwt-token-lockout',
      user: TEST_USER,
      userName: TEST_USER.name,
    });
    await useAuthStore.getState().setDevicePin('918273');
    useAuthStore.getState().lockSession();

    for (let i = 0; i < MAX_PIN_ATTEMPTS; i += 1) {
      const ok = await useAuthStore.getState().unlockWithDevicePin('111111');
      expect(ok).toBe(false);
    }

    const lockedOutState = useAuthStore.getState();
    expect(lockedOutState.pinAttempts).toBe(MAX_PIN_ATTEMPTS);
    expect(lockedOutState.pinLockedUntil).toBe(startTime + PIN_LOCKOUT_MS);

    expect(await useAuthStore.getState().unlockWithDevicePin('918273')).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);

    vi.setSystemTime(startTime + PIN_LOCKOUT_MS - 1000);
    expect(await useAuthStore.getState().unlockWithDevicePin('918273')).toBe(false);

    vi.setSystemTime(startTime + PIN_LOCKOUT_MS + 1);
    expect(await useAuthStore.getState().unlockWithDevicePin('918273')).toBe(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().pinAttempts).toBe(0);
    expect(useAuthStore.getState().pinLockedUntil).toBeNull();
  });

  it('logout clears token, user, PIN hash/salt, lockout counters, and sets isAuthenticated false', async () => {
    localStorage.setItem('career_os_jwt', 'legacy-token');
    useAuthStore.setState({
      isAuthenticated: true,
      token: 'jwt-token-abc',
      user: TEST_USER,
      userName: TEST_USER.name,
      pinAttempts: 3,
      pinLockedUntil: Date.now() + 30_000,
    });
    await useAuthStore.getState().setDevicePin('1357');

    useAuthStore.getState().logout();

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.token).toBeNull();
    expect(state.user).toBeNull();
    expect(state.userName).toBe('Sanjeev');
    expect(state.devicePinHash).toBeNull();
    expect(state.devicePinSalt).toBeNull();
    expect(state.pinAttempts).toBe(0);
    expect(state.pinLockedUntil).toBeNull();
    expect(localStorage.getItem('career_os_jwt')).toBeNull();
  });

  it('loginWithPassword stores token and user, syncs userName, removes career_os_jwt, and clears PIN if a different user logs in', async () => {
    localStorage.setItem('career_os_jwt', 'stale-legacy-jwt');

    const loginSpy = vi
      .spyOn(authApi, 'login')
      .mockResolvedValueOnce({
        success: true,
        data: {
          token: 'fresh-jwt-token',
          user: TEST_USER,
        },
      })
      .mockResolvedValueOnce({
        success: true,
        data: {
          token: 'second-user-jwt',
          user: SECOND_USER,
        },
      });

    await useAuthStore.getState().loginWithPassword('sanjeev@example.com', 'StrongPass123!');

    expect(loginSpy).toHaveBeenCalledWith({
      email: 'sanjeev@example.com',
      password: 'StrongPass123!',
    });

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.token).toBe('fresh-jwt-token');
    expect(state.user).toEqual(TEST_USER);
    expect(state.userName).toBe('Sanjeev Vibhakar');
    expect(localStorage.getItem('career_os_jwt')).toBeNull();

    // Set a device PIN for user 1, then log in as user 2
    await useAuthStore.getState().setDevicePin('4321');
    expect(useAuthStore.getState().devicePinHash).toBeTruthy();

    await useAuthStore.getState().loginWithPassword('other@example.com', 'OtherPass123!');
    const nextState = useAuthStore.getState();
    expect(nextState.user).toEqual(SECOND_USER);
    expect(nextState.userName).toBe('Other User');
    expect(nextState.devicePinHash).toBeNull();
    expect(nextState.devicePinSalt).toBeNull();
    expect(nextState.pinAttempts).toBe(0);
    expect(nextState.pinLockedUntil).toBeNull();
  });

  it('loginWithPassword leaves state unauthenticated on HTTP error or malformed 200 payload', async () => {
    vi.spyOn(authApi, 'login').mockRejectedValueOnce(new Error('401 Unauthorized'));
    await expect(
      useAuthStore.getState().loginWithPassword('sanjeev@example.com', 'WrongPass')
    ).rejects.toThrow('401 Unauthorized');

    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();

    vi.spyOn(authApi, 'login').mockResolvedValueOnce({
      success: false,
      message: 'Malformed login payload',
      data: { token: '', user: TEST_USER },
    });
    await expect(
      useAuthStore.getState().loginWithPassword('sanjeev@example.com', 'StrongPass123!')
    ).rejects.toThrow('Malformed login payload');

    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('handleUnauthorized clears token and sets isAuthenticated false without wiping other localStorage keys', () => {
    localStorage.setItem('career-os-dsa', '{"solved":42}');
    localStorage.setItem('career-os-budget', '{"monthly":50000}');

    useAuthStore.setState({
      isAuthenticated: true,
      token: 'expired-jwt',
      user: TEST_USER,
      userName: TEST_USER.name,
    });

    useAuthStore.getState().handleUnauthorized();

    const state = useAuthStore.getState();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(localStorage.getItem('career-os-dsa')).toBe('{"solved":42}');
    expect(localStorage.getItem('career-os-budget')).toBe('{"monthly":50000}');
  });

  it('apiClient preserves AxiosResponse contract, attaches Bearer token, and excludes /auth/login, /auth/register, and /auth/password from 401 logout', async () => {
    let capturedAuthHeader: unknown;
    const mockAdapter: AxiosAdapter = async (config: InternalAxiosRequestConfig) => {
      capturedAuthHeader = config.headers?.Authorization;
      const url = config.url ?? '';
      if (
        url.includes('auth/login') ||
        url.includes('auth/register') ||
        url.includes('auth/password') ||
        url.includes('/protected-401')
      ) {
        const err = Object.assign(new Error('Unauthorized'), {
          config,
          isAxiosError: true,
          response: {
            status: 401,
            statusText: 'Unauthorized',
            headers: {},
            config,
            data: { success: false, message: 'Unauthorized' },
          },
        });
        throw err;
      }
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: { success: true, data: { ok: true } },
      };
    };

    apiClient.defaults.adapter = mockAdapter;

    useAuthStore.setState({
      isAuthenticated: true,
      token: 'bearer-test-token',
      user: TEST_USER,
      userName: TEST_USER.name,
    });

    const okRes = await apiClient.get('/health');
    expect(capturedAuthHeader).toBe('Bearer bearer-test-token');
    expect(okRes.status).toBe(200);
    expect(okRes.data).toEqual({ success: true, data: { ok: true } });

    const unauthorizedSpy = vi.spyOn(useAuthStore.getState(), 'handleUnauthorized');

    // 401 on /auth/login, auth/login, /auth/register, and /auth/password must NOT invoke handleUnauthorized
    await expect(authApi.login({ email: 'a@b.com', password: 'wrong' })).rejects.toThrow();
    await expect(apiClient.post('auth/login', { email: 'a@b.com', password: 'wrong' })).rejects.toThrow();
    await expect(authApi.register({ name: 'A', email: 'a@b.com', password: 'Password123!' })).rejects.toThrow();
    await expect(
      authApi.changePassword({ currentPassword: 'wrong', newPassword: 'NewStrongPassword123!' })
    ).rejects.toThrow();

    expect(unauthorizedSpy).not.toHaveBeenCalled();
    expect(useAuthStore.getState().token).toBe('bearer-test-token');
    expect(useAuthStore.getState().isAuthenticated).toBe(true);

    // 401 on protected endpoint MUST invoke handleUnauthorized
    await expect(apiClient.get('/protected-401')).rejects.toThrow();
    expect(unauthorizedSpy).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().token).toBeNull();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('clearDevicePin resets device PIN hash, salt, and lockout counters while keeping session token', async () => {
    useAuthStore.setState({
      isAuthenticated: true,
      token: 'jwt-keep-me',
      user: TEST_USER,
      userName: TEST_USER.name,
      pinAttempts: 2,
      pinLockedUntil: Date.now() + 10_000,
    });
    await useAuthStore.getState().setDevicePin('2468');

    useAuthStore.getState().clearDevicePin();

    const state = useAuthStore.getState();
    expect(state.devicePinHash).toBeNull();
    expect(state.devicePinSalt).toBeNull();
    expect(state.pinAttempts).toBe(0);
    expect(state.pinLockedUntil).toBeNull();
    expect(state.token).toBe('jwt-keep-me');
    expect(state.isAuthenticated).toBe(true);
  });

  it('rejects legacy hardcoded 1234 PIN login and clears legacy v0/v1 state during migration', () => {
    expect(useAuthStore.getState().login('1234')).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);

    const migrate = useAuthStore.persist.getOptions().migrate;
    expect(migrate).toBeDefined();

    const migratedLegacy = migrate?.({ isAuthenticated: true, userName: 'Sanjeev' }, 0) as {
      isAuthenticated: boolean;
      token: string | null;
    };
    expect(migratedLegacy.isAuthenticated).toBe(false);
    expect(migratedLegacy.token).toBeNull();

    const migratedV2WithPin1234 = migrate?.(
      { isAuthenticated: true, token: 'old', pin: '1234' },
      2
    ) as { isAuthenticated: boolean; token: string | null };
    expect(migratedV2WithPin1234.isAuthenticated).toBe(false);
    expect(migratedV2WithPin1234.token).toBeNull();
  });

  it('authApi.changePassword sends PUT /auth/password with Authorization header and unwraps response data', async () => {
    let capturedMethod: string | undefined;
    let capturedUrl: string | undefined;
    let capturedBody: string | undefined;
    let capturedAuth: unknown;

    apiClient.defaults.adapter = async (config) => {
      capturedMethod = config.method;
      capturedUrl = config.url;
      capturedBody = config.data as string;
      capturedAuth = config.headers?.Authorization;
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: { success: true, message: 'Password updated successfully' },
      };
    };

    useAuthStore.setState({ token: 'jwt-change-pw', isAuthenticated: true });

    const result = await authApi.changePassword({
      currentPassword: 'OldPassword123!',
      newPassword: 'NewStrongPassword123!',
    });

    expect(capturedMethod).toBe('put');
    expect(capturedUrl).toBe('/auth/password');
    expect(JSON.parse(capturedBody ?? '{}')).toEqual({
      currentPassword: 'OldPassword123!',
      newPassword: 'NewStrongPassword123!',
    });
    expect(capturedAuth).toBe('Bearer jwt-change-pw');
    expect(result).toEqual({ success: true, message: 'Password updated successfully' });
  });
});
