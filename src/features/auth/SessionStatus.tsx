import {useEffect,useState} from 'react';
import {Loader} from '../../components/ui/Loader';
import {Button} from '../../components/ui/Button';
import {ErrorState} from '../../components/ui/States';
import {useAuthSession} from './client';

export function RestoringSession(){
 const [slow,setSlow]=useState(false);
 const [stalled,setStalled]=useState(false);
 useEffect(()=>{
  const first=window.setTimeout(()=>setSlow(true),4000);
  const second=window.setTimeout(()=>setStalled(true),20000);
  return()=>{window.clearTimeout(first);window.clearTimeout(second);};
 },[]);
 return <main className="relative flex min-h-dvh flex-col bg-canvas">
  <Loader fill label="Restoring your session"/>
  {slow&&<div role="status" className="absolute inset-x-4 top-[calc(50%+64px)] mx-auto max-w-sm text-center">
   <p className="text-sm font-medium">Restoring your session</p>
   <p className="mt-2 text-xs leading-relaxed text-muted">The server may be starting up. We’re checking whether you are still signed in.</p>
   {stalled&&<Button className="mt-4" onClick={()=>window.location.reload()}>Retry connection</Button>}
  </div>}
 </main>;
}
export function SessionUnavailable({session}:{session:ReturnType<typeof useAuthSession>}){
 return <ErrorState fullPage kind="offline" title="Couldn't verify your session" description="Your session may still be valid. Check your connection and retry before signing in again." onRetry={()=>void session.refetch()}/>;
}
export function sessionUnavailable(session:ReturnType<typeof useAuthSession>){
 return session.invalid||!!(session.error&&session.error.status!==401);
}
