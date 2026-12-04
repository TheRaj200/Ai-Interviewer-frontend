import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Input, Textarea, Select } from '../../components/ui/Fields';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States';
import { write } from './api';
import { TestCases } from './TestCases';
import { refineDraft } from './refine';
import type { Topic, Content, Question } from './api';
import { useAuthSession } from '../auth/client';

const blankTopic:Topic = {slug:'',name:'',description:'',order:0,active:true};
const blankQuestion:Content = {topicSlug:'',title:'',prompt:'',answer:'',difficulty:'easy',kind:'theory'};

function useUnsaved(dirty:boolean) {
  useEffect(() => {
    if (!dirty) return;
    const handler = (e:BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload',handler);
    return () => window.removeEventListener('beforeunload',handler);
  },[dirty]);
}

function TopicEditor({topics,userId}:{topics:Topic[];userId:string}) {
  const cache = useQueryClient();
  const [editing,setEditing] = useState<Topic|null>(null);
  const [form,setForm] = useState(blankTopic);
  const [busy,setBusy] = useState(false);
  const [dirty,setDirty] = useState(false);
  const [confirm,setConfirm] = useState(false);
  useUnsaved(dirty);
  function select(topic:Topic|null) { setEditing(topic);setForm(topic??blankTopic);setDirty(false); }
  function change(patch:Partial<Topic>) {setForm(f=>({...f,...patch}));setDirty(true);}
  async function save(e:FormEvent) {
    e.preventDefault(); if(busy)return;setBusy(true);
    try {
      const {slug,name,description,order}=form;
      await write(editing?'/admin/topics/'+encodeURIComponent(editing.slug):'/admin/topics',editing?'PATCH':'POST',editing?{name,description,order}:{slug,name,description,order});
      await cache.invalidateQueries({queryKey:['admin-topics',userId]});
      await cache.invalidateQueries({queryKey:['topics']});select(null);toast.success('Topic saved');
    } catch(e){toast.error(e instanceof Error?e.message:'Save failed');} finally{setBusy(false);}
  }
  async function toggle() {
    if(!editing||busy)return;setBusy(true);
    try{await write('/admin/topics/'+encodeURIComponent(editing.slug),'PATCH',{active:!editing.active});await cache.invalidateQueries({queryKey:['admin-topics',userId]});await cache.invalidateQueries({queryKey:['topics']});await cache.invalidateQueries({queryKey:['practice']});select(null);toast.success('Topic updated');}
    catch(e){toast.error(e instanceof Error?e.message:'Update failed');}finally{setBusy(false);setConfirm(false);}
  }
  return <div className="grid gap-5 xl:grid-cols-2">
    <section className="brand-glass rounded-2xl p-5"><div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Topics</h2><Button disabled={dirty||busy} onClick={()=>select(null)}><Plus size={16}/> New topic</Button></div>
      {!topics.length?<p className="mt-5 text-sm text-muted">No topics yet.</p>:<ul className="mt-4 divide-y divide-line">{topics.map(t=><li key={t.slug}><button disabled={dirty||busy} className="nav-item flex w-full items-center justify-between gap-3 rounded-lg p-3 text-left disabled:opacity-60" onClick={()=>select(t)}><span className="break-words font-medium">{t.name}</span><span className="text-xs text-muted">{t.active?'Active':'Archived'}</span></button></li>)}</ul>}
    </section>
    <form onSubmit={save} className="brand-glass space-y-4 rounded-2xl p-5">
      <h2 className="font-semibold">{editing?'Edit topic':'Create topic'}</h2>
      <Input label="Slug" required disabled={!!editing||busy} value={form.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={60} onChange={e=>change({slug:e.target.value})}/>
      <Input label="Name" required maxLength={80} disabled={busy} value={form.name} onChange={e=>change({name:e.target.value})}/>
      <Textarea label="Description" maxLength={500} disabled={busy} value={form.description} onChange={e=>change({description:e.target.value})}/>
      <Input label="Display order" type="number" required min={0} max={10000} disabled={busy} value={form.order} onChange={e=>change({order:Number(e.target.value)})}/>
      <div className="flex flex-wrap gap-2"><Button type="submit" variant="primary" pending={busy}>Save topic</Button><Button disabled={busy} onClick={()=>select(editing)}>Discard edits</Button>{editing&&<Button disabled={dirty||busy} variant={editing.active?'danger':'default'} onClick={()=>setConfirm(true)}>{editing.active?'Archive':'Restore'}</Button>}</div>
      <ConfirmDialog open={confirm} title={editing?.active?'Archive topic?':'Restore topic?'} description="This changes whether the topic and its published questions are visible to users." confirmLabel={editing?.active?'Archive':'Restore'} destructive={!!editing?.active} pending={busy} onCancel={()=>setConfirm(false)} onConfirm={()=>void toggle()}/>
    </form>
  </div>;
}

function QuestionEditor({topics,userId}:{topics:Topic[];userId:string}) {
  const cache=useQueryClient();
  const [cursor,setCursor]=useState('');
  const list=useQuery({queryKey:['admin-questions',userId,cursor],queryFn:({signal})=>api<{data:Question[];nextCursor:string|null}>('/admin/questions?limit=20'+(cursor?'&cursor='+encodeURIComponent(cursor):''),signal)});
  const [editing,setEditing]=useState<Question|null>(null);
  const [form,setForm]=useState(blankQuestion);
  const [dirty,setDirty]=useState(false);
  const [busy,setBusy]=useState(false);
  const [preview,setPreview]=useState(false);
  const [action,setAction]=useState<'publish'|'archive'|null>(null);
  const [refining,setRefining]=useState(false);
  const [suggestion,setSuggestion]=useState<Content|null>(null);
  useUnsaved(dirty);
  function select(q:Question|null){setEditing(q);setForm(q?.draft??blankQuestion);setDirty(false);setPreview(false);setSuggestion(null);}
  function change(patch:Partial<Content>){setForm(f=>({...f,...patch}));setDirty(true);setSuggestion(null);}
  async function refine(){
    if(refining||busy)return;
    if(!form.topicSlug||!form.title.trim()||!form.prompt.trim()||!form.answer.trim()){toast.error('Complete the topic, title, question and answer first.');return;}
    setRefining(true);setSuggestion(null);
    try{setSuggestion(await refineDraft(form));}catch(e){toast.error(e instanceof Error?e.message:'Refinement failed');}finally{setRefining(false);}
  }
  async function refresh(){await cache.invalidateQueries({queryKey:['admin-questions',userId]});await cache.invalidateQueries({queryKey:['practice']});await cache.invalidateQueries({queryKey:['question']});}
  async function save(e:FormEvent){
    e.preventDefault();if(busy||refining)return;
    try{for(const item of [...(form.samples??[]),...(form.hiddenTests??[])]){JSON.parse(item.input);JSON.parse(item.expected);}}catch{toast.error('Test input and output must be valid JSON.');return;}
    setBusy(true);
    try{await write(editing?'/admin/questions/'+editing._id+'/draft':'/admin/questions',editing?'PUT':'POST',editing?{expectedRevision:editing.revision,content:form}:form);await refresh();select(null);toast.success('Draft saved');}
    catch(e){toast.error(e instanceof Error?e.message:'Save failed');}finally{setBusy(false);}
  }
  async function apply(){
    if(!editing||!action||busy||refining)return;setBusy(true);
    try{await write('/admin/questions/'+editing._id+'/'+action,action==='publish'?'POST':'PATCH',action==='publish'?{expectedRevision:editing.revision}:{expectedRevision:editing.revision,archived:!editing.archived});await refresh();select(null);toast.success('Question updated');}
    catch(e){toast.error(e instanceof Error?e.message:'Update failed');}finally{setBusy(false);setAction(null);}
  }
  return <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
    <section className="brand-glass min-w-0 rounded-2xl p-5"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Questions</h2><Button disabled={busy||dirty||refining} onClick={()=>select(null)}><Plus size={16}/> New draft</Button></div>
      {list.isPending?<Skeleton className="mt-4 h-48"/>:list.isError?<ErrorState title="Unable to load questions" description="Try again." onRetry={()=>void list.refetch()}/>:!list.data?.data.length?<EmptyState title="No questions yet" description="Create the first draft."/>:<ul className="mt-4 divide-y divide-line">{list.data.data.map(q=><li key={q._id}><button disabled={busy||dirty||refining} className="nav-item w-full rounded-lg p-3 text-left disabled:opacity-60" onClick={()=>select(q)}><p className="break-words font-medium">{q.draft.title}</p><p className="mt-1 text-xs text-muted">{q.archived?'Archived':q.published?'Published v'+q.published.version:'Draft'}</p></button></li>)}</ul>}
      <div className="mt-4 flex gap-2">{cursor&&<Button disabled={dirty||busy||refining} onClick={()=>{select(null);setCursor('');}}>First page</Button>}{list.data?.nextCursor&&<Button disabled={dirty||busy||refining} onClick={()=>{select(null);setCursor(list.data?.nextCursor??'');}}>Next</Button>}</div>
    </section>
    <form onSubmit={save} className="brand-glass min-w-0 space-y-4 rounded-2xl p-5">
      <h2 className="font-semibold">{editing?'Edit draft':'Create draft'}</h2>
      <fieldset disabled={busy||refining||!!editing?.archived} className="space-y-4">
        <Select label="Topic" required value={form.topicSlug} onChange={e=>change({topicSlug:e.target.value})}><option value="">Choose topic</option>{topics.filter(t=>t.active||t.slug===form.topicSlug).map(t=><option key={t.slug} value={t.slug} disabled={!t.active}>{t.name}</option>)}</Select>
        <Input label="Title" required maxLength={160} value={form.title} onChange={e=>change({title:e.target.value})}/>
        <div className="grid gap-3 sm:grid-cols-2"><Select label="Difficulty" value={form.difficulty} onChange={e=>change({difficulty:e.target.value as Content['difficulty']})}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></Select><Select label="Type" value={form.kind} onChange={e=>{const kind=e.target.value as Content['kind'];if(kind==='theory'&&((form.samples?.length??0)+(form.hiddenTests?.length??0)>0)){toast.error('Remove test cases before switching to theory.');return;}change({kind});}}><option value="theory">Theory</option><option value="coding">Coding</option><option value="debugging">Debugging</option></Select></div>
        <Textarea label="Question" required rows={5} maxLength={12000} value={form.prompt} onChange={e=>change({prompt:e.target.value})}/>
        <Textarea label="Reference answer" required rows={6} maxLength={20000} value={form.answer} onChange={e=>change({answer:e.target.value})}/>
        {form.kind!=='theory'&&<><TestCases label="Public sample cases" cases={form.samples??[]} max={3} onChange={samples=>change({samples})}/><TestCases label="Private hidden cases" cases={form.hiddenTests??[]} max={5} onChange={hiddenTests=>change({hiddenTests})}/><p className="text-xs text-muted">Review expected values manually. Hidden cases are retained for future practice grading. Live interviews use independent AI-generated cases.</p></>}
        <div className="flex flex-wrap gap-2"><Button type="submit" variant="primary" pending={busy}>Save draft</Button></div>
      </fieldset>
      {!editing?.archived&&<Button pending={refining} disabled={busy||refining} onClick={()=>void refine()}><Sparkles size={17} aria-hidden="true"/> AI Refine</Button>}
      {suggestion&&<section className="auth-preview space-y-4 rounded-xl p-4"><h3 className="flex items-center gap-2 font-semibold"><Sparkles size={18} aria-hidden="true"/> Suggested refinement</h3><p className="auth-preview-muted text-sm">Review the AI output before applying it. Nothing is saved automatically.</p><div className="space-y-3 break-words whitespace-pre-wrap"><h4 className="font-medium">{suggestion.title}</h4><p>{suggestion.prompt}</p><div className="border-t border-white/20 pt-3"><p className="auth-preview-muted mb-2 text-xs">Reference answer</p>{suggestion.answer}</div></div><div className="flex flex-wrap gap-2"><Button variant="primary" onClick={()=>{setForm({...form,title:suggestion.title,prompt:suggestion.prompt,answer:suggestion.answer});setDirty(true);setSuggestion(null);}}>Apply to draft</Button><Button className="text-white" onClick={()=>setSuggestion(null)}>Discard suggestion</Button></div></section>}
      <div className="flex flex-wrap gap-2"><Button disabled={busy||refining} onClick={()=>select(editing)}>Discard edits</Button><Button aria-expanded={preview} onClick={()=>setPreview(v=>!v)}>{preview?'Hide preview':'Preview'}</Button>{editing&&!editing.archived&&<Button variant="primary" disabled={dirty||busy||refining} onClick={()=>setAction('publish')}>Publish saved draft</Button>}{editing&&<Button variant={editing.archived?'default':'danger'} disabled={dirty||busy||refining} onClick={()=>setAction('archive')}>{editing.archived?'Restore':'Archive'}</Button>}</div>
      {preview&&<article className="rounded-xl border border-line p-4"><h3 className="break-words font-semibold">{form.title}</h3><p className="mt-3 whitespace-pre-wrap break-words">{form.prompt}</p><div className="mt-4 border-t border-line pt-3 whitespace-pre-wrap break-words">{form.answer}</div></article>}
      <ConfirmDialog open={!!action} title={action==='publish'?'Publish question?':editing?.archived?'Restore question?':'Archive question?'} description={action==='publish'?'The saved draft will become the visible practice question.':'This changes question availability.'} confirmLabel={action==='publish'?'Publish':editing?.archived?'Restore':'Archive'} destructive={action==='archive'&&!editing?.archived} pending={busy} onCancel={()=>setAction(null)} onConfirm={()=>void apply()}/>
    </form>
  </div>;
}

export function Admin({section}:{section:'topics'|'questions'}){
 const {data}=useAuthSession();const userId=data?.user.id??'';
 const topics=useQuery({queryKey:['admin-topics',userId],enabled:!!userId,queryFn:({signal})=>api<{data:Topic[]}>('/admin/topics',signal)});
 return <div className="space-y-5"><header><h1 className="text-3xl font-semibold tracking-tight">{section==='topics'?'Topic management':'Question bank'}</h1><p className="mt-2 text-sm text-muted">{section==='topics'?'Manage the practice catalogue topics.':'Create, refine, review and publish practice questions.'}</p></header>
 {topics.isPending?<Skeleton className="h-64"/>:topics.isError?<ErrorState title="Unable to load catalogue" description="Try again." onRetry={()=>void topics.refetch()}/>:section==='topics'?<TopicEditor topics={topics.data.data} userId={userId}/>:<QuestionEditor topics={topics.data.data} userId={userId}/>}
 </div>;
}
