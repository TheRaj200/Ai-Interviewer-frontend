import { Navigate, Outlet } from 'react-router-dom';
import { useAuthSession } from './client';
import { Loader } from '../../components/ui/Loader';
import { ErrorState } from '../../components/ui/States';
export function RequireAuth(){
 const session=useAuthSession();
 if(session.isPending)return <Loader fullPage label="Verifying your session…"/>;
 if(session.invalid||(session.error&&session.error.status!==401))return <ErrorState fullPage kind="offline" title="Unable to verify your session" description={session.invalid?'The authentication server returned an unexpected response.':'Check your connection and try again.'} onRetry={()=>void session.refetch()} onBack={()=>window.location.assign('/login')}/>;
 return session.data?<Outlet/>:<Navigate to="/login" replace/>;
}
