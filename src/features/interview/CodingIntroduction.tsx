import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../../components/ui/Button';
import { PromptView } from '../../components/ui/PromptView';
import { pickBrowserVoice, playNaturalSpeech, toSpokenIntro } from './speech';
import type { Interview } from './api';

type Props = {
  interviewId: string;
  provider?: Interview['selection']['provider'];
  question: NonNullable<Interview['question']>;
  language: Interview['selection']['language'];
  remaining: string;
  busy: boolean;
  error: string;
  onBegin: () => void;
  onExit: () => void;
  dialog: ReactNode;
};

export function CodingIntroduction({interviewId, provider, question, language, remaining, busy, error, onBegin, onExit, dialog}: Props) {
  const [hasSpeech, setHasSpeech] = useState(provider === 'groq' && language === 'english');
  const [speaking, setSpeaking] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const synth = window.speechSynthesis;
    const refresh = () => {
      const browserReady = !!synth && !!pickBrowserVoice(synth.getVoices(), language);
      setHasSpeech((provider === 'groq' && language === 'english') || browserReady);
    };
    refresh();
    synth?.addEventListener('voiceschanged', refresh);
    return () => {
      synth?.removeEventListener('voiceschanged', refresh);
      stopRef.current?.();
      stopRef.current = null;
    };
  }, [language, provider]);

  function readAloud() {
    if (speaking) {
      stopRef.current?.();
      stopRef.current = null;
      setSpeaking(false);
      return;
    }
    setAudioError(false);
    setSpeaking(true);
    stopRef.current = playNaturalSpeech({
      interviewId,
      provider,
      language,
      text: toSpokenIntro(question.title, question.prompt),
      onEnd: () => { stopRef.current = null; setSpeaking(false); },
      onError: () => { stopRef.current = null; setSpeaking(false); setAudioError(true); },
    });
  }

  return <main className="brand-canvas grid min-h-dvh place-items-center p-4">
    <section className="brand-glass w-full max-w-2xl space-y-5 rounded-2xl p-6 sm:p-8">
      <div className="flex flex-wrap justify-between gap-2 text-sm text-muted">
        <span>Interview introduction</span><span className="tabular-nums">Time to begin · {remaining}</span>
      </div>
      <h1 className="text-2xl font-semibold">{question.title}</h1>
      <PromptView text={question.prompt} />
      <p className="text-sm text-muted">Select Start coding before the introduction ends to start your coding timer.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" pending={busy} onClick={onBegin}>Start coding</Button>
        {hasSpeech && <Button onClick={readAloud}>{speaking ? 'Stop reading' : 'Listen to task'}</Button>}
        <Button disabled={busy} onClick={onExit}>End interview</Button>
      </div>
      {audioError && <p role="status">Audio playback stopped. You can read the task above.</p>}
      {error && <p role="alert">{error}</p>}
    </section>
    {dialog}
  </main>;
}
