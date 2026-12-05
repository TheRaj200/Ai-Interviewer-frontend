import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Button} from '../../components/ui/Button';
import {RowsSkeleton,ErrorState,EmptyState} from '../../components/ui/States';
import {useHistory} from './analytics';
export function History(){
 const [cursor,setCursor]=useState('');const history=useHistory(cursor);
 return <div className="space-y-5"><header><h1 className="text-3xl font-semibold">Interview history</h1><p className="mt-2 text-sm text-muted">Your submitted and terminated sessions. All sessions are unranked.</p></header>
 <section className="brand-glass rounded-2xl p-5">{history.isPending?<RowsSkeleton label="Loading interview history"/>:history.isError?<ErrorState title="Unable to load history" description="Try again." onRetry={()=>void history.refetch()}/>:!history.data.data.length?<EmptyState title="No interviews yet" description="Start an interview to see your history." action={<Link className="underline" to="/interviews">Start interview</Link>}/>:<div className="divide-y divide-line">{history.data.data.map(row=><article key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0"><h2 className="break-words font-medium">{row.title??row.selection.topicSlug}</h2><p className="mt-1 text-xs capitalize text-muted">{row.selection.topicSlug} · {row.selection.kind} · {row.selection.difficulty} · {new Date(row.finishedAt??row.createdAt).toLocaleDateString()}</p><p className="mt-1 text-xs text-muted">{row.status==='terminated'?'Terminated':row.score?'Static review: '+row.score.value+'/'+row.score.max:'Submitted · Not assessed'}</p></div>{row.status==='submitted'&&<Link className="rounded-lg border border-line px-3 py-2 text-sm" to={'/interview/'+row.id}>View feedback</Link>}</article>)}</div>}
 <div className="mt-4 flex gap-2">{cursor&&<Button onClick={()=>setCursor('')}>First page</Button>}{history.data?.nextCursor&&<Button onClick={()=>setCursor(history.data?.nextCursor??'')}>Next page</Button>}</div></section></div>;
}
