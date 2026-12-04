import { useQuery } from '@tanstack/react-query';
import { Navigate, Outlet, Link } from 'react-router-dom';
import { useAuthSession } from '../auth/client';
import { api } from '../../lib/api';
import { ErrorState, Skeleton } from '../../components/ui/States';

export function useProfile() {
  const { data } = useAuthSession();
  return useQuery({ queryKey: ['profile', data?.user?.id], enabled: !!data, queryFn: ({signal}) => api<{data:{id:string;role:'user'|'admin'}}>('/me', signal), retry: false, staleTime: 0 });
}
export function RequireAdmin() {
  const profile = useProfile();
  if (profile.isPending) return <div aria-label="Checking access" role="status"><Skeleton className="h-48" /></div>;
  if (profile.isError) return <ErrorState title="Could not verify access" description="Try again." onRetry={() => void profile.refetch()} />;
  if (profile.data?.data.role !== 'admin') return <main className="mx-auto max-w-lg p-6"><ErrorState title="Access denied" description="Administrator access is required."/><Link to="/dashboard" className="mt-4 inline-block underline">Back to personal workspace</Link></main>;
  return <Outlet />;
}

export function RoleHome(){
 const profile=useProfile();
 if(profile.isPending)return <main className="mx-auto max-w-lg p-6" role="status" aria-label="Checking account role"><Skeleton className="h-48"/></main>;
 if(profile.isError)return <main className="mx-auto max-w-lg p-6"><ErrorState title="Could not verify account role" description="Check your connection and retry." onRetry={()=>void profile.refetch()}/></main>;
 return <Navigate to={profile.data?.data.role==='admin'?'/admin':'/dashboard'} replace/>;
}
