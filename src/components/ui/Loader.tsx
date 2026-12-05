import { Terminal } from 'lucide-react';
export function Spinner({small=false}:{small?:boolean}){
 return <span aria-hidden="true" className={'app-spinner '+(small?'app-spinner-small':'')}/>;
}
export function Loader({label='Loading',fullPage=false,compact=false,fill=false}:{label?:string;fullPage?:boolean;compact?:boolean;fill?:boolean}){
 return <div role="status" aria-label={label} className={'flex w-full items-center justify-center px-4 '+(fullPage?'min-h-dvh bg-canvas':fill?'flex-1 min-h-52':compact?'min-h-24 py-4':'min-h-52 py-8')}>
 <div aria-hidden="true" className={'ai-loader '+(compact?'ai-loader-compact':'')}>
  <div className="ai-loader-halo"/><div className="ai-loader-orbit"/><div className="ai-loader-orbit-secondary"/>
  <div className="ai-loader-core"><Terminal strokeWidth={1.8}/></div>
 </div>
 </div>;
}
