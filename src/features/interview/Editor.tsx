import CodeMirror, { EditorState } from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { useTheme } from '../../app/theme';
const extensions = [
 javascript(),
 EditorState.changeFilter.of(transaction => !transaction.docChanged || transaction.newDoc.length <= 60_000),
];
export default function Editor({value,editable,onChange}:{value:string;editable:boolean;onChange:(v:string)=>void}){
 const {resolved}=useTheme();
 return <div className="overflow-hidden rounded-xl border border-line"><p className="border-b border-line px-3 py-1 text-xs text-muted">Code limit: {value.length.toLocaleString()} / 60,000 characters</p><CodeMirror value={value} height="420px" theme={resolved} extensions={extensions} editable={editable} readOnly={!editable} onChange={onChange} basicSetup={{foldGutter:true,lineNumbers:true}} /></div>;
}
