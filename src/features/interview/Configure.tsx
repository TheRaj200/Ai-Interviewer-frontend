import { ProviderPicker, credentialPath, providerName, type Provider } from './ProviderPicker';
import { useRef,useState } from 'react';
import type { FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link,useNavigate } from 'react-router-dom';
import { Mic,Code2,Terminal,ArrowRight } from 'lucide-react';
import { useAuthSession } from '../auth/client';
import { useTopics } from '../practice/queries';
import { api } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Fields';
import { ErrorState,Skeleton,EmptyState } from '../../components/ui/States';
import {Preflight,type Readiness} from './Preflight';
import { GenerationFailed, interviewRequest } from './api';
import type { Interview,Selection } from './api';

export function Configure(){
 const [provider,setProvider]=useState<Provider>('gemini');
 return <Setup key={provider} provider={provider} onProvider={setProvider}/>;
}
function Setup({provider,onProvider}:{provider:Provider;onProvider:(p:Provider)=>void}) {
 const name=providerName(provider);
 const navigate=useNavigate();const {data}=useAuthSession();const topics=useTopics();
 const active=useQuery({queryKey:['active-interview',data?.user.id],queryFn:({signal})=>interviewRequest<Interview|null>('/interviews/active','GET',undefined,signal),enabled:!!data,staleTime:0,retry:false});
 const credential=useQuery({queryKey:[provider==='groq'?'groq-credentials':'ai-credentials',data?.user.id],queryFn:({signal})=>api<{data:{connected:boolean}}>(credentialPath(provider),signal),enabled:!!data,retry:false});
 const [form,setForm]=useState<Selection>({topicSlug:'',difficulty:'easy',kind:'coding',language:'english'});
 const [readiness,setReadiness]=useState<Readiness>({devices:false,gemini:false,speaker:false});const [ack,setAck]=useState(false);const ready=readiness.devices&&readiness.gemini&&readiness.speaker&&ack;
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');const request=useRef<{fingerprint:string;id:string}|null>(null);
 function change(patch:Partial<Selection>){setForm(f=>({...f,...patch}));request.current=null;}
 async function start(e:FormEvent){e.preventDefault();if(busy||!form.topicSlug||!ready)return;setBusy(true);setError('');
 const fingerprint=JSON.stringify(form);if(request.current?.fingerprint!==fingerprint)request.current={fingerprint,id:crypto.randomUUID()};
 try{const result=await interviewRequest<Interview>('/interviews','POST',{...form,...(provider==='groq'?{provider}:{}),requestId:request.current.id,supportsIntroduction:true});if(result.status==='terminated'){request.current=null;throw new Error('Question generation ended. Start a new interview.');}navigate('/interview/'+result.id);}
 catch(e){if(e instanceof GenerationFailed)request.current=null;setError(e instanceof Error?e.message:'Unable to start');setBusy(false);void active.refetch();return;}
 setBusy(false);}
 return <div className="space-y-6"><header><h1 className="text-3xl font-semibold tracking-tight">Interview setup</h1><p className="mt-2 text-sm text-muted">Configure a technical interview powered by {name}.</p></header>
 <section className="auth-preview rounded-2xl p-6 sm:p-8"><Terminal className="text-violet-200" size={28}/><h2 className="mt-4 text-2xl font-semibold">Technical interview</h2><p className="auth-preview-muted mt-2 text-sm">AI-generated questions. Server-controlled timing. No manual pause.</p></section>
 <ProviderPicker value={provider} onChange={onProvider} disabled={busy}/>
 {active.isPending||credential.isPending||topics.isPending?<Skeleton className="h-64"/>:active.isError||credential.isError||topics.isError?<ErrorState title="Unable to load setup" description="Check your connection." onRetry={()=>{void active.refetch();void credential.refetch();void topics.refetch();}}/>:active.data?<section className="brand-glass rounded-2xl p-6"><h2 className="font-semibold">Interview already active</h2><p className="mt-2 text-sm text-muted">Reconnect to your current interview if it is still available.</p><Link className="primary-action mt-4 inline-flex rounded-lg px-4 py-3 text-sm font-medium" to={'/interview/'+active.data.id}>Open interview</Link></section>:!credential.data?.data.connected?<EmptyState title={'Connect '+name+' first'} description="Your own API key powers interview generation." action={<Link to={provider==='groq'?'/settings?provider=groq':'/settings'} className="accent-indigo underline">Open settings</Link>}/>:!topics.data?.data.length?<EmptyState title="No topics available" description="Ask an administrator to create an active topic."/>:<form onSubmit={start} className="brand-glass space-y-5 rounded-2xl p-5 sm:p-8">
 <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2"><Select label="Topic" required value={form.topicSlug} onChange={e=>change({topicSlug:e.target.value})}><option value="">Choose topic</option>{topics.data.data.map(t=><option key={t.slug} value={t.slug}>{t.name}</option>)}</Select>
 <Select label="Difficulty" value={form.difficulty} onChange={e=>change({difficulty:e.target.value as Selection['difficulty']})}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></Select>
 <Select label="Question type" value={form.kind} onChange={e=>change({kind:e.target.value as Selection['kind']})}><option value="coding">Coding</option><option value="debugging">Debugging</option><option value="theory">Theory (voice preview)</option></Select>
 <Select label="Language" value={form.language} onChange={e=>change({language:e.target.value as Selection['language']})}><option value="english">English</option><option value="hindi">Hindi</option><option value="hinglish">Hinglish</option></Select></fieldset>
 <div className="flex flex-wrap gap-4 text-sm text-muted"><span className="flex items-center gap-2"><Code2 size={17}/> {form.kind!=='theory'&&form.difficulty==='hard'?20:10} minutes</span><span className="flex items-center gap-2"><Mic size={17}/> {form.kind==='theory'?(provider==='groq'?'Turn-based voice':'Gemini Live voice'):'AI silent during coding'}</span></div>
 <Preflight provider={provider} value={readiness} onChange={patch=>setReadiness(old=>({...old,...patch}))} disabled={busy}/>
 <section className="space-y-3 rounded-xl border border-line p-4"><h2 className="font-semibold">Interview rules</h2><ul className="list-disc space-y-1 pl-5 text-sm text-muted"><li>One active interview; no manual pause. The server controls the timer.</li><li>Coding rounds allow one ten-minute extension. Saved code is automatically submitted when time expires.</li><li>Connection interruptions may terminate your session. Code is locked after submission.</li><li>Camera preview stays local. Voice audio is sent to {name}; this application does not retain raw audio or video.</li></ul><label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={ack} disabled={busy} onChange={e=>setAck(e.target.checked)} className="mt-1"/><span>I understand the rules and agree to start a timed interview.</span></label></section>
 <p className="text-sm text-muted">This is an unranked interview preview. Sample code execution and limited static code feedback are available. Voice scoring and trusted ranking are not enabled.</p>
 {error&&<p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
 <Button type="submit" variant="primary" pending={busy} disabled={!form.topicSlug||!ready||busy}>{busy?'Generating question…':'Start interview'}<ArrowRight size={17}/></Button>
 </form>}</div>;
}
