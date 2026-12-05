import { Navigate, Outlet } from 'react-router-dom';
import { useAuthSession } from './client';
import {RestoringSession,SessionUnavailable,sessionUnavailable} from './SessionStatus';
export function RequireAuth(){
 const session=useAuthSession();
 if(session.isPending)return <RestoringSession/>;
 if(sessionUnavailable(session))return <SessionUnavailable session={session}/>;
 return session.data?<Outlet/>:<Navigate to="/login" replace/>;
}
