import axios from 'axios';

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

// Response handler
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error?.response?.status;
    const requestUrl: string = typeof error?.config?.url === 'string' ? error.config.url : '';

    if (status === 401 && !requestUrl.includes('/auth/login')) {
      authHandlers.onUnauthorized();
    }

    console.warn('Backend API request error:', error?.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (data: { email: string; password: string }) =>
    apiClient.post<never, ApiDataResponse<AuthPayload>>('/auth/login', data),
  register: (data: { name: string; email: string; password: string }) =>
    apiClient.post<never, ApiDataResponse<AuthPayload>>('/auth/register', data),
  getMe: () => apiClient.get<never, ApiDataResponse<AuthUser>>('/auth/me'),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiClient.put<never, ApiMessageResponse>('/auth/password', data),
};
