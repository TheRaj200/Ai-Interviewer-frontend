import {useQuery} from '@tanstack/react-query';
import {Link} from 'react-router-dom';
import {Trophy,ShieldCheck} from 'lucide-react';
import {useAuthSession} from '../auth/client';
import {api} from '../../lib/api';
import {Skeleton,ErrorState} from '../../components/ui/States';

type Status={enabled:false;reason:string;entries:never[];myStanding:null};
export function Leaderboard(){
 const {data}=useAuthSession();
 const ranking=useQuery({queryKey:['leaderboard',data?.user.id],enabled:!!data,queryFn:({signal})=>api<{data:Status}>('/leaderboard',signal)});
 return <div className="space-y-5"><header><h1 className="text-3xl font-semibold tracking-tight">Leaderboard</h1><p className="mt-2 text-sm text-muted">Fair ranking based on verified interview performance.</p></header>
 <section className="auth-preview rounded-2xl p-6 sm:p-8"><Trophy size={32} className="text-amber-200"/><h2 className="mt-4 text-2xl font-semibold">Ranked interviews</h2><p className="auth-preview-muted mt-2 text-sm">One qualifying attempt per topic. Practice freely without changing your rank.</p></section>
 {ranking.isPending?<Skeleton className="h-48"/>:ranking.isError?<ErrorState title="Unable to check leaderboard status" description="Try again." onRetry={()=>void ranking.refetch()}/>:<section className="brand-glass space-y-3 rounded-2xl p-6"><div className="flex items-center gap-2"><ShieldCheck size={22}/><h2 className="font-semibold">Rankings not available yet</h2></div><p className="text-sm text-muted">{ranking.data.data.reason}</p><p className="text-sm text-muted">Current interviews are unranked. Your practice results are still available in history.</p><Link to="/history" className="inline-flex rounded-lg border border-line px-4 py-3 text-sm">View interview history</Link></section>}
 <section className="brand-glass rounded-2xl p-6"><h2 className="font-semibold">Ranking rules</h2><ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted"><li>Only the first valid completed interview per topic earns points.</li><li>Retakes do not award additional points.</li><li>Terminated sessions never earn points or consume a qualifying attempt.</li><li>Higher total points rank first; ties are resolved by the earliest time the total was reached.</li><li>Only verified server assessment can qualify.</li></ul></section></div>;
}
