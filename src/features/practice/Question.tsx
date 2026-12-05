import { lazy, Suspense, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useQuestion, isQuestionId } from './queries';
import { Button } from '../../components/ui/Button';
import { Loader } from '../../components/ui/Loader';
import { PromptView } from '../../components/ui/PromptView';
import { Skeleton, ErrorState } from '../../components/ui/States';

const Workspace=lazy(()=>import('./Workspace'));
function QuestionContent({ id }: { id: string }) {
  const question = useQuestion(id);
  const [revealed, setRevealed] = useState(false);
  if (question.isPending) return <div role="status" aria-label="Loading question" className="space-y-4"><div className="workspace-panel space-y-5 rounded-xl p-6"><div className="flex gap-2"><Skeleton className="h-5 w-16"/><Skeleton className="h-5 w-20"/></div><Skeleton className="h-8 w-2/3"/><div className="space-y-3 border-t border-line pt-5"><Skeleton className="h-4 w-20"/><Skeleton className="h-4 w-full"/><Skeleton className="h-4 w-5/6"/><Skeleton className="h-4 w-3/5"/></div><Skeleton className="h-11 w-36"/></div></div>;
  if (question.isError || !question.data) return <ErrorState title="Question unavailable" description="It may have been archived, or your connection may be interrupted." onRetry={() => void question.refetch()} />;
  const q = question.data.data;
  return <article className="workspace-panel rounded-xl p-5 sm:p-8">
    <div className="flex flex-wrap items-center gap-3"><span className={'difficulty difficulty-' + q.difficulty}>{q.difficulty}</span><span className="text-sm capitalize text-muted">{q.kind}</span></div>
    <h1 className="mt-5 break-words text-2xl font-semibold tracking-tight">{q.title}</h1>
    <section className="mt-6 border-t border-line pt-6"><h2 className="mb-3 text-sm font-semibold text-muted">Question</h2><PromptView text={q.prompt}/></section>
    {q.kind!=='theory'&&<Suspense fallback={<Loader label="Preparing practice editor…"/>}><Workspace key={q.id+":"+q.version} samples={q.samples??[]}/></Suspense>}
    {q.kind==='theory'&&!!q.samples?.length&&<section className="mt-6 space-y-3"><h2 className="font-semibold">Sample test cases</h2>{q.samples.map((s,i)=><div key={i} className="rounded-lg border border-line p-3 text-sm"><p className="font-medium">Case {i+1}</p><pre className="mt-2 whitespace-pre-wrap break-all">Input: {s.input}</pre><pre className="whitespace-pre-wrap break-all">Expected: {s.expected}</pre></div>)}</section>}
    <div className="mt-8 border-t border-line pt-6">
      <Button variant="primary" aria-expanded={revealed} onClick={() => setRevealed(v => !v)}>{revealed ? 'Hide answer' : 'Reveal answer'}</Button>
      {revealed && <div className="mt-5 whitespace-pre-wrap break-words rounded-xl border border-line p-4 leading-relaxed">{q.answer}</div>}
    </div>
  </article>;
}

export function Question() {
  const { id = '' } = useParams();
  const location=useLocation();const back=typeof location.state?.back==='string'&&location.state.back.startsWith('/practice?')?location.state.back:'/practice';
  return <div className="space-y-5"><Link to={back} className="inline-flex items-center gap-2 text-sm font-medium accent-indigo"><ArrowLeft size={17} aria-hidden="true" /> Back to practice</Link>
    {!isQuestionId(id) ? <ErrorState kind="not-found" title="Question not found" description="This question link is invalid. Return to the practice list." /> : <QuestionContent key={id} id={id} />}
  </div>;
}
