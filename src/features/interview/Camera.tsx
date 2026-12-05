import { useEffect,useRef,useState } from 'react';
import { Video,VideoOff } from 'lucide-react';
import { Button } from '../../components/ui/Button';
export function Camera(){
 const video=useRef<HTMLVideoElement>(null);const stream=useRef<MediaStream|null>(null);const mounted=useRef(false);const [on,setOn]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;};},[]);
 async function toggle(){if(busy)return;if(stream.current){stream.current.getTracks().forEach(t=>t.stop());stream.current=null;if(video.current)video.current.srcObject=null;setOn(false);return;}
 setBusy(true);setError('');try{const media=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:360}},audio:false});if(!mounted.current){media.getTracks().forEach(t=>t.stop());return;}stream.current=media;for(const track of media.getTracks())track.addEventListener('ended',()=>{if(mounted.current&&stream.current===media){media.getTracks().forEach(t=>t.stop());stream.current=null;if(video.current)video.current.srcObject=null;setOn(false);setError('Camera disconnected. Turn it on again to reconnect.');}});if(video.current)video.current.srcObject=media;setOn(true);}
 catch{if(mounted.current)setError('Camera unavailable or permission denied.');}finally{if(mounted.current)setBusy(false);}}
 return <section className="brand-glass rounded-2xl p-4"><div className="relative aspect-video overflow-hidden rounded-xl bg-[#101021]"><video ref={video} autoPlay muted playsInline className={'h-full w-full object-cover '+(on?'':'invisible')} style={{transform:'scaleX(-1)'}}/>{!on&&<div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-violet-200"><VideoOff size={28}/><span className="text-xs">Camera off</span></div>}</div>
 <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-muted">Local preview only</span><Button pending={busy} aria-pressed={on} onClick={()=>void toggle()}>{on?<VideoOff size={16}/>:<Video size={16}/>} {on?'Turn off':'Turn on'}</Button></div>{error&&<p role="alert" className="mt-2 text-xs text-red-600 dark:text-red-300">{error}</p>}</section>;
}
