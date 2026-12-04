import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BookOpen, LayoutDashboard, LogOut, Terminal, ShieldCheck, Settings, Video, History, Trophy } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { authClient, useAuthSession } from '../../features/auth/client';
import { Button } from '../ui/Button';
import { ThemeSelect } from '../ui/ThemeSelect';
import { ConfirmDialog } from '../ui/ConfirmDialog';

import { useProfile } from '../../features/admin/access';

const links = [{ to: '/dashboard', label: 'Overview', icon: LayoutDashboard }, { to: '/practice', label: 'Practice', icon: BookOpen }, {to:'/interviews',label:'Interviews',icon:Video}, {to:'/history',label:'History',icon:History}, {to:'/leaderboard',label:'Leaderboard',icon:Trophy}, {to:'/settings',label:'Settings',icon:Settings}];

export function AppShell() {
  const { data } = useAuthSession();
  const profile = useProfile();
  const navigation = profile.data?.data.role === 'admin' ? [...links, {to:'/admin',label:'Admin',icon:ShieldCheck}] : links;
  const navigate = useNavigate();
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
  return <div className="brand-canvas min-h-dvh p-3 sm:p-5 lg:p-6">
    <a href="#workspace" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-3 focus:text-black">Skip to content</a>
    <div className="mx-auto grid max-w-[1440px] gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="brand-glass flex min-w-0 flex-col gap-5 rounded-2xl p-4 lg:sticky lg:top-6 lg:h-[calc(100dvh-48px)]">
        <div className="flex items-center gap-3 font-semibold"><span className="brand-mark flex size-10 shrink-0 items-center justify-center rounded-xl"><Terminal size={21} aria-hidden="true" /></span> AI Interviewer</div>
        <nav aria-label="Main navigation" className="flex flex-wrap gap-2 lg:flex-col">
          {navigation.map(({to,label,icon: Icon}) => <NavLink key={to} to={to} className={({isActive}) => 'nav-item flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium ' + (isActive ? 'nav-active' : 'text-muted')}><Icon size={18} aria-hidden="true" />{label}</NavLink>)}
        </nav>
        <div className="mt-auto hidden min-w-0 border-t border-line pt-4 lg:block"><p className="truncate text-sm font-medium">{data?.user?.name}</p><p className="truncate text-xs text-muted">{data?.user?.email}</p></div>
      </aside>
      <div className="min-w-0">
        <header className="brand-glass mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:px-6">
          <span className="text-sm font-medium">Workspace</span>
          <div className="flex flex-wrap items-center gap-2"><ThemeSelect /><Button pending={pending} onClick={() => setConfirm(true)}><LogOut size={16} aria-hidden="true" /> Sign out</Button></div>
        </header>
        <main id="workspace" tabIndex={-1} className="min-w-0"><Outlet /></main>
      </div>
    </div>
    <ConfirmDialog open={confirm} title="Sign out?" description="You can sign in again at any time." confirmLabel="Sign out" pending={pending} onCancel={() => setConfirm(false)} onConfirm={() => void signOut()} />
  </div>;
}
