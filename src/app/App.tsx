import { Route, Routes, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Terminal } from 'lucide-react';

const apiUrl = import.meta.env.VITE_API_URL;

async function checkHealth(): Promise<void> {
  if (!apiUrl) throw new Error('API URL is not configured');
  const response = await fetch(new URL('/health', apiUrl), { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error('API is unavailable');
}

function Home() {
  const health = useQuery({ queryKey: ['health'], queryFn: checkHealth });
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center px-6 py-12">
      <div className="mb-6 flex items-center gap-3">
        <Terminal aria-hidden="true" size={24} />
        <span className="font-medium">AI Interviewer</span>
      </div>
      <h1 className="text-3xl font-semibold tracking-tight">Development workspace</h1>
      <p className="mt-3 text-sm text-muted">Interview features are not available yet.</p>
      <section className="glass mt-8 rounded-xl border border-line p-5" aria-label="API status">
        <h2 className="font-medium">Backend connection</h2>
        <div className="mt-3 text-sm" role="status">
          {health.isPending ? <div className="skeleton h-5 w-36 rounded" aria-label="Checking connection" /> : health.isError ? 'Unable to connect to the API.' : 'API is reachable.'}
        </div>
        {health.isError && <button className="action mt-4" onClick={() => void health.refetch()} disabled={health.isFetching}>Retry</button>}
      </section>
    </main>
  );
}

function NotFound() {
  return <main className="mx-auto max-w-xl px-6 py-20"><h1 className="text-2xl font-semibold">Page not found</h1><Link className="mt-4 inline-block underline" to="/">Return home</Link></main>;
}

export function App() {
  return <Routes><Route path="/" element={<Home />} /><Route path="*" element={<NotFound />} /></Routes>;
}
