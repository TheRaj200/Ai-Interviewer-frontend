import { useState } from 'react';
import { Terminal, Mic, Code2, ArrowUpRight, ChartNoAxesCombined } from 'lucide-react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { authClient, useAuthSession } from './client';
import { Button } from '../../components/ui/Button';
import {RestoringSession,SessionUnavailable,sessionUnavailable} from './SessionStatus';
import { ThemeSelect } from '../../components/ui/ThemeSelect';

export function Login() {
  const session = useAuthSession();
  const [params] = useSearchParams();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  async function signIn() {
    if (pending || session.isPending || sessionUnavailable(session) || session.data) return;
    setPending(true);
    setError('');
    try {
      const result = await authClient.signIn.social({
        provider: 'google',
        callbackURL: new URL('/home', window.location.origin).href,
        errorCallbackURL: new URL('/login?error=oauth', window.location.origin).href,
      });
      if (result.error) setError('Google sign-in could not start. Please try again.');
    } catch {
      setError('Unable to connect. Check your internet connection and try again.');
    } finally {
      setPending(false);
    }
  }
  if (session.isPending) return <RestoringSession/>;
  if (sessionUnavailable(session)) return <SessionUnavailable session={session}/>;
  if (session.data) return <Navigate to="/home" replace />;
  return (
    <main className="brand-canvas min-h-dvh px-5 py-6 sm:px-10 lg:px-14">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 font-semibold tracking-tight">
          <span className="brand-mark flex size-10 items-center justify-center rounded-xl"><Terminal size={22} aria-hidden="true" /></span>
          AI Interviewer
        </div>
        <ThemeSelect />
      </header>
      <div className="mx-auto grid min-h-[calc(100dvh-120px)] max-w-6xl items-center gap-8 py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <section className="auth-preview relative overflow-hidden rounded-3xl p-7 sm:p-10">
          <h2 className="max-w-md text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">Prepare for your next interview.</h2>
          <p className="auth-preview-muted mt-4 max-w-sm text-sm leading-relaxed sm:text-base">Practice technical questions, explain your code and learn from your feedback.</p>
          <div className="mt-9 space-y-3">
            <div className="auth-preview-panel flex items-center gap-4 rounded-xl p-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-violet-400/20 text-violet-200"><Mic size={22} aria-hidden="true" /></span>
              <div><h3 className="text-sm font-medium">AI interview</h3><p className="auth-preview-muted mt-1 text-xs">Voice-based technical conversations</p></div>
            </div>
            <div className="auth-preview-panel flex items-center gap-4 rounded-xl p-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-sky-400/20 text-sky-200"><Code2 size={22} aria-hidden="true" /></span>
              <div><h3 className="text-sm font-medium">Coding practice</h3><p className="auth-preview-muted mt-1 text-xs">Solve problems and explain your approach</p></div>
            </div>
            <div className="auth-preview-panel flex items-center gap-4 rounded-xl p-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-indigo-400/20 text-indigo-200"><ChartNoAxesCombined size={22} aria-hidden="true" /></span>
              <div><h3 className="text-sm font-medium">Performance feedback</h3><p className="auth-preview-muted mt-1 text-xs">Understand what to improve next</p></div>
            </div>
          </div>
          <p className="auth-preview-muted mt-5 text-xs">Product preview · interview features are in development.</p>
        </section>
        <section className="brand-glass mx-auto w-full max-w-md overflow-hidden rounded-2xl">
          <div className="brand-accent-bar" />
          <div className="p-7 sm:p-10">
            <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">Continue with your Google account to access your workspace.</p>
            <Button variant="primary" className="mt-8 w-full" pending={pending} onClick={() => void signIn()}>
              Continue with Google <ArrowUpRight size={16} aria-hidden="true" />
            </Button>
            {(error || params.has('error')) && <p role="alert" className="mt-4 text-sm text-red-700 dark:text-red-300">{error || 'Sign-in was not completed. Please try again.'}</p>}
          </div>
        </section>
      </div>
    </main>
  );
}
