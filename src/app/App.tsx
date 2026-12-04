import { lazy, Suspense } from 'react';
import { Route, Routes, Link, Navigate } from 'react-router-dom';
import { Login } from '../features/auth/Login';
import { RequireAuth } from '../features/auth/RequireAuth';
import { AppShell } from '../components/layout/AppShell';
import { Skeleton } from '../components/ui/States';
import { RequireAdmin } from '../features/admin/access';
const Leaderboard = lazy(() => import('../features/leaderboard/Leaderboard').then(m => ({default:m.Leaderboard})));
const History = lazy(() => import('../features/dashboard/History').then(m => ({default:m.History})));
const Configure = lazy(() => import('../features/interview/Configure').then(m => ({default:m.Configure})));
const Room = lazy(() => import('../features/interview/Room').then(m => ({default:m.Room})));
const Settings = lazy(() => import('../features/settings/Settings').then(m => ({ default: m.Settings })));
const Admin = lazy(() => import('../features/admin/Admin').then(m => ({ default: m.Admin })));
const Dashboard = lazy(() => import('../features/dashboard/Dashboard').then(m => ({ default: m.Dashboard })));
const Practice = lazy(() => import('../features/practice/Practice').then(m => ({ default: m.Practice })));
const Question = lazy(() => import('../features/practice/Question').then(m => ({ default: m.Question })));

function NotFound() {
  return <main className="mx-auto max-w-xl px-6 py-20"><h1 className="text-2xl font-semibold">Page not found</h1><Link className="mt-4 inline-block underline" to="/">Return home</Link></main>;
}

export function App() {
  return <Suspense fallback={<div role="status" aria-label="Loading page" className="mx-auto max-w-5xl space-y-4 p-6"><Skeleton className="h-10 w-48" /><Skeleton className="h-64" /></div>}><Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="/login" element={<Login />} />
    <Route element={<RequireAuth />}><Route element={<AppShell />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/history" element={<History />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/interviews" element={<Configure />} />
      <Route path="/practice" element={<Practice />} />
      <Route path="/practice/:id" element={<Question />} />
      <Route element={<RequireAdmin />}><Route path="/admin" element={<Admin />} /></Route>
    </Route><Route path="/interview/:id" element={<Room />} /></Route>
    <Route path="*" element={<NotFound />} />
  </Routes></Suspense>;
}
