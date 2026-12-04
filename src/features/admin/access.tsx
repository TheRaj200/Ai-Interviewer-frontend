import { useQuery } from '@tanstack/react-query';
import { Outlet } from 'react-router-dom';
import { authClient } from '../auth/client';
import { api } from '../../lib/api';
import { ErrorState, Skeleton } from '../../components/ui/States';

export function useProfile() {
  const { data } = authClient.useSession();
  return useQuery({ queryKey: ['profile', data?.user.id], enabled: !!data, queryFn: ({signal}) => api<{data:{id:string;role:'user'|'admin'}}>('/me', signal), retry: false });
}
export function RequireAdmin() {
  const profile = useProfile();
  if (profile.isPending) return <div aria-label="Checking access" role="status"><Skeleton className="h-48" /></div>;
  if (profile.isError) return <ErrorState title="Could not verify access" description="Try again." onRetry={() => void profile.refetch()} />;
  if (profile.data?.data.role !== 'admin') return <ErrorState title="Access denied" description="Administrator access is required." />;
  return <Outlet />;
}
