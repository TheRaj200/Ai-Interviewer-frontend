import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Search, BookOpen, Braces, Atom, Server, Network, Workflow } from 'lucide-react';
import { useTopics, useQuestions } from './queries';
import { Button } from '../../components/ui/Button';
import { Skeleton, EmptyState, ErrorState, RowsSkeleton } from '../../components/ui/States';

const visuals = {
  javascript: { icon: Braces, tone: 'amber' },
  react: { icon: Atom, tone: 'sky' },
  'node-js': { icon: Server, tone: 'green' },
  dsa: { icon: Network, tone: 'violet' },
  'system-design': { icon: Workflow, tone: 'indigo' },
} as const;

export function Practice() {
  const [search,setSearch]=useState('');
  const [params, setParams] = useSearchParams();
  const topic = params.get('topic') || '';
  const difficulty = params.get('difficulty') || '';
  const kind = params.get('kind') || '';
  const cursor = params.get('cursor') || '';
  const topics = useTopics();
  const query = new URLSearchParams({ limit: '20' });
  if (topic) query.set('topic', topic);
  if (difficulty) query.set('difficulty', difficulty);
  if (kind) query.set('kind', kind);
  if (cursor) query.set('cursor', cursor);
  const questions = useQuestions(query.toString());
  const visible=(questions.data?.data??[]).filter(q=>q.title.toLowerCase().includes(search.trim().toLowerCase()));
  function change(key: string, value: string) {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value); else next.delete(key);
      if (key !== 'cursor') next.delete('cursor');
      return next;
    });
  }
  return <div className="space-y-6">
    <header><h1 className="text-3xl font-semibold tracking-tight">Practice</h1><p className="mt-2 text-sm text-muted">Choose a topic and work through technical questions.</p></header>
    {topics.isPending ? <div role="status" aria-label="Loading topics" className="grid grid-cols-2 gap-3 xl:grid-cols-3">{[1,2,3,4].map(i => <div key={i} className="workspace-panel flex items-center gap-3 rounded-lg p-3"><Skeleton className="size-11 shrink-0"/><div className="flex-1 space-y-2"><Skeleton className="h-4 w-2/3"/><Skeleton className="h-3 w-4/5"/></div></div>)}</div>
      : topics.isError ? <ErrorState title="Couldn't load topics" description="Check your connection and try again." onRetry={() => void topics.refetch()} />
      : !topics.data?.data.length ? <EmptyState title="No topics yet" description="Published topics will appear here." />
      : <div className="workspace-panel flex flex-wrap gap-2 rounded-xl p-3">
        {topics.data.data.map(t => {
          const visual = visuals[t.slug as keyof typeof visuals] ?? { icon: BookOpen, tone: 'indigo' };
          const Icon = visual.icon;
          return <button key={t.slug} type="button" aria-pressed={topic === t.slug} onClick={() => change('topic', topic === t.slug ? '' : t.slug)} className={'flex min-w-0 items-center gap-3 rounded-lg border border-line px-3 py-2 text-left ' + (topic === t.slug ? 'topic-selected' : '')}>
            <span className={'topic-icon tone-' + visual.tone}><Icon size={20} aria-hidden="true" /></span><div><h2 className="break-words font-semibold capitalize">{t.name}</h2><p className="max-w-48 truncate text-xs text-muted">{t.description || 'Practice questions'}</p></div>
          </button>;
        })}
      </div>}
    <section className="workspace-panel rounded-xl p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-lg font-semibold">Question bank</h2><p className="mt-1 text-xs text-muted">Published practice questions</p></div>
        <div className="flex flex-wrap gap-2">
          <select aria-label="Topic" className="field w-auto! max-w-full" value={topic} onChange={e => change('topic', e.target.value)}><option value="">All topics</option>{topics.data?.data.map(t => <option key={t.slug} value={t.slug}>{t.name}</option>)}</select>
          <select aria-label="Difficulty" className="field w-auto!" value={difficulty} onChange={e => change('difficulty', e.target.value)}><option value="">All difficulties</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select>
          <select aria-label="Question type" className="field w-auto!" value={kind} onChange={e => change('kind', e.target.value)}><option value="">All types</option><option value="theory">Theory</option><option value="coding">Coding</option><option value="debugging">Debugging</option></select>
        </div>
      </div>
      <div className="mt-5"><label className="sr-only" htmlFor="practice-search">Search current page</label><div className="relative"><Search size={17} className="absolute left-3 top-3.5 text-muted"/><input id="practice-search" className="field pl-10!" value={search} maxLength={160} onChange={e=>setSearch(e.target.value)} placeholder="Search questions on this page"/></div><p className="mt-2 text-xs text-muted">Search applies to the loaded page. Use topic and difficulty filters to narrow the full catalogue.</p></div>
      <div className="mt-5">
        {questions.isPending ? <RowsSkeleton count={3} label="Loading questions"/>
          : questions.isError ? <ErrorState title="Couldn't load questions" description="Check your connection and try again." onRetry={() => void questions.refetch()} />
          : !questions.data?.data.length ? <EmptyState title="No questions found" description="Try another topic or difficulty, or check back when questions are published." />
          : !visible.length?<EmptyState title="No matches on this page" description="Clear search or try another page."/>:<ul className="divide-y divide-line rounded-lg border border-line">{visible.map(q => <li key={q.id}><Link to={'/practice/' + encodeURIComponent(q.id)} state={{back:'/practice?'+params.toString()}} className="nav-item flex flex-wrap items-center justify-between gap-3 rounded-lg px-3 py-4"><div className="min-w-0"><p className="break-words font-medium">{q.title}</p><p className="mt-1 text-xs capitalize text-muted">{q.kind}</p></div><div className="flex items-center gap-4"><span className={'difficulty difficulty-' + q.difficulty}>{q.difficulty}</span><ChevronRight size={18} className="text-muted"/></div></Link></li>)}</ul>}
      </div>
      <div className="mt-4 flex justify-end gap-2">{cursor && <Button onClick={() => change('cursor', '')}>First page</Button>}{questions.data?.nextCursor && <Button onClick={() => change('cursor', questions.data?.nextCursor ?? '')}>Next page</Button>}</div>
    </section>
  </div>;
}
