import { useEffect,useRef,useState } from 'react';
import { Play,Square,Terminal } from 'lucide-react';
import { Button } from '../../components/ui/Button';
type Result={ok:boolean;value?:string;error?:string;logs:string[]};
export function Runner({code,enabled}:{code:string;enabled:boolean}){
 const [input,setInput]=useState('null');const [result,setResult]=useState<Result|null>(null);const [busy,setBusy]=useState(false);
 const worker=useRef<Worker|null>(null);const timer=useRef<number|undefined>(undefined);
 function cleanup(){worker.current?.terminate();worker.current=null;window.clearTimeout(timer.current);}
 useEffect(()=>()=>cleanup(),[]);
 useEffect(()=>{if(!enabled){cleanup();setBusy(false);}},[enabled]);
 function stop(){cleanup();setBusy(false);setResult({ok:false,error:'Execution stopped.',logs:[]});}
 function run(){
  if(!enabled||worker.current)return;
  try{JSON.parse(input);}catch{setResult({ok:false,error:'Custom input must be valid JSON.',logs:[]});return;}
  setBusy(true);setResult(null);
  try{
   const instance=new Worker(new URL('./runner.worker.ts',import.meta.url),{type:'module'});worker.current=instance;
   const finish=(value:Result)=>{if(worker.current!==instance)return;cleanup();setBusy(false);setResult(value);};
   instance.onmessage=(event:MessageEvent<Result>)=>finish(event.data);
   instance.onerror=()=>finish({ok:false,error:'Sandbox worker failed.',logs:[]});
   timer.current=window.setTimeout(()=>finish({ok:false,error:'Execution exceeded the wall-clock limit.',logs:[]}),5000);
   instance.postMessage({code,input});
  }catch{cleanup();setBusy(false);setResult({ok:false,error:'Unable to start sandbox.',logs:[]});}
 }
 return <section className="mt-4 space-y-3 rounded-xl border border-line p-4">
 <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="flex items-center gap-2 font-medium"><Terminal size={18} aria-hidden="true"/> Run code</h3><div className="flex gap-2">{busy?<Button onClick={stop}><Square size={15}/> Stop</Button>:<Button variant="primary" disabled={!enabled} onClick={run}><Play size={15}/> Run</Button>}</div></div>
 <label className="block text-sm font-medium" htmlFor="runner-input">Custom input (JSON)</label><textarea id="runner-input" className="field font-mono text-sm" rows={3} maxLength={10000} value={input} disabled={busy||!enabled} onChange={e=>setInput(e.target.value)}/>
 <p className="text-xs text-muted">Define solve(input) to return a JSON result, or use console.log. Local JavaScript only; no DOM, Node.js or network APIs. Not a graded test.</p>
 <div className="min-h-24 rounded-lg bg-[#111225] p-3 font-mono text-xs text-slate-200" aria-live="polite">{busy?'Running…':result?<><p className={result.ok?'text-green-300':'text-red-300'}>{result.ok?'Execution finished':result.error}</p>{result.logs.map((line,i)=><pre className="mt-1 whitespace-pre-wrap break-all" key={i}>{line}</pre>)}{result.value&&<pre className="mt-2 whitespace-pre-wrap break-all">Result: {result.value}</pre>}</>:'Output will appear here.'}</div>
 </section>;
}
