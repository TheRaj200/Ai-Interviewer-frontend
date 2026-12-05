import { lazy, Suspense } from 'react';
import { Route, Routes, Navigate, useSearchParams } from 'react-router-dom';
import { Login } from '../features/auth/Login';
import { RequireAuth } from '../features/auth/RequireAuth';
import { UserLayout } from '../layouts/UserLayout';
import { Loader } from '../components/ui/Loader';
import { ErrorState } from '../components/ui/States';
import { RequireAdmin, RoleHome } from '../features/admin/access';
const Landing=lazy(()=>import('../features/public/Landing').then(m=>({default:m.Landing})));
const Help=lazy(()=>import('../features/user/Help').then(m=>({default:m.Help})));
const Leaderboard = lazy(() => import('../features/leaderboard/Leaderboard').then(m => ({default:m.Leaderboard})));
const Performance=lazy(()=>import('../features/dashboard/Performance').then(m=>({default:m.Performance})));
const History = lazy(() => import('../features/dashboard/History').then(m => ({default:m.History})));
const Configure = lazy(() => import('../features/interview/Configure').then(m => ({default:m.Configure})));
const Room = lazy(() => import('../features/interview/Room').then(m => ({default:m.Room})));
const Settings = lazy(() => import('../features/settings/Settings').then(m => ({ default: m.Settings })));
const AdminLayout = lazy(() => import('../layouts/AdminLayout').then(m=>({default:m.AdminLayout})));
const Monitoring = lazy(() => import('../features/admin/Monitoring').then(m=>({default:m.Monitoring})));
const AnalyticsPage = lazy(()=>import('../features/admin/Insights').then(m=>({default:m.AnalyticsPage})));
const ScoringPage = lazy(()=>import('../features/admin/Insights').then(m=>({default:m.ScoringPage})));
const LeaderboardAuditPage = lazy(()=>import('../features/admin/Insights').then(m=>({default:m.LeaderboardAuditPage})));
const AdminOverview = lazy(() => import('../features/admin/Overview').then(m=>({default:m.AdminOverview})));
const Admin = lazy(() => import('../features/admin/Admin').then(m => ({ default: m.Admin })));
const Dashboard = lazy(() => import('../features/dashboard/Dashboard').then(m => ({ default: m.Dashboard })));
const Practice = lazy(() => import('../features/practice/Practice').then(m => ({ default: m.Practice })));
const Question = lazy(() => import('../features/practice/Question').then(m => ({ default: m.Question })));

function AdminHome(){
 const [params]=useSearchParams();const section=params.get('section');
 if(section==='topics'||section==='questions'||section==='ai')return <Navigate to={section==='ai'?'/admin/settings':'/admin/'+section} replace/>;
 return <AdminOverview/>;
}
function NotFound() {
  return <ErrorState fullPage kind="not-found" title="Page not found" description="The requested page may have moved or no longer exists." onBack={()=>window.location.assign("/")}/>;
}

export function App() {
  return <Suspense fallback={<Loader fullPage label="Opening workspace…"/>}><Routes>
    <Route path="/" element={<Landing/>} />
    <Route path="/login" element={<Login />} />
    <Route element={<RequireAuth />}>
      <Route path="/home" element={<RoleHome />} />
      <Route element={<UserLayout />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/history" element={<History />} />
      <Route path="/performance" element={<Performance/>}/>
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/help" element={<Help/>}/>
      <Route path="/interviews" element={<Configure />} />
      <Route path="/practice" element={<Practice />} />
      <Route path="/practice/:id" element={<Question />} />
    </Route>
    <Route element={<RequireAdmin />}><Route path="/admin" element={<AdminLayout />}>
      <Route index element={<AdminHome/>}/>
      <Route path="topics" element={<Admin section="topics"/>}/>
      <Route path="questions" element={<Admin section="questions"/>}/>
      <Route path="settings" element={<Settings admin/>}/>
      <Route path="users" element={<Monitoring key="users" kind="users"/>}/>
      <Route path="interviews" element={<Monitoring key="interviews" kind="interviews"/>}/>
      <Route path="audit" element={<Monitoring key="audit" kind="audit-logs"/>}/>
      <Route path="analytics" element={<AnalyticsPage/>}/>
      <Route path="scoring" element={<ScoringPage/>}/>
      <Route path="leaderboard" element={<LeaderboardAuditPage/>}/>
      <Route path="logs" element={<Monitoring key="logs" kind="error-logs"/>}/>
    </Route></Route>
    <Route path="/interview/:id" element={<Room />} /></Route>
    <Route path="*" element={<NotFound />} />
  </Routes></Suspense>;
}
