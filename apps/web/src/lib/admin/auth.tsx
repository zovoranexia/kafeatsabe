'use client';

import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { hasPermission, type PermissionKey } from '@kafe/shared';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  preferredLocale: string;
  permissions: string[];
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: string[],
  ) {
    super(message);
  }
}

interface AuthValue {
  user: AdminUser | null;
  status: 'loading' | 'authed' | 'anon';
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  can: (p: PermissionKey) => boolean;
  /** Authenticated fetch against /api/v1 (same origin, proxied by Next.js). Refreshes the access token on 401. */
  api: <T = unknown>(path: string, init?: Omit<RequestInit, 'body'> & { body?: unknown }) => Promise<T>;
}

const Ctx = createContext<AuthValue | null>(null);
const BASE = '/api/v1';

async function parse(res: Response) {
  const text = await res.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function toError(res: Response, body: any) {
  const msg = Array.isArray(body?.message) ? body.message.join(', ') : (body?.message ?? res.statusText);
  return new ApiError(res.status, msg, Array.isArray(body?.message) ? body.message : undefined);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [status, setStatus] = useState<AuthValue['status']>('loading');
  const token = useRef<string | null>(null);
  const refreshing = useRef<Promise<boolean> | null>(null);

  /** Single-flight refresh: concurrent 401s share one /auth/refresh call (the refresh token rotates). */
  const refresh = useCallback((): Promise<boolean> => {
    if (!refreshing.current) {
      refreshing.current = (async () => {
        try {
          const res = await fetch(`${BASE}/auth/refresh`, { method: 'POST', credentials: 'include' });
          if (!res.ok) return false;
          const data = await res.json();
          token.current = data.accessToken;
          setUser(data.user);
          setStatus('authed');
          return true;
        } catch {
          return false;
        } finally {
          setTimeout(() => (refreshing.current = null), 0);
        }
      })();
    }
    return refreshing.current;
  }, []);

  useEffect(() => {
    refresh().then((ok) => {
      if (!ok) setStatus('anon');
    });
  }, [refresh]);

  useEffect(() => {
    if (status === 'anon' && pathname !== '/admin/login') router.replace('/admin/login');
  }, [status, pathname, router]);

  const api = useCallback<AuthValue['api']>(
    async (path, init = {}) => {
      const send = () => {
        const { body, headers, ...rest } = init;
        const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
        return fetch(`${BASE}${path}`, {
          ...rest,
          credentials: 'include',
          headers: {
            ...(body !== undefined && !isForm ? { 'content-type': 'application/json' } : {}),
            ...(token.current ? { authorization: `Bearer ${token.current}` } : {}),
            ...headers,
          },
          body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
        });
      };
      let res = await send();
      if (res.status === 401 && (await refresh())) res = await send();
      if (res.status === 401) {
        token.current = null;
        setUser(null);
        setStatus('anon');
      }
      const data = await parse(res);
      if (!res.ok) throw toError(res, data);
      return data as never;
    },
    [refresh],
  );

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await parse(res);
    if (!res.ok) throw toError(res, data);
    token.current = data.accessToken;
    setUser(data.user);
    setStatus('authed');
  }, []);

  const logout = useCallback(async () => {
    await fetch(`${BASE}/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => undefined);
    token.current = null;
    setUser(null);
    setStatus('anon');
    router.replace('/admin/login');
  }, [router]);

  const value = useMemo<AuthValue>(
    () => ({ user, status, login, logout, api, can: (p) => hasPermission(user?.permissions, p) }),
    [user, status, login, logout, api],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdmin() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAdmin must be used inside <AuthProvider>');
  return v;
}
