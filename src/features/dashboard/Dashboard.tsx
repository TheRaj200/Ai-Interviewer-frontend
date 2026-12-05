import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Video } from 'lucide-react';
import { Skeleton, ErrorState, MetricSkeletons, RecommendationSkeleton } from '../../components/ui/States';
import {GettingStarted,useCredentialStatus} from '../user/GettingStarted';
import {useAuthSession} from '../auth/client';
import { useAnalytics } from './analytics';
export function Dashboard() {
 const stats=useAnalytics();const {data}=useAuthSession();const credential=useCredentialStatus();
 return <div className="space-y-6">
 <header><h1 className="text-3xl font-semibold tracking-tight">{data?.user.name?'Welcome, '+data.user.name.split(' ')[0]:'Your preparation'}</h1><p className="mt-2 text-sm text-muted">Build your technical skills, one topic at a time.</p></header>
 <section className="auth-preview rounded-2xl p-6 sm:p-8"><div className="flex flex-wrap items-center justify-between gap-5"><div><Video size={26} className="text-violet-200"/><h2 className="mt-4 text-2xl font-semibold">Ready for your next interview?</h2><p className="auth-preview-muted mt-2 text-sm">Practice with AI-generated questions and review your progress.</p></div><div className="flex flex-wrap gap-2">{credential.isPending?<div role="status" aria-label="Loading interview readiness"><Skeleton className="h-11 w-40 opacity-70"/></div>:<Link to={credential.isError?"/settings":credential.data?.data.connected===false?"/settings":"/interviews"} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-indigo-900">{credential.isError?'Check connection':credential.data?.data.connected===false?'Connect Gemini':'Start interview'} <ArrowUpRight size={17}/></Link>}<Link to="/practice" className="auth-preview-panel inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm"><BookOpen size={17}/> Practice</Link></div></div></section>
 <GettingStarted/>
 {stats.isPending?<><MetricSkeletons labels={['Submitted','Assessed','Static review average','Daily streak (UTC)']}/><RecommendationSkeleton/></>:stats.isError?<ErrorState title="Unable to load analytics" description="Try again." onRetry={()=>void stats.refetch()}/>:<><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[{label:'Submitted',value:stats.data.completed},{label:'Assessed',value:stats.data.assessed},{label:'Static review average',value:stats.data.average===null?'—':stats.data.average+'%'},{label:'Daily streak (UTC)',value:stats.data.streak+' days'}].map(m=><section key={m.label} className="brand-glass rounded-2xl p-5"><p className="text-sm text-muted">{m.label}</p><p className="mt-3 text-3xl font-semibold tabular-nums">{m.value}</p></section>)}</div><section className="brand-glass rounded-2xl p-5"><h2 className="font-semibold">Recommended next step</h2><p className="mt-2 text-sm text-muted">{stats.data.recommendation?stats.data.recommendation.topicSlug+': '+stats.data.recommendation.reason:'Explore practice questions or start an interview.'}</p><div className="mt-4 flex flex-wrap gap-3"><Link className="text-sm underline" to="/performance">View performance</Link><Link className="text-sm underline" to="/history">View history</Link></div></section></>}

 </div>;
}
