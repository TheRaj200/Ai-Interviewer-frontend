import { useState } from 'react';
import { Terminal } from 'lucide-react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { authClient } from './client';
import { Button } from '../../components/ui/Button';

export function Login() {
  const session = authClient.useSession();
  const [params] = useSearchParams();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  async function signIn() {
    if (pending) return;
    setPending(true);
    setError('');
    try {
      const result = await authClient.signIn.social({
        provider: 'google',
        callbackURL: new URL('/dashboard', window.location.origin).href,
        errorCallbackURL: new URL('/login?error=oauth', window.location.origin).href,
      });
      if (result.error) setError('Google sign-in could not start. Please try again.');
    } catch {
      setError('Unable to connect. Check your internet connection and try again.');
    } finally {
      setPending(false);
    }
  }
  if (session.data) return <Navigate to="/dashboard" replace />;
  return (
    <main className="flex min-h-dvh items-center justify-center px-5 py-12">
      <section className="glass w-full max-w-sm rounded-xl border border-line p-7 sm:p-9">
        <div className="mb-9 flex items-center gap-2 text-sm font-semibold">
          <Terminal size={21} aria-hidden="true" /> AI Interviewer
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-2 text-sm text-muted">Continue with your Google account.</p>
        <Button variant="primary" className="mt-7 w-full" pending={pending} disabled={session.isPending} onClick={() => void signIn()}>
          Continue with Google
        </Button>
        {(error || params.has('error')) && <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">{error || 'Sign-in was not completed. Please try again.'}</p>}
      </section>
    </main>
  );
}
