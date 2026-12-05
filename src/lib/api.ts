export class ApiError extends Error {
  constructor(readonly status: number, message: string, readonly code?:string, readonly requestId?:string) { super(message); }
}

export async function api<T>(path: string, signal?: AbortSignal): Promise<T> {
  const origin = import.meta.env.VITE_API_URL || window.location.origin;
  const response = await fetch(new URL('/api/v1' + path, origin), {
    credentials: 'include',
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15_000)]) : AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    const payload=await response.json().catch(()=>null);const code=typeof payload?.error?.code==='string'?payload.error.code:undefined;const requestId=response.headers.get('X-Request-ID')??undefined;throw new ApiError(response.status,response.status===401?'Your session has expired. Sign in again.':code==='ACCOUNT_SUSPENDED'?'Your account is suspended. Contact support.':response.status===403?'You do not have access to this resource.':response.status===404?'The requested resource is unavailable.':'Unable to load data. Please try again.',code,requestId);
  }
  return await response.json() as T;
}
