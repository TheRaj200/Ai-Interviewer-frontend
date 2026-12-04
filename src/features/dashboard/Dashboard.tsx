import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import { useTopics } from '../practice/queries';
import { Skeleton, ErrorState } from '../../components/ui/States';

export function Dashboard() {
  const topics = useTopics();
  return <div className="space-y-6">
    <header><h1 className="text-3xl font-semibold tracking-tight">Your preparation</h1><p className="mt-2 text-sm text-muted">Build your technical skills, one topic at a time.</p></header>
    <section className="auth-preview rounded-2xl p-6 sm:p-8"><div className="flex flex-wrap items-center justify-between gap-5">
      <div><BookOpen size={26} aria-hidden="true" className="text-violet-200" /><h2 className="mt-4 text-2xl font-semibold">Start practicing</h2><p className="auth-preview-muted mt-2 text-sm">Explore published technical questions by topic and difficulty.</p></div>
      <Link to="/practice" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-indigo-900">Open practice <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </div></section>
    <section className="brand-glass rounded-2xl p-5 sm:p-6"><h2 className="font-semibold">Available topics</h2>
      {topics.isPending ? <Skeleton className="mt-4 h-9 w-20" /> : topics.isError ? <ErrorState title="Couldn't load topics" description="Try again." onRetry={() => void topics.refetch()} /> : <p className="mt-4 text-3xl font-semibold tabular-nums">{topics.data?.data.length ?? 0}</p>}
      <p className="mt-2 text-sm text-muted">Interview results and performance tracking will be available once interviews are enabled.</p>
    </section>
  </div>;
}
