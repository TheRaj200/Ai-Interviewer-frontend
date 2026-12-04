import {Link} from 'react-router-dom';
import {Layers,FileText,Sparkles,ShieldCheck,Users,Video,Terminal} from 'lucide-react';
import {useQuery} from '@tanstack/react-query';
import {api} from '../../lib/api';
import {useAuthSession} from '../auth/client';
type Metrics={users:number;topics:number;published:number;active:number;submitted:number;terminated:number;errors:number;asOf:string};
import {Skeleton,ErrorState} from '../../components/ui/States';
const modules=[{to:'/admin/users',title:'Users',description:'View registered accounts and roles.',icon:Users},{to:'/admin/interviews',title:'Interviews',description:'Monitor session states and metadata.',icon:Video},{to:'/admin/logs',title:'System logs',description:'Investigate stored errors by request ID.',icon:Terminal},{to:'/admin/topics',title:'Topics',description:'Manage topic availability and ordering.',icon:Layers},{to:'/admin/questions',title:'Question bank',description:'Draft, refine and publish practice questions.',icon:FileText},{to:'/admin/settings',title:'AI settings',description:'Manage your encrypted admin Gemini credential.',icon:Sparkles}];
export function AdminOverview(){
 const {data}=useAuthSession();const userId=data?.user.id;
 const topics=useQuery({queryKey:['admin-dashboard',userId],enabled:!!userId,queryFn:({signal})=>api<{data:Metrics}>('/admin/dashboard',signal),retry:false});
 return <div className="space-y-6"><header className="auth-preview rounded-2xl p-6 sm:p-8"><ShieldCheck size={28} className="text-teal-200"/><h1 className="mt-4 text-3xl font-semibold">Admin overview</h1><p className="auth-preview-muted mt-2 text-sm">Manage the platform separately from your personal preparation workspace.</p></header>
 {topics.isPending?<Skeleton className="h-28"/>:topics.isError?<ErrorState title="Unable to load platform metrics" description="Try again." onRetry={()=>void topics.refetch()}/>:<div className="grid gap-3 sm:grid-cols-2">{[{label:'Registered users',value:topics.data.data.users},{label:'Active topics',value:topics.data.data.topics},{label:'Published questions',value:topics.data.data.published},{label:'Active sessions (deadline pending)',value:topics.data.data.active},{label:'Submitted interviews',value:topics.data.data.submitted},{label:'Terminated interviews',value:topics.data.data.terminated},{label:'Stored errors (24h)',value:topics.data.data.errors}].map(m=><section key={m.label} className="brand-glass rounded-2xl p-5"><p className="text-sm text-muted">{m.label}</p><p className="mt-2 text-3xl font-semibold">{m.value}</p></section>)}</div>}
 <section><h2 className="mb-3 text-lg font-semibold">Management modules</h2><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{modules.map(({to,title,description,icon:Icon})=><Link key={to} to={to} className="brand-glass rounded-2xl p-5"><Icon size={24} className="accent-indigo"/><h3 className="mt-3 font-semibold">{title}</h3><p className="mt-2 text-sm text-muted">{description}</p></Link>)}</div></section>
 <p className="text-xs text-muted">Metrics are database snapshots, not real-time connection counts. Audit logs and scoring management remain pending.</p></div>;
}
