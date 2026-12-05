import { ProviderPicker, credentialPath, providerName, type Provider } from '../interview/ProviderPicker';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Sparkles, ShieldCheck, Eye, EyeOff, ExternalLink, CheckCircle2 } from 'lucide-react';
import { useAuthSession } from '../auth/client';
import { api } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Fields';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ErrorState, Skeleton } from '../../components/ui/States';

type Status = { connected: boolean; updatedAt: string | null };
const diagnosticCodes=new Set(['AI_GENERATION_DENIED','INVALID_AI_KEY','AI_MODEL_UNAVAILABLE','AI_PERMISSION_DENIED','AI_VALIDATION_FAILED','AI_UNAVAILABLE','AI_RATE_LIMITED']);
function providerMessages(name: string): Record<string,string> {
  return {
    REAUTH_REQUIRED: 'Sign out and sign in again before changing your API key.',
    INVALID_AI_KEY: name+' rejected this key or it cannot access the configured model.',
    AI_RATE_LIMITED: name+' rate limit reached. Try again later.',
    RATE_LIMITED: 'Too many attempts. Try again shortly.',
    AI_UNAVAILABLE: name+' could not be reached. Try again later.',
    AI_KEY_REQUIRED: 'Connect a '+name+' API key first.',
    CREDENTIAL_CONFLICT: 'Your credential changed in another request. Refresh and try again.',
  };
}
async function credentialRequest(method: 'PUT'|'DELETE'|'POST', key?: string, admin = false, provider:Provider='gemini') {
  const url = new URL((admin?'/api/v1/admin/ai/credentials':'/api/v1'+credentialPath(provider))+(method==='POST'?'/validate':''), import.meta.env.VITE_API_URL || window.location.origin);
  const response = await fetch(url, {
    method, credentials:'include', signal:AbortSignal.timeout(20000),
    ...(method==='PUT'?{headers:{'Content-Type':'application/json'},body:JSON.stringify({apiKey:key})}:{}),
  });
  if (!response.ok) {
    const payload = await response.json().catch(()=>null);
    const code:unknown = payload?.error?.code;
    if(typeof code==='string'&&diagnosticCodes.has(code)&&typeof payload?.error?.message==='string'){
      const requestId=typeof payload.error.requestId==='string'?payload.error.requestId:'';
      throw new Error(payload.error.message+(requestId?' Request ID: '+requestId:''));
    }
    const messages = providerMessages(providerName(provider));
    throw new Error(typeof code==='string' && Object.hasOwn(messages,code)?messages[code]:response.status===401?'Your session expired. Sign in again.':response.status===400?'Check your API key format.':'Request failed. Refresh before retrying.');
  }
}

export function Settings({admin=false}:{admin?:boolean} = {}) {
  const [provider,setProvider]=useState<Provider>(()=>new URLSearchParams(window.location.search).get('provider')==='groq'?'groq':'gemini');
  return <ProviderSettings key={admin?'admin':provider} admin={admin} provider={admin?'gemini':provider} onProvider={setProvider}/>;
}
function ProviderSettings({admin,provider,onProvider}:{admin:boolean;provider:Provider;onProvider:(p:Provider)=>void}) {
  const name=providerName(provider);
  const { data } = useAuthSession();
  const cache = useQueryClient();
  const queryKey = [admin?'admin-ai-credentials':provider==='groq'?'groq-credentials':'ai-credentials', data?.user?.id];
  const status = useQuery({queryKey, enabled:!!data, queryFn:({signal})=>api<{data:Status}>(admin?'/admin/ai/credentials':credentialPath(provider),signal),retry:false});
  const [key,setKey]=useState('');
  const [show,setShow]=useState(false);
  const [editing,setEditing]=useState(false);
  const [action,setAction]=useState<'save'|'test'|'remove'|null>(null);
  const [confirm,setConfirm]=useState(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  function reset(){setKey('');setShow(false);setEditing(false);}
  async function execute(next:'save'|'test'|'remove'){
    if(action)return;
    setAction(next);setError('');setNotice('');
    try {
      if(next==='save') {
        await credentialRequest('PUT',key.trim(),admin,provider);
        reset();
      } else if(next==='test') await credentialRequest('POST',undefined,admin,provider);
      else {await credentialRequest('DELETE',undefined,admin,provider);reset();}
      await cache.invalidateQueries({queryKey});
      if(!admin)await cache.invalidateQueries({queryKey:['interview-credential-status',data?.user.id]});
      setNotice(next==='save'?'API key connected.':next==='test'?name+' model access verified.':'API key removed.');
    } catch(e) {
      setError(e instanceof Error && e.name==='Error'?e.message:'Unable to complete the request. Refresh and try again.');
      if(next==='save'){setKey('');setShow(false);}
    } finally {setAction(null);setConfirm(false);}
  }
  function save(e:FormEvent){e.preventDefault();if(/^[A-Za-z0-9_.-]{20,256}$/.test(key.trim()))void execute('save');else setError('Enter a valid API key format.');}
  const connected=status.data?.data.connected===true;
  return <div className="space-y-6">
    <header><h1 className="text-3xl font-semibold tracking-tight">{admin?'Admin AI settings':'Settings'}</h1><p className="mt-2 text-sm text-muted">Manage your AI connection.</p></header>
    {!admin&&<section className="brand-glass rounded-2xl p-5 sm:p-8"><h2 className="text-xl font-semibold">Google account</h2><p className="mt-3 break-words font-medium">{data?.user.name}</p><p className="mt-1 break-all text-sm text-muted">{data?.user.email}</p><p className="mt-3 text-xs text-muted">Your identity is managed through Google sign-in.</p></section>}
    {!admin&&<ProviderPicker value={provider} onChange={onProvider} disabled={!!action}/>}
    <section className="brand-glass overflow-hidden rounded-2xl">
      <div className="brand-accent-bar"/>
      <div className="space-y-6 p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <span className="topic-icon tone-violet"><Sparkles size={23} aria-hidden="true"/></span>
          <div className="min-w-0 flex-1"><h2 className="text-xl font-semibold">{admin?'Admin Gemini API':name+' API'}</h2><p className="mt-1 text-sm text-muted">{admin?'Separate key for admin question refinement':'Bring your own API key'}</p></div>
          {!status.isPending&&!status.isError&&<span className={connected?'difficulty difficulty-easy':'text-sm text-muted'}>{connected?'Connected':'Not connected'}</span>}
        </div>
        {status.isPending?<div role="status" aria-label="Loading connection" className="space-y-4"><div className="rounded-xl border border-line p-4 space-y-3"><Skeleton className="h-4 w-28"/><Skeleton className="h-5 w-48"/><Skeleton className="h-3 w-36"/></div><div className="flex gap-2"><Skeleton className="h-11 w-36"/><Skeleton className="h-11 w-24"/></div></div>:status.isError?<ErrorState title="Could not load connection" description="Try again before changing your key." onRetry={()=>void status.refetch()}/>:<>
          {connected&&!editing?<div className="space-y-4">
            <div className="rounded-xl border border-line p-4"><p className="text-sm font-medium">Stored API key</p><p className="mt-2 font-mono tracking-widest" aria-label="Key hidden">••••••••••••••••</p>{status.data?.data.updatedAt&&<p className="mt-2 text-xs text-muted">Last updated {new Date(status.data.data.updatedAt).toLocaleString()}</p>}</div>
            <div className="flex flex-wrap gap-2"><Button variant="primary" pending={action==='test'} disabled={!!action} onClick={()=>void execute('test')}>Test connection</Button><Button disabled={!!action} onClick={()=>{setEditing(true);setNotice('');setError('');}}>Replace key</Button><Button variant="danger" disabled={!!action} onClick={()=>setConfirm(true)}>Remove</Button></div>
          </div>:<form onSubmit={save} className="space-y-4">
            <div className="flex items-end gap-2"><div className="min-w-0 flex-1"><Input label={connected?'New API key':'API key'} type={show?'text':'password'} value={key} onChange={e=>setKey(e.target.value)} required minLength={20} maxLength={256} autoComplete="off" spellCheck={false} disabled={!!action} placeholder={'Enter your '+name+' API key'}/></div><Button aria-label={show?'Hide API key':'Show API key'} aria-pressed={show} disabled={!!action} onClick={()=>setShow(v=>!v)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</Button></div>
            <div className="flex flex-wrap items-center gap-2"><Button variant="primary" type="submit" pending={action==='save'} disabled={!!action||!key.trim()}>{connected?'Validate and replace':'Validate and connect'}</Button>{connected&&<Button disabled={!!action} onClick={reset}>Cancel</Button>}</div>
          </form>}
          <div className="flex items-start gap-2 rounded-xl border border-line p-4 text-sm text-muted"><ShieldCheck size={20} className="shrink-0 accent-indigo" aria-hidden="true"/><p>Your key is encrypted on the server and is never displayed again. Usage counts against your own {name} account. {provider==='groq'?'Saving or testing this key makes a short Groq generation request. ':''} Changing or removing a key requires a recent sign-in.</p></div>
          {admin&&<p className="text-xs text-muted">This encrypted key takes priority over the optional server ENV admin key. Removing it restores ENV fallback if configured.</p>}
          <a className="inline-flex items-center gap-2 text-sm font-medium accent-indigo underline underline-offset-4" href={provider==='groq'?'https://console.groq.com/keys':'https://aistudio.google.com/apikey'} target="_blank" rel="noopener noreferrer">Get a {name} API key <ExternalLink size={15} aria-hidden="true"/></a>
        </>}
        {error&&<p role="alert" className="rounded-lg border border-red-500/30 p-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
        {notice&&<p role="status" className="flex items-center gap-2 text-sm difficulty-easy"><CheckCircle2 size={18} aria-hidden="true"/>{notice}</p>}
      </div>
    </section>
    <ConfirmDialog open={confirm} title={'Remove '+name+' API key?'} description="AI features will require a new key. This removes the stored credential but does not revoke it in your provider account." confirmLabel="Remove key" destructive pending={action==='remove'} onCancel={()=>setConfirm(false)} onConfirm={()=>void execute('remove')}/>
  </div>;
}
