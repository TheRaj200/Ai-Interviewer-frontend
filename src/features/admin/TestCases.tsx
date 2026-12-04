import {Button} from '../../components/ui/Button';
import {Textarea} from '../../components/ui/Fields';
import type {TestCase} from './api';
export function TestCases({label,cases,max,onChange}:{label:string;cases:TestCase[];max:number;onChange:(cases:TestCase[])=>void}){
 return <section className="space-y-3 rounded-xl border border-line p-3">
 <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-medium">{label} ({cases.length}/{max})</h3><Button type="button" disabled={cases.length>=max} onClick={()=>onChange([...cases,{input:'null',expected:'null'}])}>Add case</Button></div>
 {cases.map((item,i)=><div key={i} className="space-y-2 rounded-lg border border-line p-3"><Textarea label={'Case '+(i+1)+' input (JSON)'} required rows={2} maxLength={2000} value={item.input} onChange={e=>onChange(cases.map((v,j)=>j===i?{...v,input:e.target.value}:v))}/><Textarea label="Expected output (JSON)" required rows={2} maxLength={2000} value={item.expected} onChange={e=>onChange(cases.map((v,j)=>j===i?{...v,expected:e.target.value}:v))}/><Button type="button" onClick={()=>onChange(cases.filter((_,j)=>i!==j))}>Remove case</Button></div>)}
 </section>;
}
