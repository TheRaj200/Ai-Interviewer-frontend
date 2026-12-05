import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { playNaturalSpeech } from './speech';
import { interviewRequest, type Selection, type TranscriptTurn } from './api';

type Props={id:string;language:Selection['language'];enabled:boolean;onTranscript:(turn:TranscriptTurn)=>void};
type Reply={question:string;answer:string};

export default function GroqVoice({id,language,enabled,onTranscript}:Props) {
  const [question,setQuestion]=useState('');
  const [answer,setAnswer]=useState('');
  const [error,setError]=useState('');
  const [review,setReview]=useState(false);
  const [phase,setPhase]=useState<'idle'|'opening'|'recording'|'sending'>('idle');
  const active=useRef(false);
  const generation=useRef(0);
  const recorder=useRef<MediaRecorder|null>(null);
  const controller=useRef<AbortController|null>(null);
  const stopSpeech=useRef<(() => void) | null>(null);
  const history=useRef<TranscriptTurn[]>([]);
  const timer=useRef<number|undefined>(undefined);

  useEffect(()=>{
    active.current=enabled;
    setPhase('idle');
    return ()=>{
      active.current=false;
      generation.current++;
      controller.current?.abort();
      window.clearTimeout(timer.current);
      const rec=recorder.current;
      if(rec) {
        rec.onstop=null;
        if(rec.state!=='inactive')rec.stop();
        rec.stream.getTracks().forEach(track=>track.stop());
        recorder.current=null;
      }
      stopSpeech.current?.();
      stopSpeech.current=null;
    };
  },[enabled,id]);

  function speak(text:string) {
    stopSpeech.current?.();
    stopSpeech.current = playNaturalSpeech({
      interviewId: id,
      provider: 'groq',
      language,
      text,
      onEnd: () => { stopSpeech.current = null; },
      onError: () => { stopSpeech.current = null; },
    });
  }

  async function send(blob?:Blob) {
    if(!active.current||controller.current)return;
    const request=new AbortController();
    controller.current=request;
    setPhase('sending');
    setError('');
    try {
      const form=new FormData();
      if(blob){
        form.set('audio',blob,blob.type.includes('mp4')?'answer.mp4':'answer.webm');
        form.set('consent','true');
        form.set('question',question);
        if(history.current.length) form.set('history',JSON.stringify(history.current.slice(-8)));
      }
      const reply=await interviewRequest<Reply>('/interviews/'+id+'/groq-turn','POST',form,request.signal);
      if(request.signal.aborted)return;
      const nextHistory=[...history.current];
      if(reply.answer) nextHistory.push({speaker:'candidate',text:reply.answer.slice(0,1500)});
      if(reply.question) nextHistory.push({speaker:'interviewer',text:reply.question.slice(0,1500)});
      history.current=nextHistory.slice(-10);
      if(review){
        if(reply.answer)onTranscript({speaker:'candidate',text:reply.answer});
        onTranscript({speaker:'interviewer',text:reply.question});
      }
      setAnswer(reply.answer);
      setQuestion(reply.question);
      speak(reply.question);
    } catch(e) {
      if(!request.signal.aborted)setError(e instanceof Error?e.message:'Voice turn failed. Try again.');
    } finally {
      if(controller.current===request)controller.current=null;
      if(!request.signal.aborted)setPhase('idle');
    }
  }

  async function record() {
    if(!active.current||recorder.current||phase!=='idle')return;
    const attempt=++generation.current;
    let stream:MediaStream|undefined;
    setError('');
    setPhase('opening');
    try {
      const mime=typeof MediaRecorder!=='undefined' && ['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
      if(!mime)throw new Error('This browser cannot record a supported audio format.');
      stopSpeech.current?.();
      stopSpeech.current=null;
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!active.current||generation.current!==attempt){stream.getTracks().forEach(t=>t.stop());return;}
      const rec=new MediaRecorder(stream,{mimeType:mime,audioBitsPerSecond:32000});
      recorder.current=rec;
      const chunks:Blob[]=[];
      rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      rec.onerror=()=>{rec.onstop=null;window.clearTimeout(timer.current);rec.stream.getTracks().forEach(t=>t.stop());recorder.current=null;setPhase('idle');setError('Recording interrupted. Try again.');};
      rec.onstop=()=>{
        window.clearTimeout(timer.current);
        rec.stream.getTracks().forEach(t=>t.stop());
        recorder.current=null;
        if(!active.current||generation.current!==attempt)return;
        const blob=new Blob(chunks,{type:mime});
        if(!blob.size||blob.size>1000000){setPhase('idle');setError('Record a shorter answer and try again.');return;}
        void send(blob);
      };
      rec.start();
      setPhase('recording');
      timer.current=window.setTimeout(()=>{if(rec.state==='recording')rec.stop();},60000);
    }catch(e){
      stream?.getTracks().forEach(t=>t.stop());
      recorder.current=null;
      if(active.current&&generation.current===attempt){setError(e instanceof Error?e.message:'Microphone unavailable.');setPhase('idle');}
    }
  }

  return <div className="mt-4 space-y-3">
    {!question&&<label className="flex items-start gap-2 text-xs"><input type="checkbox" disabled={phase!=='idle'} checked={review} onChange={e=>setReview(e.target.checked)}/> Keep this conversation in page memory for optional feedback.</label>}
    {question&&<p aria-live="polite" className="rounded-lg border border-line p-3 text-sm">{question}</p>}
    {answer&&<details className="text-xs"><summary>Last answer transcript</summary><p>{answer}</p></details>}
    {question&&<p className="text-xs">Recording sends your answer to Groq for transcription when you select Answer complete or after 60 seconds. The app discards the audio.</p>}
    {phase==='recording'
      ?<Button type="button" onClick={()=>recorder.current?.stop()}>Answer complete</Button>
      :<Button type="button" variant="primary" disabled={!enabled} pending={phase!=='idle'} onClick={()=>question?void record():void send()}>{phase==='sending'?'Preparing next question…':phase==='opening'?'Opening microphone…':question?'Record and send answer':'Start discussion'}</Button>}
    {error&&<p role="alert" className="text-sm">{error}</p>}
  </div>;
}
