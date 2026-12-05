import { useEffect,useRef,useState } from 'react';
import { Play,Square,Terminal } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import type {SampleCase} from './api';
type Result={ok:boolean;value?:string;error?:string;logs:string[]};
type CaseResult={sample:SampleCase;result:Result;passed:boolean};
function canonical(value:unknown):string {
 if(value===null||typeof value!=='object')return JSON.stringify(value);
 if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
 const obj=value as Record<string,unknown>;
 return '{'+Object.keys(obj).sort().map(k=>JSON.stringify(k)+':'+canonical(obj[k])).join(',')+'}';
}
function matches(result:Result,expected:string){
 if(!result.ok||result.value===undefined)return false;
 try{return canonical(JSON.parse(result.value))===canonical(JSON.parse(expected));}catch{return false;}
}
export function Runner({code,enabled,samples,practice=false}:{code:string;enabled:boolean;samples:SampleCase[];practice?:boolean}){
 const [input,setInput]=useState('null');const [result,setResult]=useState<Result|null>(null);const [cases,setCases]=useState<CaseResult[]>([]);const [busy,setBusy]=useState(false);
 const worker=useRef<Worker|null>(null);const timer=useRef<number|undefined>(undefined);const runId=useRef(0);
 function cleanup(){worker.current?.terminate();worker.current=null;window.clearTimeout(timer.current);}
 function cancel(){runId.current++;cleanup();}
 useEffect(()=>()=>cancel(),[]);
 useEffect(()=>{if(!enabled){cancel();setBusy(false);}},[enabled]);
 function stop(){cancel();setBusy(false);setResult({ok:false,error:'Execution stopped.',logs:[]});}
 function execute(source:string,value:string,done:(r:Result)=>void){
  try{
   const instance=new Worker(new URL('./runner.worker.ts',import.meta.url),{type:'module'});worker.current=instance;
   const finish=(r:Result)=>{if(worker.current!==instance)return;cleanup();done(r);};
   instance.onmessage=(event:MessageEvent<Result>)=>finish(event.data);
   instance.onerror=()=>finish({ok:false,error:'Sandbox worker failed.',logs:[]});
   timer.current=window.setTimeout(()=>finish({ok:false,error:'Execution exceeded the wall-clock limit.',logs:[]}),5000);
   instance.postMessage({code:source,input:value});
  }catch{cleanup();done({ok:false,error:'Unable to start sandbox.',logs:[]});}
 }
 function run(){
  if(!enabled||worker.current||busy)return;
  try{JSON.parse(input);}catch{setResult({ok:false,error:'Custom input must be valid JSON.',logs:[]});return;}
  const id=++runId.current;setBusy(true);setResult(null);setCases([]);
  execute(code,input,r=>{if(runId.current!==id)return;setResult(r);setBusy(false);});
 }
 function runSamples(){
  if(!enabled||worker.current||busy||!samples.length)return;
  const id=++runId.current;const source=code;const queue=samples.slice(0,3);setBusy(true);setResult(null);setCases([]);
  function next(index:number){
   if(runId.current!==id)return;
   const sample=queue[index];if(!sample){setBusy(false);return;}
   execute(source,sample.input,r=>{if(runId.current!==id)return;setCases(old=>[...old,{sample,result:r,passed:matches(r,sample.expected)}]);next(index+1);});
  }
  next(0);
 }
 return <section className="mt-4 space-y-3 rounded-xl border border-line p-4">
 <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="flex items-center gap-2 font-medium"><Terminal size={18} aria-hidden="true"/> Run code</h3><div className="flex flex-wrap gap-2">{busy?<Button onClick={stop}><Square size={15}/> Stop</Button>:<><Button disabled={!enabled||!samples.length} onClick={runSamples}>Run samples</Button><Button variant="primary" disabled={!enabled} onClick={run}><Play size={15}/> Run custom</Button></>}</div></div>
 {samples.length>0&&<div className="space-y-2"><p className="text-sm font-medium">Sample test cases</p>{samples.map((s,i)=><button key={i} type="button" disabled={busy||!enabled} className="block w-full rounded-lg border border-line p-3 text-left text-xs" onClick={()=>setInput(s.input)}><span className="font-medium">Case {i+1}</span><pre className="mt-1 whitespace-pre-wrap break-all">Input: {s.input}</pre><pre className="whitespace-pre-wrap break-all">Expected: {s.expected}</pre></button>)}</div>}
 <label className="block text-sm font-medium" htmlFor="runner-input">Custom input (JSON)</label><textarea id="runner-input" className="field font-mono text-sm" rows={3} maxLength={10000} value={input} disabled={busy||!enabled} onChange={e=>setInput(e.target.value)}/>
 <p className="text-xs text-muted">Define synchronous solve(input) with a JSON return value. {practice?'Local sample results are ungraded. Expected values are supplied by the published practice question.':'Local sample results are ungraded; generated expected values have not been independently verified.'}</p>
 <div className="min-h-24 rounded-lg bg-[#111225] p-3 font-mono text-xs text-slate-200" aria-live="polite">{busy&&<p>Running…</p>}{cases.length>0&&<><p>{cases.filter(c=>c.passed).length}/{cases.length} completed samples passed</p>{cases.map((c,i)=><div className="mt-3 border-t border-slate-700 pt-2" key={i}><p className={c.passed?'text-green-300':'text-red-300'}>Case {i+1}: {c.passed?'Passed':'Failed'}</p><pre className="whitespace-pre-wrap break-all">Expected: {c.sample.expected}</pre><pre className="whitespace-pre-wrap break-all">Actual: {c.result.ok?(c.result.value||'(no JSON return)'):c.result.error}</pre></div>)}</>}{result&&<><p className={result.ok?'text-green-300':'text-red-300'}>{result.ok?'Execution finished':result.error}</p>{result.logs.map((line,i)=><pre className="mt-1 whitespace-pre-wrap break-all" key={i}>{line}</pre>)}{result.value&&<pre className="mt-2 whitespace-pre-wrap break-all">Result: {result.value}</pre>}</>}{!busy&&!result&&!cases.length&&'Output will appear here.'}</div>
 </section>;
}
