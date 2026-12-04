import { Navigate, Outlet } from 'react-router-dom';
import { useAuthSession } from './client';
import { Button } from '../../components/ui/Button';

export function RequireAuth() {
  const session = useAuthSession();
  if (session.isPending) return (
    <main aria-busy="true" aria-label="Checking session" className="mx-auto max-w-4xl space-y-5 px-6 py-12">
      <div className="skeleton h-9 w-48 rounded-md" />
      <div className="skeleton h-40 rounded-xl" />
    </main>
  );
  if (session.invalid || (session.error && session.error.status !== 401)) return (
    <main className="mx-auto max-w-lg px-6 py-16">
      <h1 className="text-xl font-semibold">Unable to verify your session</h1>
      <p role="alert" className="mt-2 text-sm text-muted">{session.invalid ? 'The authentication server returned an unexpected response. Check the API URL and deployment configuration.' : 'Check your connection and try again.'}</p>
      <Button className="mt-5" onClick={() => void session.refetch()}>Retry</Button>
    </main>
  );
  return session.data ? <Outlet /> : <Navigate to="/login" replace />;
}
