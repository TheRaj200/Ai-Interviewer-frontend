import { useState } from 'react';
import { Route, Routes, Link, Navigate, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Terminal } from 'lucide-react';
import { toast } from 'sonner';
import { authClient } from '../features/auth/client';
import { Login } from '../features/auth/Login';
import { RequireAuth } from '../features/auth/RequireAuth';
import { Button } from '../components/ui/Button';
import { ThemeSelect } from '../components/ui/ThemeSelect';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/States';

function Dashboard() {
  const { data } = authClient.useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);
  const [confirm, setConfirm] = useState(false);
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
        <div className="flex flex-wrap items-center gap-3"><ThemeSelect /><Button pending={pending} onClick={() => setConfirm(true)}>Sign out</Button></div>
      </header>
      <h1 className="mt-10 text-2xl font-semibold tracking-tight">Your preparation</h1>
      <p className="mt-2 break-words text-sm text-muted">{data?.user.name}</p>
      <div className="mt-8"><EmptyState title="Your workspace" description="Practice and interview features are not available yet." /></div>
      <ConfirmDialog open={confirm} title="Sign out?" description="You can sign in again at any time." confirmLabel="Sign out" pending={pending} onCancel={() => setConfirm(false)} onConfirm={() => void signOut()} />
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
