import { GraphQLClient, RequestMiddleware } from 'graphql-request';
import type { AppError } from '@/types/error';
import { useAuthStore } from '@/store/useAuthStore';
import { refresh as refreshTokens } from '@/api/auth.api';

const endpoint = import.meta.env.VITE_GRAPHQL_URL ?? '/api/graphql';

const authMiddleware: RequestMiddleware = async (req) => {
  const token = useAuthStore.getState().tokens?.accessToken;
  if (token) {
    const headers = (req.headers ?? {}) as Record<string, string>;
    headers['Authorization'] = `Bearer ${token}`;
    req.headers = headers as any;
  }
  return req;
};

export const gqlClient = new GraphQLClient(endpoint, {
  requestMiddleware: authMiddleware,
});

let refreshing = false;
let waiters: Array<(ok: boolean) => void> = [];
const subscribe = (cb: (ok: boolean) => void) => {
  waiters.push(cb);
};
const publish = (ok: boolean) => {
  waiters.forEach((cb) => cb(ok));
  waiters = [];
};

export async function handleGql<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e: any) {
    const status = e?.response?.status ?? 0;
    if (status === 401) {
      if (!refreshing) {
        refreshing = true;
        try {
          const tokens = await refreshTokens();
          useAuthStore.getState().setTokens(tokens);
          publish(true);
        } catch {
          useAuthStore.getState().clearSession();
          publish(false);
        } finally {
          refreshing = false;
        }
      }
      return new Promise<T>((resolve, reject) => {
        subscribe(async (ok) => {
          if (!ok) return reject(e);
          try {
            resolve(await fn());
          } catch (err) {
            reject(err);
          }
        });
      });
    }
    const appErr: AppError = {
      status: status || 0,
      message: e instanceof Error ? e.message : 'GraphQL request failed',
      details: import.meta.env.DEV ? e : undefined,
    };
    throw appErr;
  }
}
