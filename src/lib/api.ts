export class ApiError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

export async function api<T>(path: string, signal?: AbortSignal): Promise<T> {
  const origin = import.meta.env.VITE_API_URL || window.location.origin;
  const response = await fetch(new URL('/api/v1' + path, origin), {
    credentials: 'include',
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15_000)]) : AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new ApiError(response.status, response.status === 401 ? 'Your session has expired. Sign in again.' : 'Unable to load data. Please try again.');
  }
  return await response.json() as T;
}
