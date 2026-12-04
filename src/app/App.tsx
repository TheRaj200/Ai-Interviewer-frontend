import { useState } from 'react';
import { Route, Routes, Link, Navigate, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Terminal } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '../features/auth/client';
import { Login } from '../features/auth/Login';
import { RequireAuth } from '../features/auth/RequireAuth';
import { Button } from '../components/ui/Button';

function Dashboard() {
  const { data } = authClient.useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);
  async function signOut() {
    setPending(true);
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error('Sign-out failed');
      queryClient.clear();
      navigate('/login', { replace: true });
    } catch {
      toast.error('Could not sign out. Please try again.');
    } finally {
      setPending(false);
    }
  }
  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div className="flex items-center gap-2 font-medium"><Terminal size={21} aria-hidden="true" /> AI Interviewer</div>
        <Button pending={pending} onClick={() => void signOut()}>Sign out</Button>
      </header>
      <h1 className="mt-10 text-2xl font-semibold tracking-tight">Your preparation</h1>
      <p className="mt-2 break-words text-sm text-muted">{data?.user.name}</p>
      <section className="mt-8 rounded-xl border border-line p-6">
        <h2 className="font-medium">Your workspace</h2>
        <p className="mt-2 text-sm text-muted">Practice and interview features are not available yet.</p>
      </section>
    </main>
  );
}

function NotFound() {
  return <main className="mx-auto max-w-xl px-6 py-20"><h1 className="text-2xl font-semibold">Page not found</h1><Link className="mt-4 inline-block underline" to="/">Return home</Link></main>;
}

export function App() {
  return <Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="/login" element={<Login />} />
    <Route element={<RequireAuth />}><Route path="/dashboard" element={<Dashboard />} /></Route>
    <Route path="*" element={<NotFound />} />
  </Routes>;
}
