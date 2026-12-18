import axios from 'axios';
import type { AxiosResponse } from 'axios';

// Use nullish coalescing so empty string ("") works for Nginx /api proxying in Docker
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'https://career-os-backend.onrender.com';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: string;
}

export interface AuthPayload {
  token: string;
  user: AuthUser;
}

export interface ApiDataResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiMessageResponse {
  success: boolean;
  message: string;
}

interface ApiAuthHandlers {
  getToken: () => string | null;
  onUnauthorized: () => void;
}

const EXCLUDED_401_PATHS = ['/auth/login', '/auth/register', '/auth/password'];

let authHandlers: ApiAuthHandlers = {
  getToken: () => null,
  onUnauthorized: () => {},
};

/**
 * Registers token lookup and 401 handler callbacks for apiClient interceptors
 * without introducing a circular module dependency with authStore.
 */
export function configureApiAuth(handlers: ApiAuthHandlers): void {
  authHandlers = handlers;
}

function isExcluded401Url(rawUrl: unknown): boolean {
  if (typeof rawUrl !== 'string' || rawUrl.length === 0) {
    return false;
  }
  const pathWithoutQuery = rawUrl.split('?')[0].split('#')[0];
  const normalized = pathWithoutQuery.startsWith('/') ? pathWithoutQuery : `/${pathWithoutQuery}`;
  return EXCLUDED_401_PATHS.some(
    (excluded) => normalized === excluded || normalized.endsWith(excluded)
  );
}

async function requestData<T>(request: Promise<AxiosResponse<T>>): Promise<T> {
  const response = await request;
  return response.data;
}

export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token automatically from registered auth state provider
apiClient.interceptors.request.use((config) => {
  const token = authHandlers.getToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Preserve AxiosResponse contract; trigger unauthorized handler on protected-route 401s
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401 && !isExcluded401Url(error?.config?.url)) {
      authHandlers.onUnauthorized();
    }

    console.warn('Backend API request error:', error?.response?.data || error?.message);
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (data: { email: string; password: string }) =>
    requestData(apiClient.post<ApiDataResponse<AuthPayload>>('/auth/login', data)),
  register: (data: { name: string; email: string; password: string }) =>
    requestData(apiClient.post<ApiDataResponse<AuthPayload>>('/auth/register', data)),
  getMe: () => requestData(apiClient.get<ApiDataResponse<AuthUser>>('/auth/me')),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    requestData(apiClient.put<ApiMessageResponse>('/auth/password', data)),
};

/**
 * Extracts a user-friendly error message from an Axios/Error rejection payload.
 */
export function extractApiErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const response = (err as { response?: { data?: { message?: unknown } } }).response;
    if (typeof response?.data?.message === 'string' && response.data.message.trim().length > 0) {
      return response.data.message;
    }
  }
  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }
  return fallback;
}
