import type { Content } from './api';
const errors:Record<string,string>={ADMIN_AI_NOT_CONFIGURED:'Admin AI is not configured on the server.',AI_RATE_LIMITED:'AI rate limit reached. Try again shortly.',INVALID_AI_OUTPUT:'AI returned an invalid response. Try again.',INVALID_AI_KEY:'Admin Gemini credentials were rejected.',AI_UNAVAILABLE:'Gemini is unavailable. Try again.',INVALID_TOPIC:'Choose an active topic.'};
export async function refineDraft(draft:Content):Promise<Content>{
 const response=await fetch(new URL('/api/v1/admin/ai/refine',import.meta.env.VITE_API_URL||window.location.origin),{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify(draft),signal:AbortSignal.timeout(35000)});
 const body=await response.json().catch(()=>null);
 if(!response.ok){const code:unknown=body?.error?.code;throw new Error(typeof code==='string'&&Object.hasOwn(errors,code)?errors[code]:'Could not refine this draft.');}
 return body.data as Content;
}
