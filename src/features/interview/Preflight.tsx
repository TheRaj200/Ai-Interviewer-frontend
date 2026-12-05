import {useEffect,useRef,useState} from 'react';
import {Button} from '../../components/ui/Button';
import {CheckCircle2,Video,Mic,Volume2} from 'lucide-react';
import { credentialPath, providerName, type Provider } from './ProviderPicker';
import {checkInputs} from './device-check';
import {interviewRequest} from './api';

export type Readiness={devices:boolean;gemini:boolean;speaker:boolean};
export function Preflight({value,onChange,disabled,provider}:{provider:Provider;value:Readiness;onChange:(v:Partial<Readiness>)=>void;disabled:boolean}){
 const attempt=useRef(0);const [checking,setChecking]=useState('');const [deviceError,setDeviceError]=useState('');
 const video=useRef<HTMLVideoElement>(null);const stream=useRef<MediaStream|null>(null);const context=useRef<AudioContext|null>(null);const alive=useRef(false);const frame=useRef(0);
 const [busy,setBusy]=useState<'devices'|'gemini'|null>(null);const [level,setLevel]=useState(0);const [error,setError]=useState('');const [preview,setPreview]=useState(false);const [heard,setHeard]=useState(false);
 function cleanup(){attempt.current++;cancelAnimationFrame(frame.current);stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;if(video.current)video.current.srcObject=null;const audio=context.current;context.current=null;if(audio)void audio.close().catch(()=>{});}
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;cleanup();};},[]);
 async function testDevices(){
  if(busy||disabled)return;cleanup();onChange({devices:false,speaker:false});setHeard(false);setPreview(false);setDeviceError('');setBusy('devices');
  const id=attempt.current;const current=()=>alive.current&&attempt.current===id;
  try{
   if(!navigator.mediaDevices?.getUserMedia||!window.AudioContext)throw new Error('Device testing is unavailable in this browser. Open this page in Chrome or Edge and retry.');
   const media=new MediaStream();stream.current=media;
   const audio=new AudioContext();context.current=audio;
   const resumed=audio.resume().then(()=>true,()=>false);
   if(!await checkInputs(navigator.mediaDevices,media,current,input=>setChecking('Checking '+input+'…')))return;
   setChecking('Starting preview…');
   if(!await resumed)throw new Error('Audio output is blocked. Enable sound and retry.');
   if(!current())return;
   if(provider==='groq' && (typeof MediaRecorder==='undefined' || !['audio/webm;codecs=opus','audio/webm','audio/mp4'].some(type=>MediaRecorder.isTypeSupported(type))))throw new Error('Use a browser that supports WebM or MP4 microphone recording for Groq voice turns.');
   if(provider==='gemini'&&!audio.audioWorklet)throw new Error('AudioWorklet is not supported in this browser.');
   if(video.current){video.current.srcObject=media;await video.current.play();}
   if(!alive.current||stream.current!==media)return;
   const analyser=audio.createAnalyser();analyser.fftSize=512;audio.createMediaStreamSource(media).connect(analyser);const buffer=new Float32Array(analyser.fftSize);
   function measure(){if(!alive.current||stream.current!==media)return;analyser.getFloatTimeDomainData(buffer);setLevel(Math.min(100,Math.round(Math.sqrt(buffer.reduce((sum,x)=>sum+x*x,0)/buffer.length)*350)));frame.current=requestAnimationFrame(measure);}
   for(const track of media.getTracks())track.addEventListener('ended',()=>{if(alive.current&&stream.current===media){cleanup();setPreview(false);onChange({devices:false,speaker:false});setDeviceError('Device disconnected. Test again.');}});
   measure();setPreview(true);
  }catch(e){if(current()){cleanup();setPreview(false);setBusy(null);setDeviceError(e instanceof Error&&e.name==='Error'?e.message:'Device preview could not start. Enable audio and video playback and retry.');}}finally{if(current())setBusy(null);}
 }
 async function playTone(){
  try{const audio=context.current;if(!audio)return;await audio.resume();const tone=audio.createOscillator();const gain=audio.createGain();gain.gain.value=.08;tone.frequency.value=440;tone.connect(gain);gain.connect(audio.destination);tone.start();tone.stop(audio.currentTime+.35);setHeard(true);}catch{setDeviceError('Speaker test failed. Check audio output.');}
 }
 function finishDevices(){if(!stream.current||!heard)return;cleanup();setPreview(false);setLevel(0);onChange({devices:true,speaker:true});}
 async function testGemini(){if(busy||disabled)return;setBusy('gemini');setError('');onChange({gemini:false});try{await interviewRequest(credentialPath(provider)+'/validate?generation=1','POST');if(alive.current)onChange({gemini:true});}catch(e){if(alive.current)setError(e instanceof Error?e.message:'Provider validation failed.');}finally{if(alive.current)setBusy(null);}}
 return <section className="space-y-4 rounded-xl border border-line p-4"><h2 className="text-lg font-semibold">Readiness checks</h2><p className="text-sm text-muted">Complete these checks before starting the interview timer. Camera and microphone test data remain on your device.</p>
 <div className="grid gap-3 md:grid-cols-2"><div className="space-y-3 rounded-lg border border-line p-3"><div className="flex items-center gap-2"><Video size={18}/><span className="font-medium">Camera and microphone</span>{value.devices&&<CheckCircle2 size={18} className="accent-indigo"/>}</div><video ref={video} muted autoPlay playsInline className={preview?'aspect-video w-full rounded-lg object-cover':'hidden'} style={{transform:'scaleX(-1)'}}/>
 {preview&&<><p className="flex items-center gap-2 text-xs"><Mic size={15}/> Speak to check microphone level</p><meter min={0} max={100} value={level} className="w-full" aria-label="Microphone level"/><Button type="button" disabled={disabled} onClick={()=>void playTone()}><Volume2 size={16}/> Play test sound</Button><Button type="button" disabled={!heard||disabled} onClick={finishDevices}>I can see, speak and hear</Button><Button type="button" onClick={()=>{cleanup();setPreview(false);onChange({devices:false,speaker:false});}}>Cancel test</Button></>}
 <Button type="button" disabled={disabled||!!busy||preview} pending={busy==='devices'} onClick={()=>void testDevices()}>{busy==='devices'?checking:value.devices?'Retest devices':'Test devices'}</Button>{busy==='devices'&&<Button type="button" onClick={()=>{cleanup();setBusy(null);}}>Cancel test</Button>}{deviceError&&<div role="alert" className="space-y-1 text-sm"><p className="text-red-700 dark:text-red-300">{deviceError}</p><p className="text-muted">Using an in-app browser? Open this interview setup URL in Chrome or Edge to test your devices.</p></div>}<p className="text-xs text-muted">Preview stops after confirmation. Room permissions are requested again when needed.</p></div>
 <div className="space-y-3 rounded-lg border border-line p-3"><div className="flex items-center gap-2 font-medium">{providerName(provider)} model access {value.gemini&&<CheckCircle2 size={18} className="accent-indigo"/>}</div><p className="text-xs text-muted">Sends a short text request to the interview model using your saved key. This uses {providerName(provider)} quota. Voice is checked separately when you connect.</p><Button type="button" disabled={disabled||!!busy} pending={busy==='gemini'} onClick={()=>void testGemini()}>{(value.gemini?'Retest ':'Verify ')+providerName(provider)}</Button></div></div>
 {error&&<p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}</section>;
}
