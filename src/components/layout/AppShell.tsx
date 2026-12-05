import { useState, Suspense } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AppErrorBoundary } from '../ui/AppErrorBoundary';
import { Loader } from '../ui/Loader';
import { LogOut } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { authClient, useAuthSession } from '../../features/auth/client';
import { Button } from '../ui/Button';
import { ThemeSelect } from '../ui/ThemeSelect';
import { ConfirmDialog } from '../ui/ConfirmDialog';

import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

type NavigationItem={to:string;label:string;icon:LucideIcon;end?:boolean};
export function WorkspaceShell({navigation,brand,heading,mark:Mark,switchTo,switchLabel}:{navigation:NavigationItem[];brand:string;heading:string;mark:LucideIcon;switchTo?:string;switchLabel?:string}) {
  const { data } = useAuthSession();
  const navigate = useNavigate();
  const location=useLocation();
  const current=navigation.filter(n=>location.pathname===n.to||location.pathname.startsWith(n.to+'/')).sort((a,b)=>b.to.length-a.to.length)[0];
  const cache = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  async function signOut() {
    if (pending) return;
    setPending(true);
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error();
      await cache.cancelQueries();
      cache.clear();
      navigate('/login', { replace: true });
    } catch { toast.error('Could not sign out. Please try again.'); }
    finally { setPending(false); setConfirm(false); }
  }
  return <div className="workspace-frame min-h-dvh">
    <a href="#workspace" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-3 focus:text-black">Skip to content</a>
    <div className="mx-auto grid min-h-dvh lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="workspace-sidebar flex min-w-0 flex-col gap-5 p-4 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
        <div className="flex items-center gap-3 font-semibold"><span className="brand-mark flex size-10 shrink-0 items-center justify-center rounded-xl"><Mark size={21} aria-hidden="true" /></span> {brand}</div>
        <nav aria-label={heading+" navigation"} className="flex flex-wrap gap-2 lg:flex-col">
          {navigation.map(({to,label,icon: Icon,end}) => <NavLink key={to} to={to} end={end??false} className={({isActive}) => 'nav-item flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium ' + (isActive ? 'nav-active' : 'text-muted')}><Icon size={18} aria-hidden="true" />{label}</NavLink>)}
        </nav>
        {switchTo&&<Link to={switchTo} className="rounded-lg border border-line px-3 py-3 text-sm font-medium">{switchLabel}</Link>}
        <div className="mt-auto hidden min-w-0 border-t border-line pt-4 lg:block"><p className="truncate text-sm font-medium">{data?.user?.name}</p><p className="truncate text-xs text-muted">{data?.user?.email}</p></div>
      </aside>
      <div className="flex min-w-0 flex-col lg:min-h-dvh">
        <header className="workspace-header sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm"><span className="text-muted">{heading}</span>{current&&<><span className="text-muted">/</span><span className="font-semibold">{current.label}</span></>}</div>
          <div className="flex flex-wrap items-center gap-2"><ThemeSelect /><Button pending={pending} onClick={() => setConfirm(true)}><LogOut size={16} aria-hidden="true" /> Sign out</Button></div>
        </header>
        <main id="workspace" tabIndex={-1} className="mx-auto flex w-full min-w-0 max-w-[1440px] flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8"><AppErrorBoundary key={location.pathname} fullPage={false}><Suspense fallback={<Loader fill label="Opening page…"/>}><Outlet /></Suspense></AppErrorBoundary></main>
      </div>
    </div>
    <ConfirmDialog open={confirm} title="Sign out?" description="You can sign in again at any time." confirmLabel="Sign out" pending={pending} onCancel={() => setConfirm(false)} onConfirm={() => void signOut()} />
  </div>;
}
