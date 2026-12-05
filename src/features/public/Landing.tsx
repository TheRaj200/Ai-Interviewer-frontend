import {Link,Navigate} from 'react-router-dom';
import {Terminal,ArrowUpRight,BookOpen,Mic,Code2,ChartNoAxesCombined,ShieldCheck} from 'lucide-react';
import {useAuthSession} from '../auth/client';
import {RestoringSession,SessionUnavailable,sessionUnavailable} from '../auth/SessionStatus';
import {ThemeSelect} from '../../components/ui/ThemeSelect';
const features=[{icon:BookOpen,title:'Topic-wise practice',description:'Explore published questions and reference answers without an AI key.'},{icon:Mic,title:'AI interview preview',description:'Practice technical conversations in English, Hindi or Hinglish with your Gemini key.'},{icon:Code2,title:'Timed coding rounds',description:'Write JavaScript, run sample cases and discuss your approach.'},{icon:ChartNoAxesCombined,title:'Personal progress',description:'Review interview history, available assessments and topic recommendations.'}];
export function Landing(){
 const session=useAuthSession();
 if(session.isPending)return <RestoringSession/>;
 if(sessionUnavailable(session))return <SessionUnavailable session={session}/>;
 if(session.data)return <Navigate to="/home" replace/>;
 const target='/login';
 return <main className="brand-canvas min-h-dvh px-5 py-6 sm:px-10"><div className="mx-auto max-w-6xl space-y-12">
 <header className="flex flex-wrap items-center justify-between gap-4"><Link to="/" className="flex items-center gap-3 font-semibold"><span className="brand-mark flex size-10 items-center justify-center rounded-xl"><Terminal size={22}/></span> AI Interviewer</Link><div className="flex items-center gap-3"><ThemeSelect/><Link className="primary-action rounded-lg px-4 py-3 text-sm font-medium" to={target}>Sign in</Link></div></header>
 <section className="auth-preview rounded-3xl p-7 sm:p-12 lg:p-16"><div className="max-w-3xl"><p className="auth-preview-muted text-sm font-medium">Technical interview preparation</p><h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">Practice the skills. Prepare for the conversation.</h1><p className="auth-preview-muted mt-5 max-w-xl text-base leading-relaxed">Build confidence through topic-wise questions, timed coding sessions and AI-assisted interview practice.</p><Link to={target} className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 font-semibold text-indigo-900">Get started <ArrowUpRight size={18}/></Link><p className="auth-preview-muted mt-4 text-xs">Practice without a Gemini key. AI features use your own Google quota. Ranked interviews are not enabled yet.</p></div></section>
 <section><h2 className="text-2xl font-semibold">Your preparation workspace</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">{features.map(({icon:Icon,title,description})=><article key={title} className="brand-glass rounded-2xl p-6"><Icon className="accent-indigo" size={26}/><h3 className="mt-4 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{description}</p></article>)}</div></section>
 <section className="brand-glass rounded-2xl p-6"><h2 className="flex items-center gap-2 text-lg font-semibold"><ShieldCheck size={23}/> Know how your data is used</h2><p className="mt-3 text-sm leading-relaxed text-muted">Your Gemini credential is encrypted on the server. Camera preview stays on your device; voice interviews send audio to Gemini. Interview questions, submitted code and available feedback are stored for your history. No raw video or audio is retained by this application.</p></section>
 <footer className="flex flex-wrap justify-between gap-3 border-t border-line py-6 text-sm text-muted"><span>AI Interviewer · Product preview</span><Link to={target} className="underline">Open workspace</Link></footer>
 </div></main>;
}
