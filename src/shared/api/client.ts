import type { AuthContext, ApiError } from './types';
let session: AuthContext | null = null;
export function setSession(value: AuthContext | null) { session = value; }
export class HttpError extends Error { constructor(public status: number, public code: string, message: string, public details?: Record<string, unknown>) { super(message); } }
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  if (options.method && !['GET', 'HEAD'].includes(options.method.toUpperCase()) && session) headers.set('X-CSRF-Token', session.csrfToken);
  const response = await fetch(`/api${path}`, { ...options, headers, credentials: 'same-origin' });
  if (!response.ok) { const body = await response.json().catch(() => ({ code: 'HTTP_ERROR', message: response.statusText })) as ApiError; throw new HttpError(response.status, body.code, body.message, body.details); }
  return response.status === 204 ? undefined as T : response.json() as Promise<T>;
}
