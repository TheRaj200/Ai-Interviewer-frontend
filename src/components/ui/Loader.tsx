export function Spinner({small=false}:{small?:boolean}){
 return <span aria-hidden="true" className={'app-spinner '+(small?'app-spinner-small':'')}/>;
}
export function Loader({label='Loading',fullPage=false,compact=false}:{label?:string;fullPage?:boolean;compact?:boolean}){
 return <div role="status" aria-live="polite" className={'flex flex-col items-center justify-center gap-3 text-center '+(fullPage?'min-h-dvh bg-canvas':compact?'min-h-20 py-4':'min-h-48 py-8')}>
 <Spinner/><span className="text-sm font-medium text-muted">{label}</span></div>;
}
