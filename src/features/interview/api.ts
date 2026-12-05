export type Selection={provider?:'gemini'|'groq';topicSlug:string;difficulty:'easy'|'medium'|'hard';kind:'theory'|'coding'|'debugging';language:'english'|'hindi'|'hinglish'};
export type SampleCase={input:string;expected:string};
export type TranscriptTurn={speaker:'candidate'|'interviewer';text:string};
export type VoiceReview={technical:number|null;communication:number|null;english:number|null;explanation:number|null;improvements:string[];summary:string;source:'client_transcript_unverified';assessedAt:string};
export type Evaluation={version:1;evidence:'static_code_review'|'none';assessedAt:string;categories:{key:string;label:string;score:number|null;max:number}[];assessedScore:number;assessedMax:number;strengths:string[];improvements:string[];complexity:{time:string;space:string;reasoning:string}|null;summary:string;hiddenTestSummary?:{passed:number;total:number;failed:number;status:'completed'|'unavailable';expectedValues:'ai_generated_unverified'};voiceReview?:VoiceReview;ranked:false};
export type Interview={id:string;selection:Selection;status:'generating'|'introduction'|'active'|'extension_offer'|'followup'|'submitted'|'terminated';revision:number;deadline:string;serverNow:string;extensionUsed:boolean;reason:string|null;draft?:string;question:{title:string;prompt:string;samples?:SampleCase[]}|null;ranked:boolean;evaluation?:Evaluation|null};
const messages:Record<string,string>={TRANSCRIPT_INSUFFICIENT:'Not enough candidate transcript is available for feedback.',LIVE_NOT_CONFIGURED:'Gemini Live is not configured on the server.',LIVE_NOT_ALLOWED:'Voice is available only in theory or code explanation rounds.',LIVE_DEADLINE:'Not enough interview time remains to connect voice.',LIVE_UNAVAILABLE:'Gemini Live connection could not be established.',ACCOUNT_SUSPENDED:'Your account is suspended. Contact support.',EVALUATION_PENDING:'Evaluation is already running. Refresh and retry.',EVALUATION_UNAVAILABLE:'Finish the interview before requesting feedback.',AI_KEY_REQUIRED:'Connect your AI API key in Settings first.',ACTIVE_INTERVIEW:'An interview is already active.',AI_BUSY:'Question generation is busy. Try again shortly.',AI_RATE_LIMITED:'AI quota or rate limit reached.',INVALID_AI_KEY:'AI provider rejected your API key.',INTERVIEW_CONFLICT:'Interview state changed. Synchronize and retry.',REQUEST_CONFLICT:'Previous interview request expired. Click Start interview again.',INTERVIEW_EXPIRED:'Interview setup timed out on the server. Please try again.',INVALID_TOPIC:'Choose an active topic.'};
export class GenerationFailed extends Error {}
const generationCodes = new Set(['AI_GENERATION_DENIED','INVALID_AI_KEY','AI_RATE_LIMITED','AI_UNAVAILABLE','AI_MODEL_UNAVAILABLE','AI_VALIDATION_FAILED','INVALID_AI_OUTPUT','REQUEST_CONFLICT','INTERVIEW_EXPIRED']);
export async function interviewRequest<T>(path:string,method='GET',body?:unknown,signal?:AbortSignal):Promise<T>{
 const credentialCheck=['/ai/credentials/validate','/ai/groq/credentials/validate'].includes(path.split('?')[0]??'');
 const timeout=AbortSignal.timeout(method==='POST'&&(path==='/interviews'||path.endsWith('/evaluate')||path.endsWith('/voice-review')||path.endsWith('/groq-turn'))?55000:path.endsWith('/live-token')?30000:credentialCheck?20000:12000);
 const response=await fetch(new URL('/api/v1'+path,import.meta.env.VITE_API_URL||window.location.origin),{method,credentials:'include',signal:signal?AbortSignal.any([signal,timeout]):timeout,...(body instanceof FormData?{body}:body!==undefined?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
 const payload=await response.json().catch(()=>null);
 if(!response.ok||!payload||!Object.hasOwn(payload,'data')){const code:unknown=payload?.error?.code;if((path.endsWith('/groq-turn')||path.endsWith('/evaluate')||path.endsWith('/voice-review'))&&typeof payload?.error?.message==='string') throw new Error(payload.error.message);
 if(path==='/interviews' && method==='POST'){
   if(typeof payload?.error?.message==='string'){
     const reference=typeof payload.error.requestId==='string'?' Request ID: '+payload.error.requestId:'';
     if(typeof code==='string'&&generationCodes.has(code))throw new GenerationFailed(payload.error.message+reference);
     throw new Error(payload.error.message+reference);
   }
   throw new GenerationFailed('Server could not finish generating the interview (HTTP '+response.status+'). Please try again.');
 }if(credentialCheck&&typeof payload?.error?.message==='string'){const id=typeof payload.error.requestId==='string'?' Request ID: '+payload.error.requestId:'';throw new Error(payload.error.message+id);}throw new Error(typeof code==='string'&&Object.hasOwn(messages,code)?messages[code]:'Could not synchronize the interview. Check your connection.');}
 return payload.data as T;
}
