export type Selection={topicSlug:string;difficulty:'easy'|'medium'|'hard';kind:'theory'|'coding'|'debugging';language:'english'|'hindi'|'hinglish'};
export type SampleCase={input:string;expected:string};
export type Evaluation={version:1;evidence:'static_code_review'|'none';assessedAt:string;categories:{key:string;label:string;score:number|null;max:number}[];assessedScore:number;assessedMax:number;strengths:string[];improvements:string[];complexity:{time:string;space:string;reasoning:string}|null;summary:string;ranked:false};
export type Interview={id:string;selection:Selection;status:'generating'|'active'|'extension_offer'|'followup'|'submitted'|'terminated';revision:number;deadline:string;serverNow:string;extensionUsed:boolean;reason:string|null;draft?:string;question:{title:string;prompt:string;samples?:SampleCase[]}|null;ranked:boolean;evaluation?:Evaluation|null};
const messages:Record<string,string>={EVALUATION_PENDING:'Evaluation is already running. Refresh and retry.',EVALUATION_UNAVAILABLE:'Finish the interview before requesting feedback.',AI_KEY_REQUIRED:'Connect your Gemini API key in Settings first.',ACTIVE_INTERVIEW:'An interview is already active.',AI_BUSY:'Question generation is busy. Try again shortly.',AI_RATE_LIMITED:'Gemini quota or rate limit reached.',INVALID_AI_KEY:'Gemini rejected your API key.',INTERVIEW_CONFLICT:'Interview state changed. Synchronize and retry.'};
export async function interviewRequest<T>(path:string,method='GET',body?:unknown,signal?:AbortSignal):Promise<T>{
 const timeout=AbortSignal.timeout(method==='POST'&&(path==='/interviews'||path.endsWith('/evaluate'))?55000:12000);
 const response=await fetch(new URL('/api/v1'+path,import.meta.env.VITE_API_URL||window.location.origin),{method,credentials:'include',signal:signal?AbortSignal.any([signal,timeout]):timeout,...(body!==undefined?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
 const payload=await response.json().catch(()=>null);
 if(!response.ok||!payload||!Object.hasOwn(payload,'data')){const code:unknown=payload?.error?.code;throw new Error(typeof code==='string'&&Object.hasOwn(messages,code)?messages[code]:'Could not synchronize the interview. Check your connection.');}
 return payload.data as T;
}
