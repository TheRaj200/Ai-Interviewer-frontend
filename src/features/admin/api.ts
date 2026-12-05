import { ApiError } from '../../lib/api';
export async function write(path:string, method:'POST'|'PATCH'|'PUT', body:unknown) {
  const response = await fetch(new URL('/api/v1'+path, import.meta.env.VITE_API_URL || window.location.origin), {
    method, credentials:'include', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body), signal:AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const serverMessage = typeof payload?.error?.message === 'string' && (response.status === 400 || response.status === 422) ? payload.error.message : '';
    throw new ApiError(response.status, serverMessage || (response.status===409 ? 'This record changed or already exists. Refresh and try again.' : response.status===403 ? 'Access denied.' : response.status===400 || response.status===422 ? 'Check the entered values.' : 'Request failed. Refresh before retrying.'));
  }
}
export type Topic = {slug:string;name:string;description:string;order:number;active:boolean};
export type TestCase={input:string;expected:string};
export type Content = {topicSlug:string;title:string;prompt:string;answer:string;difficulty:'easy'|'medium'|'hard';kind:'theory'|'coding'|'debugging';samples?:TestCase[];hiddenTests?:TestCase[]};
export type Question = {_id:string;revision:number;draft:Content;published:(Content & {version:number})|null;archived:boolean};
