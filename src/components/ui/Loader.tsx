import { Terminal } from 'lucide-react';
export function Spinner({small=false}:{small?:boolean}){
 return <span aria-hidden="true" className={'app-spinner '+(small?'app-spinner-small':'')}/>;
}
export function Loader({label='Loading',fullPage=false,compact=false}:{label?:string;fullPage?:boolean;compact?:boolean}){
 return <div role="status" aria-live="polite" className={'flex flex-col items-center justify-center gap-4 px-4 text-center '+(fullPage?'min-h-dvh bg-canvas':compact?'min-h-24 py-4':'min-h-52 py-8')}>
 <div aria-hidden="true" className={'ai-loader '+(compact?'ai-loader-compact':'')}>
  <div className="ai-loader-halo"/><div className="ai-loader-orbit"/><div className="ai-loader-orbit-secondary"/>
  <div className="ai-loader-core"><Terminal strokeWidth={1.8}/></div>
 </div>
 <div className="space-y-2"><p className="text-sm font-semibold tracking-tight">{label}</p>{!compact&&<p className="text-xs text-muted">AI Interviewer</p>}</div>
 <div className="ai-loader-pulse" aria-hidden="true"><i/><i/><i/></div>
 </div>;
}
