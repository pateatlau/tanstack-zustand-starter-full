import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { z } from 'zod';
import type { AppError } from '@/types/error';
import { useAuthStore } from '@/store/useAuthStore';
import { refresh as refreshTokens } from '@/api/auth.api';

type RetryConfig = AxiosRequestConfig & { __isRetry?: boolean };

const API_URL = import.meta.env.MODE === 'test' ? '/api' : '/api';

const baseOrigin = (() => {
  try {
    const url = new URL(
      API_URL,
      typeof window !== 'undefined'
        ? window.location.origin
        : 'http://localhost'
    );
    return url.origin;
  } catch {
    return 'http://localhost';
  }
})();

export const http = axios.create({
  baseURL: API_URL,
  timeout: 15_000,
  withCredentials: true,
  xsrfCookieName: 'csrfToken',
  xsrfHeaderName: 'X-CSRF-Token',
});

http.interceptors.request.use((config) => {
  try {
    const absolute = new URL(
      config.url ?? '',
      new URL(config.baseURL ?? '/api', baseOrigin)
    );
    const sameOrigin = absolute.origin === baseOrigin;
    const token = useAuthStore.getState().tokens?.accessToken;
    if (sameOrigin && token) {
      // headers can be various shapes; coerce to a simple record to safely set Authorization
      const headers =
        (config.headers as Record<string, string> | undefined) ?? {};
      headers['Authorization'] = `Bearer ${token}`;
      config.headers = headers as any;
    }
  } catch {}
  return config;
});

let isRefreshing = false;
let waiters: Array<(token: string | null) => void> = [];

function subscribeToken(cb: (token: string | null) => void) {
  waiters.push(cb);
}
function publishToken(token: string | null) {
  waiters.forEach((cb) => cb(token));
  waiters = [];
}

http.interceptors.response.use(
  (r) => r,
  async (err: AxiosError): Promise<any> => {
    const status = err.response?.status ?? 0;
    const original = (err.config ?? {}) as RetryConfig;

    if (status === 401 && !original.__isRetry) {
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const tokens = await refreshTokens();
          useAuthStore.getState().setTokens(tokens);
          publishToken(tokens.accessToken);
        } catch {
          publishToken(null);
          useAuthStore.getState().clearSession();
        } finally {
          isRefreshing = false;
        }
      }
      return new Promise((resolve, reject) => {
        subscribeToken(async (token) => {
          if (!token) return reject(err);
          try {
            original.__isRetry = true;
            original.headers = {
              ...(original.headers || {}),
              Authorization: `Bearer ${token}`,
            };
            resolve(http.request(original));
          } catch (e) {
            reject(e);
          }
        });
      });
    }

    const appErr: AppError = {
      status,
      code: (err.response?.data as any)?.code ?? undefined,
      message: err.message,
      details: import.meta.env.DEV ? err.response?.data : undefined,
    };
    throw appErr;
  }
);

export async function getValidated<T>(
  url: string,
  schema: z.ZodType<T>,
  config?: AxiosRequestConfig & { signal?: AbortSignal }
): Promise<T> {
  const { data } = await http.get(url, config);
  return schema.parse(data);
}
