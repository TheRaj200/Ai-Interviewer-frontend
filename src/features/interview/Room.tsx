import { useCallback,useEffect,useRef,useState,lazy,Suspense } from 'react';
import { Link,useParams } from 'react-router-dom';
import { Timer,MicOff,Sparkles,LogOut } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Loader } from '../../components/ui/Loader';
import { PromptView } from '../../components/ui/PromptView';
import { ErrorState } from '../../components/ui/States';
import { Feedback } from './Feedback';
import { CodingIntroduction } from './CodingIntroduction';
import { Camera } from './Camera';
import { interviewRequest } from './api';
import type { Interview,TranscriptTurn } from './api';
const GroqVoice=lazy(()=>import('./GroqVoice'));
const Voice=lazy(()=>import('./Voice').then(m=>({default:m.Voice})));
const Runner=lazy(()=>import('./Runner').then(m=>({default:m.Runner})));
const Editor=lazy(()=>import('./Editor'));
const isLive=(row:Interview)=>['active','introduction','generating','extension_offer','followup'].includes(row.status);
function Workspace({id}:{id:string}){
 const path='/interviews/'+id;
 const [transcription,setTranscription]=useState(false);const [turns,setTurns]=useState<TranscriptTurn[]>([]);const [voiceStarted,setVoiceStarted]=useState(false);
 const appendTranscript=useCallback((turn:TranscriptTurn)=>{setTurns(old=>{const text=turn.text.slice(0,2000);if(!text.trim())return old;const last=old.at(-1);const next=last?.speaker===turn.speaker&&last.text.length+text.length<=2000?[...old.slice(0,-1),{speaker:turn.speaker,text:last.text+text}]:[...old,{speaker:turn.speaker,text}];while(next.length>60||next.reduce((n,t)=>n+t.text.length,0)>16000)next.shift();return next;});},[]);
 const [row,setRow]=useState<Interview|null>(null);const latest=useRef<Interview|null>(null);
 const [code,setCode]=useState('');const local=useRef('');const saved=useRef('');const initialized=useRef(false);
 const [busy,setBusy]=useState(false);const locked=useRef(false);const [error,setError]=useState('');const [confirm,setConfirm]=useState(false);const [submitConfirm,setSubmitConfirm]=useState(false);const [remaining,setRemaining]=useState(0);const clock=useRef({server:0,local:0});const lastHeartbeat=useRef(0);const alive=useRef(false);
 const apply=useCallback((next:Interview)=>{if(!alive.current)return;latest.current=next;setRow(next);clock.current={server:Date.parse(next.serverNow),local:performance.now()};setRemaining(Math.max(0,Math.ceil((Date.parse(next.deadline)-clock.current.server)/1000)));
 if(!initialized.current&&next.status!=='generating'){initialized.current=true;local.current=next.draft??'';saved.current=local.current;setCode(local.current);}
 },[]);
 const sync=useCallback(async()=>{const next=await interviewRequest<Interview>(path);apply(next);return next;},[path,apply]);
 const operation=useCallback(async(action:'begin'|'tick'|'submit'|'extend'|'decline'|'terminate'|'finish')=>{
 if(locked.current){if(action!=='tick')setError('Synchronizing your interview. Retry the action after synchronization.');return;}locked.current=true;if(action!=='tick')setBusy(true);
 try{
 let current=latest.current??await sync();
 if(!isLive(current))return;
 if(action==='terminate'){apply(await interviewRequest<Interview>(path+'/terminate','POST'));return;}
 if(action==='tick'&&current.status==='generating'){await sync();return;}
 if(action==='tick'&&(clock.current.server+performance.now()-clock.current.local>=Date.parse(current.deadline))){current=await sync();}
 if(!isLive(current))return;
 if((action==='tick'||action==='submit')&&current.status==='active'&&current.selection.kind!=='theory'&&local.current!==saved.current){
 const snapshot=local.current;current=await interviewRequest<Interview>(path+'/draft','PUT',{expectedRevision:current.revision,code:snapshot});saved.current=snapshot;apply(current);}
 if(action==='begin'){apply(await interviewRequest<Interview>(path+'/begin-coding','POST',{expectedRevision:current.revision}));}
 else if(action==='finish'){apply(await interviewRequest<Interview>(path+'/finish','POST',{expectedRevision:current.revision}));}
 else if(action==='submit'){if(local.current!==saved.current)throw new Error('Code changed during save. Submit again.');apply(await interviewRequest<Interview>(path+'/submit','POST',{expectedRevision:current.revision}));}
 else if(action==='extend'||action==='decline'){apply(await interviewRequest<Interview>(path+'/extension','POST',{expectedRevision:current.revision,accept:action==='extend'}));}
 else if(action==='tick'&&performance.now()-lastHeartbeat.current>=5000){apply(await interviewRequest<Interview>(path+'/heartbeat','POST'));lastHeartbeat.current=performance.now();}
 setError('');
 }catch(e){if(alive.current)setError(e instanceof Error?e.message:'Connection interrupted');try{await sync();}catch{}}
 finally{locked.current=false;if(alive.current){setBusy(false);if(action==='terminate')setConfirm(false);}}
 },[path,apply,sync]);
 useEffect(()=>{alive.current=true;void operation('tick');const interval=window.setInterval(()=>void operation('tick'),2000);return()=>{alive.current=false;window.clearInterval(interval);};},[operation]);
 useEffect(()=>{const tick=()=>{if(latest.current)setRemaining(Math.max(0,Math.ceil((Date.parse(latest.current.deadline)-clock.current.server-performance.now()+clock.current.local)/1000)));};tick();const interval=window.setInterval(tick,250);return()=>window.clearInterval(interval);},[]);
 useEffect(()=>{if(!row||!isLive(row))return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[row]);
 if(!row)return <main className="brand-canvas min-h-dvh p-6">{error?<ErrorState title="Could not load interview" description={error} onRetry={()=>void operation('tick')}/>:<Loader label="Synchronizing interview…"/>}<Link to="/interviews" className="mt-4 inline-block accent-indigo">Back to setup</Link></main>;
 if(!isLive(row))return row.status==='submitted'?<Feedback id={id} initial={row.evaluation??null} transcript={turns} clearTranscript={()=>setTurns([])}/>:<main className="brand-canvas flex min-h-dvh items-center justify-center p-5"><section className="brand-glass w-full max-w-lg space-y-4 rounded-2xl p-8"><h1 className="text-2xl font-semibold">Interview ended</h1><p className="text-sm text-muted">{row.reason==='provider_quota'?'Groq quota or rate limit reached. This interview has ended.':'This interview cannot be resumed.'} No leaderboard points were awarded.</p><Link to="/interviews" className="primary-action inline-flex rounded-lg px-4 py-3 text-sm">Back to interviews</Link></section></main>;
 const time=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');
 if(row.status==='introduction' && row.question) return <CodingIntroduction
   interviewId={id} provider={row.selection.provider}
   question={row.question} language={row.selection.language} remaining={time} busy={busy} error={error}
   onBegin={()=>void operation('begin')} onExit={()=>setConfirm(true)}
   dialog={<ConfirmDialog open={confirm} title="End interview?" description="This closes the interview before coding begins." confirmLabel="End interview" destructive pending={busy} onCancel={()=>setConfirm(false)} onConfirm={()=>void operation('terminate')}/>}
 />;
 const offer=row.status==='extension_offer';
 const followup=row.status==='followup';
 const voiceRound=followup||row.selection.kind==='theory';
 const phase=row.status==='generating'?'Preparing question':offer?'Extension decision':followup?'Code explanation':row.selection.kind==='theory'?'Theory discussion':'Coding round';
 const editable=row.status==='active'&&remaining>0&&!busy&&!error&&row.selection.kind!=='theory';
 return <main className="brand-canvas min-h-dvh p-3 sm:p-6"><div className="mx-auto max-w-[1600px] space-y-4">
 <header className="brand-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"><div><h1 className="font-semibold">Interview room</h1><p className="text-xs capitalize text-muted">{row.selection.topicSlug} · {row.selection.difficulty} · {phase} · Unranked</p></div><div className="flex flex-wrap items-center gap-3"><span className={'flex items-center gap-2 font-mono text-xl tabular-nums '+(remaining<=60?'text-red-600 dark:text-red-300':'')}><Timer size={20} className="accent-indigo"/>{time}</span><Button variant="danger" disabled={busy||offer} onClick={()=>setConfirm(true)}><LogOut size={16}/> End interview</Button></div></header>
 {error&&<p role="alert" className="brand-glass rounded-xl p-3 text-sm text-red-700 dark:text-red-300">{error} · Reconnecting; timer continues.</p>}
 <div className="grid gap-4 xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)]"><aside className="space-y-4"><section className="auth-preview rounded-2xl p-5"><div className="flex items-center gap-3"><span className="brand-mark grid size-12 place-items-center rounded-xl"><Sparkles size={25}/></span><div><h2 className="font-semibold">AI Interviewer</h2><p className="auth-preview-muted text-xs">{row.selection.provider==='groq'&&voiceRound?'Turn-based voice':followup?'Code explanation · Live voice':row.selection.kind==='theory'?'Live voice preview':'Coding round · AI silent'}</p></div></div>{voiceRound&&row.selection.provider==='groq'?<Suspense fallback={<Loader compact label="Preparing voice…"/>}><GroqVoice id={id} language={row.selection.language} enabled={(row.status==='active'||followup)&&remaining>0&&!error} onTranscript={appendTranscript}/></Suspense>:voiceRound?<Suspense fallback={<Loader compact label="Preparing voice…"/>}><div className="mt-3 space-y-2"><label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={transcription} disabled={voiceStarted} onChange={e=>{setTranscription(e.target.checked);if(!e.target.checked)setTurns([]);}}/><span>Allow temporary conversation transcription for optional AI feedback. Derived feedback may be saved; raw transcript is not stored on the server.</span></label><p className="auth-preview-muted text-xs">Choose before connecting. Optional review is unverified and never ranked.</p></div><Voice id={id} followup={followup} transcription={transcription} onConnect={()=>setVoiceStarted(true)} onTranscript={appendTranscript} enabled={(row.status==='active'||followup)&&remaining>0&&!error}/></Suspense>:<p className="auth-preview-muted mt-4 flex items-center gap-2 text-sm"><MicOff size={16}/> AI silent during coding</p>}</section><Camera/><section className="brand-glass rounded-2xl p-5"><h2 className="font-semibold">{row.question?.title??'Generating question…'}</h2><div className="mt-3">{row.question?.prompt?<PromptView text={row.question.prompt} compact/>:<p className="text-sm text-muted">Preparing your question.</p>}</div></section></aside>
 <section className="brand-glass min-w-0 rounded-2xl p-4 sm:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">{followup?'Submitted code (read only)':row.selection.kind==='theory'?'Interview discussion':'Code workspace'}</h2>{row.selection.kind!=='theory'&&<span className="text-xs text-muted">{local.current===saved.current?'Saved':'Unsaved changes'}</span>}</div>
 {row.selection.kind==='theory'?<p className="text-sm text-muted">Answer aloud using the voice connection. Optional transcript-based feedback is separate from trusted scoring.</p>:<><Suspense fallback={<Loader label="Preparing editor…"/>}><Editor value={followup?row.draft??'':code} editable={editable} onChange={v=>{local.current=v;setCode(v);}}/></Suspense>{!followup&&<Suspense fallback={<Loader compact label="Preparing test runner…"/>}><Runner code={code} enabled={editable} samples={row.question?.samples??[]}/></Suspense>}<div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted">Local execution is ungraded. Static code feedback is available after completion.</p>{!followup&&<Button variant="primary" pending={busy} disabled={!editable} onClick={()=>setSubmitConfirm(true)}>Submit code</Button>}</div></>}
 {voiceRound&&<div className="mt-5 space-y-3 rounded-xl border border-line p-4"><h3 className="font-medium">{followup?'Explain your solution':'Complete your discussion'}</h3><p className="text-sm text-muted">{followup?'Connect voice and discuss your approach, code lines, edge cases, and time and space complexity. Your submitted code is locked.':'Answer the interviewer aloud before finishing.'}</p><Button variant="primary" pending={busy} disabled={remaining<=0||!!error} onClick={()=>void operation('finish')}>Finish interview</Button></div>}
 </section></div>
 <ConfirmDialog open={submitConfirm&&editable&&!offer} title="Submit final code?" description="Your current code will be saved and locked. The next round is a voice discussion of your solution." confirmLabel="Submit code" pending={busy} onCancel={()=>setSubmitConfirm(false)} onConfirm={()=>{setSubmitConfirm(false);void operation('submit');}}/>
 <ConfirmDialog open={offer} title="Need 10 more minutes?" description={'You can extend once. Time to decide: '+remaining+' seconds. No response submits the saved code.'} confirmLabel="Yes, extend" pending={busy} onCancel={()=>void operation('decline')} onConfirm={()=>void operation('extend')}/>
 <ConfirmDialog open={confirm&&!offer} title="End interview?" description="This terminates the session permanently. No points will be awarded." confirmLabel="End interview" destructive pending={busy} onCancel={()=>setConfirm(false)} onConfirm={()=>void operation('terminate')}/>
 </div></main>;
}
export function Room(){const {id=''}=useParams();return /^[a-f0-9]{24}$/i.test(id)?<Workspace key={id} id={id}/>:<ErrorState title="Invalid interview" description="Return to interview setup."/>;}
