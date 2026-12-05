import { Select } from '../../components/ui/Fields';
export type Provider = 'gemini'|'groq';
export function credentialPath(provider:Provider) {
 return provider==='groq'?'/ai/groq/credentials':'/ai/credentials';
}
export function providerName(provider:Provider) {return provider==='groq'?'Groq':'Gemini';}
export function ProviderPicker({value,onChange,disabled=false}:{value:Provider;onChange:(value:Provider)=>void;disabled?:boolean}) {
 return <Select label="Interview provider" value={value} disabled={disabled} onChange={e=>onChange(e.target.value as Provider)}>
   <option value="gemini">Gemini · live voice</option><option value="groq">Groq · turn-based voice</option>
 </Select>;
}
