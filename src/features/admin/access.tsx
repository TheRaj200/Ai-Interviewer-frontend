import { useQuery } from '@tanstack/react-query';
import { Navigate, Outlet, Link } from 'react-router-dom';
import { useAuthSession } from '../auth/client';
import {RestoringSession} from '../auth/SessionStatus';
import { api } from '../../lib/api';
import { Loader } from '../../components/ui/Loader';
import { ErrorState } from '../../components/ui/States';

export function useProfile() {
  const { data } = useAuthSession();
  return useQuery({ queryKey: ['profile', data?.user?.id], enabled: !!data, queryFn: ({signal}) => api<{data:{id:string;role:'user'|'admin'}}>('/me', signal), retry: false, staleTime: 0 });
}
export function RequireAdmin() {
  const profile = useProfile();
  if (profile.isPending) return <Loader fullPage label="Verifying administrator access…"/>;
  if (profile.isError) return <ErrorState title="Could not verify access" description="Try again." onRetry={() => void profile.refetch()} />;
  if (profile.data?.data.role !== 'admin') return <main className="mx-auto max-w-lg p-6"><ErrorState kind="forbidden" title="Access denied" description="Administrator access is required."/><Link to="/dashboard" className="mt-4 inline-block underline">Back to personal workspace</Link></main>;
  return <Outlet />;
}

export function RoleHome(){
 const profile=useProfile();
 if(profile.isPending)return <RestoringSession/>;
 if(profile.isError)return <main className="mx-auto max-w-lg p-6"><ErrorState title="Could not verify account role" description="Check your connection and retry." onRetry={()=>void profile.refetch()}/></main>;
 return <Navigate to={profile.data?.data.role==='admin'?'/admin':'/dashboard'} replace/>;
}
