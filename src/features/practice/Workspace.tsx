import {lazy,Suspense,useState} from 'react';
import {Button} from '../../components/ui/Button';
import {Loader} from '../../components/ui/Loader';
import {EmptyState} from '../../components/ui/States';
import {Runner} from '../interview/Runner';
const Editor=lazy(()=>import('../interview/Editor'));
const starter='function solve(input) {\n  // Write your solution here\n  return null;\n}';
export default function Workspace({samples}:{samples:{input:string;expected:string}[]}){
 const [code,setCode]=useState(starter);const [revision,setRevision]=useState(0);
 function reset(){if(code!==starter&&!window.confirm('Reset your current solution?'))return;setCode(starter);setRevision(v=>v+1);}
 return <section className="mt-8 space-y-4 border-t border-line pt-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">JavaScript practice editor</h2><Button onClick={reset}>Reset solution</Button></div>
 <p className="text-sm text-muted">Implement synchronous solve(input) with a JSON-compatible result. This workspace is local and ungraded; no Gemini key is required. Code is not saved when you leave this page.</p>
 <Suspense fallback={<Loader label="Preparing code editor…"/>}><Editor value={code} editable onChange={setCode}/></Suspense>
 {!samples.length&&<EmptyState title="No published samples" description="You can still run your solution using a custom JSON input."/>}
 <Runner key={revision} code={code} enabled samples={samples} practice/>
 </section>;
}
