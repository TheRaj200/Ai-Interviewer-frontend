import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '../../components/ui/Button';
import type { Interview } from './api';

type Props = {
  question: NonNullable<Interview['question']>;
  language: Interview['selection']['language'];
  remaining: string;
  busy: boolean;
  error: string;
  onBegin: () => void;
  onExit: () => void;
  dialog: ReactNode;
};

export function CodingIntroduction({question, language, remaining, busy, error, onBegin, onExit, dialog}: Props) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice>();
  const [speaking, setSpeaking] = useState(false);
  const [audioError, setAudioError] = useState(false);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const prefix = language === 'english' ? 'en' : 'hi';
    const refresh = () => setVoice(synth.getVoices().find(v => v.localService && v.lang.split('-')[0] === prefix));
    refresh();
    synth.addEventListener('voiceschanged', refresh);
    return () => {
      synth.removeEventListener('voiceschanged', refresh);
      synth.cancel();
    };
  }, [language]);

  function readAloud() {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    if (!voice) return;
    const speech = new SpeechSynthesisUtterance(question.prompt);
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.onend = () => setSpeaking(false);
    speech.onerror = event => {
      setSpeaking(false);
      setAudioError(event.error !== 'canceled' && event.error !== 'interrupted');
    };
    setAudioError(false);
    setSpeaking(true);
    synth.speak(speech);
  }

  return <main className="brand-canvas grid min-h-dvh place-items-center p-4">
    <section className="brand-glass w-full max-w-2xl space-y-5 rounded-2xl p-6 sm:p-8">
      <div className="flex flex-wrap justify-between gap-2 text-sm text-muted">
        <span>Interview introduction</span><span className="tabular-nums">Time to begin · {remaining}</span>
      </div>
      <h1 className="text-2xl font-semibold">{question.title}</h1>
      <p className="whitespace-pre-wrap break-words leading-relaxed">{question.prompt}</p>
      <p className="text-sm text-muted">Select Start coding before the introduction ends to start your coding timer.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" pending={busy} onClick={onBegin}>Start coding</Button>
        {voice && <Button onClick={readAloud}>{speaking ? 'Stop reading' : 'Listen to task'}</Button>}
        <Button disabled={busy} onClick={onExit}>End interview</Button>
      </div>
      {audioError && <p role="status">Audio playback stopped. You can read the task above.</p>}
      {error && <p role="alert">{error}</p>}
    </section>
    {dialog}
  </main>;
}
