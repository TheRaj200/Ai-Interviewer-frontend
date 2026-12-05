import {Link} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {BookOpen,CheckCircle2,KeyRound,Video} from 'lucide-react';
import {useAuthSession} from '../auth/client';
import {api} from '../../lib/api';
import {Skeleton} from '../../components/ui/States';
import {Button} from '../../components/ui/Button';
export function useCredentialStatus(){
 const {data}=useAuthSession();
 return useQuery({queryKey:['interview-credential-status',data?.user.id],enabled:!!data,queryFn:async({signal})=>{
   const statuses=await Promise.all(['/ai/credentials','/ai/groq/credentials'].map(path=>api<{data:{connected:boolean}}>(path,signal)));
   return {data:{connected:statuses.some(status=>status.data.connected)}};
 },retry:false});
}
export function GettingStarted(){
 const credential=useCredentialStatus();
 return <section className="brand-glass space-y-4 rounded-2xl p-5 sm:p-6"><div><h2 className="text-lg font-semibold">Get ready for your interview</h2><p className="mt-1 text-sm text-muted">Start with practice or connect your interview provider when you are ready.</p></div>
 <div className="grid gap-3 md:grid-cols-3"><article className="rounded-xl border border-line p-4"><CheckCircle2 size={22} className="accent-indigo"/><h3 className="mt-3 font-medium">1. Account ready</h3><p className="mt-2 text-xs text-muted">Signed in with Google.</p></article><article className="rounded-xl border border-line p-4"><BookOpen size={22} className="accent-indigo"/><h3 className="mt-3 font-medium">2. Explore topics</h3><p className="mt-2 text-xs text-muted">No API key needed.</p><Link to="/practice" className="mt-3 inline-block text-sm underline">Browse practice</Link></article><article className="rounded-xl border border-line p-4">{credential.isPending?<Skeleton className="size-[22px]"/>:credential.data?.data.connected?<CheckCircle2 size={22} className="accent-indigo"/>:<KeyRound size={22} className="accent-indigo"/>}<h3 className="mt-3 font-medium">3. Connect an AI provider</h3>{credential.isPending?<div role="status" aria-label="Loading provider status" aria-busy="true" className="mt-2 space-y-3"><Skeleton className="h-3 w-4/5"/><Skeleton className="h-5 w-32"/></div>:<><p className="mt-2 text-xs text-muted">{credential.isError?'Connection status unavailable.':credential.data?.data.connected?'Key saved; quota may vary.':'Optional until you start an AI interview.'}</p>{credential.isError?<Button onClick={()=>void credential.refetch()}>Retry</Button>:<Link to="/settings" className="mt-3 inline-block text-sm underline">{credential.data?.data.connected?'Manage connection':'Connect API key'}</Link>}</>}</article></div>
 <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3"><p className="text-xs text-muted">Camera stays local. Voice audio goes to your selected provider. Ranking is not yet available.</p><Link to="/interviews" className="inline-flex items-center gap-2 text-sm font-medium accent-indigo"><Video size={17}/> Interview setup</Link></div>
 </section>;
}
