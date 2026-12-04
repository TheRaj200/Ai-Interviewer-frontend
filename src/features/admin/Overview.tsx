import {Link} from 'react-router-dom';
import {Layers,FileText,Sparkles,ShieldCheck} from 'lucide-react';
import {useQuery} from '@tanstack/react-query';
import {api} from '../../lib/api';
import {useAuthSession} from '../auth/client';
import type {Topic} from './api';
import {Skeleton,ErrorState} from '../../components/ui/States';
const modules=[{to:'/admin/topics',title:'Topics',description:'Manage topic availability and ordering.',icon:Layers},{to:'/admin/questions',title:'Question bank',description:'Draft, refine and publish practice questions.',icon:FileText},{to:'/admin/settings',title:'AI settings',description:'Manage your encrypted admin Gemini credential.',icon:Sparkles}];
export function AdminOverview(){
 const {data}=useAuthSession();const userId=data?.user.id;
 const topics=useQuery({queryKey:['admin-topics',userId],enabled:!!userId,queryFn:({signal})=>api<{data:Topic[]}>('/admin/topics',signal)});
 return <div className="space-y-6"><header className="auth-preview rounded-2xl p-6 sm:p-8"><ShieldCheck size={28} className="text-teal-200"/><h1 className="mt-4 text-3xl font-semibold">Admin overview</h1><p className="auth-preview-muted mt-2 text-sm">Manage the platform separately from your personal preparation workspace.</p></header>
 {topics.isPending?<Skeleton className="h-28"/>:topics.isError?<ErrorState title="Unable to load topic metrics" description="Try again." onRetry={()=>void topics.refetch()}/>:<div className="grid gap-3 sm:grid-cols-2">{[{label:'Catalogue topics',value:topics.data.data.length},{label:'Active topics',value:topics.data.data.filter(t=>t.active).length}].map(m=><section key={m.label} className="brand-glass rounded-2xl p-5"><p className="text-sm text-muted">{m.label}</p><p className="mt-2 text-3xl font-semibold">{m.value}</p></section>)}</div>}
 <section><h2 className="mb-3 text-lg font-semibold">Management modules</h2><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{modules.map(({to,title,description,icon:Icon})=><Link key={to} to={to} className="brand-glass rounded-2xl p-5"><Icon size={24} className="accent-indigo"/><h3 className="mt-3 font-semibold">{title}</h3><p className="mt-2 text-sm text-muted">{description}</p></Link>)}</div></section>
 <p className="text-xs text-muted">Platform-wide user metrics, audit logs and scoring management are not enabled yet.</p></div>;
}
