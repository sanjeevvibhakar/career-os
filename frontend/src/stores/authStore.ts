import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, configureApiAuth } from '../services/api';
import type { AuthUser } from '../services/api';

export const PIN_REGEX = /^\d{4,6}$/;
export const MAX_PIN_ATTEMPTS = 5;
export const PIN_LOCKOUT_MS = 60_000;

const PBKDF2_ITERATIONS = 100_000;
const PBKDF2_KEY_BITS = 256;

const AUTH_STORAGE_KEY = 'career-os-auth';
const LEGACY_JWT_KEY = 'career_os_jwt';
const DEFAULT_USER_NAME = 'Sanjeev';

interface PersistedAuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: AuthUser | null;
  userName: string;
  devicePinHash: string | null;
  devicePinSalt: string | null;
  pinAttempts: number;
  pinLockedUntil: number | null;
}

export interface AuthState extends PersistedAuthState {
  loginWithPassword: (email: string, password: string) => Promise<AuthUser>;
  setDevicePin: (pin: string) => Promise<void>;
  clearDevicePin: () => void;
  unlockWithDevicePin: (pin: string) => Promise<boolean>;
  lockSession: () => void;
  logout: () => void;
  handleUnauthorized: () => void;
  loadUser: () => void;
  /** @deprecated Legacy local PIN login removed; always returns false until LoginPage UI is updated. */
  login: (pin: string) => boolean;
}

const INITIAL_AUTH_DATA: PersistedAuthState = {
  isAuthenticated: false,
  token: null,
  user: null,
  userName: DEFAULT_USER_NAME,
  devicePinHash: null,
  devicePinSalt: null,
  pinAttempts: 0,
  pinLockedUntil: null,
};

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const buffer = new ArrayBuffer(hex.length / 2);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function generateRandomSalt(): string {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('Web Crypto random generator is unavailable in this environment');
  }
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

async function hashDevicePin(pin: string, saltHex: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API is unavailable in this environment');
  }
  const pinBytes = new TextEncoder().encode(pin);
  const saltBytes = hexToBytes(saltHex);
  const key = await globalThis.crypto.subtle.importKey('raw', pinBytes, 'PBKDF2', false, [
    'deriveBits',
  ]);
  const derivedBits = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    key,
    PBKDF2_KEY_BITS
  );
  return bytesToHex(new Uint8Array(derivedBits));
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function clearLegacyJwt(): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(LEGACY_JWT_KEY);
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      ...INITIAL_AUTH_DATA,

      loginWithPassword: async (email: string, password: string) => {
        const response = await authApi.login({ email, password });
        if (!response?.success || !response.data?.token || !response.data?.user) {
          throw new Error(response?.message || 'Authentication failed');
        }

        clearLegacyJwt();
        const { token, user } = response.data;
        const prevUserId = get().user?.id;
        const isDifferentUser = prevUserId != null && prevUserId !== user.id;

        set({
          isAuthenticated: true,
          token,
          user,
          userName: user.name || DEFAULT_USER_NAME,
          pinAttempts: 0,
          pinLockedUntil: null,
          ...(isDifferentUser ? { devicePinHash: null, devicePinSalt: null } : {}),
        });
        return user;
      },

      setDevicePin: async (pin: string) => {
        if (!PIN_REGEX.test(pin)) {
          throw new Error('Device PIN must be 4 to 6 digits');
        }
        const salt = generateRandomSalt();
        const hash = await hashDevicePin(pin, salt);
        set({
          devicePinHash: hash,
          devicePinSalt: salt,
          pinAttempts: 0,
          pinLockedUntil: null,
        });
      },

      clearDevicePin: () => {
        set({
          devicePinHash: null,
          devicePinSalt: null,
          pinAttempts: 0,
          pinLockedUntil: null,
        });
      },

      unlockWithDevicePin: async (pin: string) => {
        const { token, devicePinHash, devicePinSalt, pinLockedUntil } = get();
        if (!token || !devicePinHash || !devicePinSalt) {
          return false;
        }

        if (pinLockedUntil !== null && Date.now() < pinLockedUntil) {
          return false;
        }

        const candidateHash = await hashDevicePin(pin, devicePinSalt);

        // Re-read store after async PBKDF2 work to guard against concurrent logout/401/PIN changes
        const latest = get();
        const now = Date.now();
        if (
          !latest.token ||
          latest.devicePinHash !== devicePinHash ||
          latest.devicePinSalt !== devicePinSalt ||
          (latest.pinLockedUntil !== null && now < latest.pinLockedUntil)
        ) {
          return false;
        }

        if (constantTimeEqual(candidateHash, latest.devicePinHash)) {
          set({
            isAuthenticated: true,
            pinAttempts: 0,
            pinLockedUntil: null,
          });
          return true;
        }

        const baseAttempts =
          latest.pinLockedUntil !== null && now >= latest.pinLockedUntil ? 0 : latest.pinAttempts;
        const nextAttempts = baseAttempts + 1;
        set({
          pinAttempts: nextAttempts,
          pinLockedUntil: nextAttempts >= MAX_PIN_ATTEMPTS ? now + PIN_LOCKOUT_MS : null,
        });
        return false;
      },

      lockSession: () => {
        set({ isAuthenticated: false });
      },

      logout: () => {
        clearLegacyJwt();
        set({ ...INITIAL_AUTH_DATA });
      },

      handleUnauthorized: () => {
        clearLegacyJwt();
        set({
          token: null,
          isAuthenticated: false,
        });
      },

      loadUser: () => {
        // No-op; Zustand persist middleware handles state rehydration
      },

      login: (_pin: string) => false,
    }),
    {
      name: AUTH_STORAGE_KEY,
      version: 2,
      partialize: (state): PersistedAuthState => ({
        isAuthenticated: state.isAuthenticated,
        token: state.token,
        user: state.user,
        userName: state.userName,
        devicePinHash: state.devicePinHash,
        devicePinSalt: state.devicePinSalt,
        pinAttempts: state.pinAttempts,
        pinLockedUntil: state.pinLockedUntil,
      }),
      migrate: (persistedState: unknown, version: number): PersistedAuthState => {
        // Drop legacy v0/v1 state (which relied on hardcoded local PIN '1234' without JWT)
        if (version < 2 || !persistedState || typeof persistedState !== 'object') {
          return { ...INITIAL_AUTH_DATA };
        }
        const candidate = persistedState as Partial<PersistedAuthState> & { pin?: unknown };
        if (candidate.pin === '1234') {
          return { ...INITIAL_AUTH_DATA };
        }
        const token = typeof candidate.token === 'string' && candidate.token.length > 0 ? candidate.token : null;
        const user = candidate.user ?? null;
        return {
          isAuthenticated: token ? Boolean(candidate.isAuthenticated) : false,
          token,
          user,
          userName: user?.name ?? (typeof candidate.userName === 'string' ? candidate.userName : DEFAULT_USER_NAME),
          devicePinHash: typeof candidate.devicePinHash === 'string' ? candidate.devicePinHash : null,
          devicePinSalt: typeof candidate.devicePinSalt === 'string' ? candidate.devicePinSalt : null,
          pinAttempts: typeof candidate.pinAttempts === 'number' ? candidate.pinAttempts : 0,
          pinLockedUntil: typeof candidate.pinLockedUntil === 'number' ? candidate.pinLockedUntil : null,
        };
      },
    }
  )
);

configureApiAuth({
  getToken: () => useAuthStore.getState().token,
  onUnauthorized: () => useAuthStore.getState().handleUnauthorized(),
});
