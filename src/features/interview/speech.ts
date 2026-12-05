import type { Selection } from './api';

export function toSpokenText(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-*]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function toSpokenIntro(title: string, prompt: string): string {
  const withoutCode = prompt.replace(/```[\s\S]*?```/g, ' ');
  const firstSection = withoutCode.split(/\n\s*(?:#{1,4}\s|\*\*[A-Z])/)[0] ?? withoutCode;
  const clean = toSpokenText(firstSection);
  const intro = clean || title;
  return intro.length > 480 ? intro.slice(0, 477).replace(/\s+\S*$/, '') + '...' : intro;
}

export function pickBrowserVoice(voices: SpeechSynthesisVoice[], language: Selection['language']) {
  const prefix = language === 'english' ? 'en' : 'hi';
  const matching = voices.filter(v => v.lang.toLowerCase().startsWith(prefix));
  const pool = matching.length ? matching : voices.filter(v => v.lang.toLowerCase().startsWith('en'));
  return (
    pool.find(v => /natural|neural|online/i.test(v.name)) ??
    pool.find(v => /google/i.test(v.name)) ??
    pool.find(v => !v.localService) ??
    pool[0]
  );
}

export function startBrowserSpeech(
  text: string,
  language: Selection['language'],
  onEnd: () => void,
  onError: () => void,
): () => void {
  const synth = window.speechSynthesis;
  const clean = toSpokenText(text);
  if (!synth || !clean) {
    onError();
    return () => {};
  }
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(clean);
  const voice = pickBrowserVoice(synth.getVoices(), language);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = language === 'english' ? 'en-US' : 'hi-IN';
  }
  utterance.rate = 0.98;
  utterance.onend = onEnd;
  utterance.onerror = event => {
    if (event.error === 'canceled' || event.error === 'interrupted') onEnd();
    else onError();
  };
  synth.speak(utterance);
  return () => synth.cancel();
}

export function playNaturalSpeech(options: {
  interviewId: string;
  provider?: Selection['provider'];
  language: Selection['language'];
  text: string;
  onEnd: () => void;
  onError: () => void;
}): () => void {
  const clean = toSpokenText(options.text);
  if (!clean) {
    options.onError();
    return () => {};
  }

  let stopped = false;
  const abort = new AbortController();
  let audio: HTMLAudioElement | null = null;
  let objectUrl = '';
  let cancelFallback: (() => void) | null = null;

  const stop = () => {
    stopped = true;
    abort.abort();
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio = null;
    }
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = '';
    }
    cancelFallback?.();
  };

  if (options.provider === 'groq' && options.language === 'english') {
    const url = new URL(
      '/api/v1/interviews/' + options.interviewId + '/groq-speak',
      import.meta.env.VITE_API_URL || window.location.origin,
    );
    void fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: clean.slice(0, 580) }),
      signal: AbortSignal.any([abort.signal, AbortSignal.timeout(15000)]),
    })
      .then(async res => {
        if (!res.ok) throw new Error('TTS unavailable');
        return await res.blob();
      })
      .then(blob => {
        if (stopped) return;
        objectUrl = URL.createObjectURL(blob);
        audio = new Audio(objectUrl);
        audio.onended = () => {
          stop();
          options.onEnd();
        };
        audio.onerror = () => {
          if (stopped) return;
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          objectUrl = '';
          audio = null;
          cancelFallback = startBrowserSpeech(clean, options.language, options.onEnd, options.onError);
        };
        return audio.play();
      })
      .catch(() => {
        if (stopped) return;
        cancelFallback = startBrowserSpeech(clean, options.language, options.onEnd, options.onError);
      });
    return stop;
  }

  cancelFallback = startBrowserSpeech(clean, options.language, options.onEnd, options.onError);
  return stop;
}
