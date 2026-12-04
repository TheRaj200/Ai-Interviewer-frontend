import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { useTheme } from '../../app/theme';
const extensions=[javascript()];
export default function Editor({value,editable,onChange}:{value:string;editable:boolean;onChange:(v:string)=>void}){
 const {resolved}=useTheme();
 return <div className="overflow-hidden rounded-xl border border-line"><CodeMirror value={value} height="420px" theme={resolved} extensions={extensions} editable={editable} onChange={v=>{if(v.length<=60000)onChange(v);}} basicSetup={{foldGutter:true,lineNumbers:true}} /></div>;
}
