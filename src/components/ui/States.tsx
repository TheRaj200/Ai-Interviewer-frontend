import type { ReactNode } from 'react';
import { AlertCircle, Inbox, RefreshCw, ArrowLeft, ShieldAlert, FileQuestion, WifiOff } from 'lucide-react';
import { Button } from './Button';
export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={'skeleton rounded-md ' + className} />;
}
export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <section className="rounded-xl border border-line px-6 py-10 text-center">
    <span className="state-icon mx-auto"><Inbox size={24} aria-hidden="true"/></span>
    <h2 className="mt-4 font-semibold">{title}</h2><p className="mx-auto mt-2 max-w-sm text-sm text-muted">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </section>;
}
export function ErrorState({title,description,onRetry,onBack,code,fullPage=false,kind='error',retryLabel='Try again'}:{title:string;description:string;onRetry?:()=>void;onBack?:()=>void;code?:string;fullPage?:boolean;kind?:'error'|'offline'|'forbidden'|'not-found';retryLabel?:string}){
 const Icon=kind==='offline'?WifiOff:kind==='forbidden'?ShieldAlert:kind==='not-found'?FileQuestion:AlertCircle;
 return <div className={fullPage?'flex min-h-dvh items-center justify-center bg-canvas p-5':'py-3'}><section role="alert" className={'workspace-panel w-full rounded-2xl p-6 sm:p-8 '+(fullPage?'max-w-lg':'')}>
 <div className="flex flex-col items-start gap-4"><span className="state-icon state-icon-error"><Icon size={25} aria-hidden="true"/></span>
 <div><p className="text-xs font-semibold uppercase tracking-wider text-muted">{kind==='offline'?'Connection issue':kind==='forbidden'?'Access restricted':kind==='not-found'?'Not found':'Unable to continue'}</p><h2 className="mt-2 text-xl font-semibold tracking-tight">{title}</h2><p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">{description}</p></div>
 {code&&<p className="break-all rounded-md border border-line px-3 py-2 font-mono text-xs text-muted">Reference: {code}</p>}
 {(onRetry||onBack)&&<div className="flex flex-wrap gap-2">{onRetry&&<Button variant="primary" onClick={onRetry}><RefreshCw size={16}/>{retryLabel}</Button>}{onBack&&<Button onClick={onBack}><ArrowLeft size={16}/>Go back</Button>}</div>}
 </div></section></div>;
}
