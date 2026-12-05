import { useEffect,useRef,useState } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import type { Session } from '@google/genai';
import { Mic,MicOff,AudioLines,Radio,WifiOff } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import type {TranscriptTurn} from './api';
import { interviewRequest } from './api';

type Grant={token:string;model:string;expireTime:string;newSessionExpireTime:string};
type Resources={context:AudioContext;stream?:MediaStream;session?:Session;node?:AudioWorkletNode;sources:Set<AudioBufferSourceNode>;next:number;closed:boolean;muted:boolean;abort:AbortController;expiry?:number;turnTimer?:number};
function clearPlayback(r:Resources){for(const source of r.sources){try{source.stop();}catch{}}r.sources.clear();r.next=r.context.currentTime;}
function dispose(r:Resources){if(r.closed)return;r.closed=true;r.abort.abort();if(r.turnTimer!==undefined)window.clearTimeout(r.turnTimer);if(r.node)r.node.port.onmessage=null;if(r.expiry!==undefined)window.clearTimeout(r.expiry);clearPlayback(r);r.node?.disconnect();r.stream?.getTracks().forEach(t=>t.stop());try{r.session?.close();}catch{}void r.context.close().catch(()=>{});}
function encode(buffer:ArrayBuffer){const bytes=new Uint8Array(buffer);let value='';for(const byte of bytes)value+=String.fromCharCode(byte);return btoa(value);}
function play(r:Resources,data:string,mime:string){
 if(r.closed)return;
 const rate=Number(/rate=(\d+)/.exec(mime)?.[1]??24000);
 if(!Number.isFinite(rate)||rate<8000||rate>48000||data.length>1000000)return;
 const raw=atob(data);const count=Math.floor(raw.length/2);if(!count)return;
 const buffer=r.context.createBuffer(1,count,rate);const samples=buffer.getChannelData(0);
 for(let i=0;i<count;i++){const n=raw.charCodeAt(i*2)|(raw.charCodeAt(i*2+1)<<8);samples[i]=(n>=32768?n-65536:n)/32768;}
 if(r.next-r.context.currentTime>20)clearPlayback(r);
 const source=r.context.createBufferSource();source.buffer=buffer;source.connect(r.context.destination);
 r.next=Math.max(r.next,r.context.currentTime+0.025);r.sources.add(source);source.onended=()=>r.sources.delete(source);source.start(r.next);r.next+=buffer.duration;
}
export function Voice({id,enabled,followup=false,transcription,onTranscript,onConnect}:{id:string;enabled:boolean;followup?:boolean;transcription:boolean;onTranscript:(turn:TranscriptTurn)=>void;onConnect:()=>void}){
 const resource=useRef<Resources|null>(null);const alive=useRef(false);const connectedBefore=useRef(false);const retryAt=useRef(0);
 const [state,setState]=useState<'idle'|'connecting'|'listening'|'speaking'|'error'>('idle');const [error,setError]=useState('');const [muted,setMuted]=useState(false);const [retrySeconds,setRetrySeconds]=useState(0);
 function stop(){const r=resource.current;resource.current=null;if(r)dispose(r);if(alive.current){setState('idle');setMuted(false);}}
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;const r=resource.current;resource.current=null;if(r)dispose(r);};},[]);
 useEffect(()=>{const tick=()=>setRetrySeconds(Math.max(0,Math.ceil((retryAt.current-Date.now())/1000)));tick();const timer=window.setInterval(tick,1000);return()=>window.clearInterval(timer);},[]);
 useEffect(()=>{if(!enabled){const r=resource.current;resource.current=null;if(r)dispose(r);setState('idle');setMuted(false);}},[enabled]);
 async function connect(){
  if(!enabled||resource.current||Date.now()<retryAt.current)return;
  onConnect();setState('connecting');setError('');setMuted(false);
  let r:Resources|undefined;
  try{
   const context=new AudioContext();r={context,sources:new Set(),next:0,closed:false,muted:false,abort:new AbortController()};resource.current=r;
   const current=r;const valid=()=>alive.current&&resource.current===current&&!current.closed;
   const fail=(message:string)=>{if(!valid())return;resource.current=null;dispose(current);setError(message);setMuted(false);setState('error');};
   await context.resume();if(context.state!=='running')throw new Error('Audio output is blocked. Enable sound and try again.');
   const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
   if(!valid()){stream.getTracks().forEach(t=>t.stop());return;}current.stream=stream;for(const track of stream.getAudioTracks())track.addEventListener('ended',()=>fail('Microphone disconnected. Reconnect your device and retry.'));
   await context.audioWorklet.addModule('/pcm-capture.js');if(!valid())return;
   retryAt.current=Date.now()+60000;setRetrySeconds(60);
   const grant=await interviewRequest<Grant>('/interviews/'+id+'/live-token','POST',{transcription},current.abort.signal);if(!valid())return;
   const ai=new GoogleGenAI({apiKey:grant.token,httpOptions:{apiVersion:'v1alpha'}});
   const session=await ai.live.connect({model:grant.model,config:{responseModalities:[Modality.AUDIO],...(transcription?{inputAudioTranscription:{},outputAudioTranscription:{}}:{})},callbacks:{
     onopen:()=>{},
     onmessage:(message)=>{if(!valid())return;try{
       const content=message.serverContent;if(transcription){const input=content?.inputTranscription?.text;const output=content?.outputTranscription?.text;if(input)onTranscript({speaker:'candidate',text:input});if(output)onTranscript({speaker:'interviewer',text:output});}if(content?.interrupted){clearPlayback(current);setState('listening');}
       for(const part of content?.modelTurn?.parts??[]){const audio=part.inlineData;if(audio?.data&&audio.mimeType?.startsWith('audio/pcm')){play(current,audio.data,audio.mimeType);setState('speaking');}}
       if(content?.turnComplete){if(current.turnTimer!==undefined)window.clearTimeout(current.turnTimer);const delay=Math.max(0,(current.next-context.currentTime)*1000);current.turnTimer=window.setTimeout(()=>{if(valid())setState('listening');},delay+100);}
     }catch{fail('Audio playback failed. Reconnect to continue.');}},
     onerror:()=>fail('Voice connection failed. Check Gemini access and reconnect.'),
     onclose:()=>fail('Voice connection closed. Reconnect to continue.'),
   }});
   if(!valid()){session.close();return;}current.session=session;
   const node=new AudioWorkletNode(context,'pcm-capture');current.node=node;
   const source=context.createMediaStreamSource(stream);const silent=context.createGain();silent.gain.value=0;source.connect(node);node.connect(silent);silent.connect(context.destination);
   node.port.onmessage=(event:MessageEvent<ArrayBuffer>)=>{if(!valid()||current.muted)return;try{session.sendRealtimeInput({audio:{data:encode(event.data),mimeType:'audio/pcm;rate=16000'}});}catch{fail('Microphone stream interrupted.');}};
   session.sendRealtimeInput({text:connectedBefore.current?'The voice connection has restarted. Briefly acknowledge the interruption and ask me to recap my last answer.':followup?'Start the code explanation round with a brief greeting and one question about my locked solution.':'Greet me briefly and begin the interview by asking the supplied question.'});connectedBefore.current=true;
   current.expiry=window.setTimeout(()=>fail('Voice token expired.'),Math.max(0,Date.parse(grant.expireTime)-Date.now()));
   setState('listening');
  }catch(e){if(r&&resource.current!==r)return;if(r){resource.current=null;dispose(r);}if(alive.current){setError(e instanceof Error&&e.name==='Error'?e.message:'Unable to connect voice. Check microphone permission, Gemini Live configuration and quota.');setState('error');}}
 }
 function toggleMute(){const r=resource.current;if(!r?.session||r.closed)return;r.muted=!r.muted;r.stream?.getAudioTracks().forEach(t=>{t.enabled=!r.muted;});setMuted(r.muted);}
 const live=state==='listening'||state==='speaking';
 return <div className="mt-4 space-y-3">
 <div className="auth-preview-panel space-y-3 rounded-xl p-3"><p className="auth-preview-muted text-xs">{transcription?'Optional transcript feedback enabled for this connection.':'Transcript feedback disabled.'}</p>
 <p role="status" className="flex items-center gap-2 text-sm font-medium">{state==='speaking'?<AudioLines size={20}/>:state==='listening'?<Mic size={20}/>:state==='connecting'?<Radio size={20}/>:<WifiOff size={20}/>} {state==='speaking'?'AI speaking':state==='listening'?(muted?'Microphone muted':'Listening to you'):state==='connecting'?'Connecting voice…':'Voice disconnected'}</p>
 {live&&<div className="flex h-8 items-center justify-center gap-1" aria-hidden="true">{[10,20,14,28,18,25,12,22,10].map((h,i)=><span key={i} className={'w-1.5 rounded-full bg-violet-200 '+(state==='speaking'?'motion-safe:animate-pulse':'')} style={{height:state==='speaking'?h:8,animationDelay:i*70+'ms'}}/>)}</div>}
 <div className="flex flex-wrap gap-2">{resource.current?<><Button className="text-white" disabled={!live} aria-pressed={muted} onClick={toggleMute}>{muted?<MicOff size={17}/>:<Mic size={17}/>} {muted?'Unmute':'Mute mic'}</Button><Button className="text-white" onClick={stop}>Disconnect</Button></>:<Button variant="primary" disabled={!enabled||retrySeconds>0} pending={state==='connecting'} onClick={()=>void connect()}><Mic size={17}/> {retrySeconds>0?'Retry in '+retrySeconds+'s':connectedBefore.current?'Reconnect voice':'Connect voice'}</Button>}</div>
 {error&&<p role="alert" className="text-sm text-red-200">{error}</p>}
 {!live&&retrySeconds>0&&<p className="auth-preview-muted text-xs">Token issuance has a one-minute cooldown. The interview timer continues.</p>}
 </div>
 <p className="auth-preview-muted text-xs">Microphone audio is sent directly to Gemini when connected and unmuted. Reconnecting creates a new conversation; recap your last answer. No raw audio is stored by this application. With consent, transcript text is kept in this page temporarily for optional feedback.</p>
 </div>;
}
