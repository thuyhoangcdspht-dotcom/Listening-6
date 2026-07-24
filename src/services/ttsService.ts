export interface TtsRequest {
  text: string;
  mode?: 'single' | 'multi';
  voice?: string;
  speakers?: { speaker: string; voice: string }[];
}

const ttsCache = new Map<string, string>();
const fallbackSpeechMap = new Map<string, { text: string; isMulti: boolean }>();

// Attach global media play event listener to drive SpeechSynthesis for fallbacks
if (typeof window !== 'undefined') {
  window.addEventListener('play', (e) => {
    const target = e.target as HTMLAudioElement;
    if (target && target.src) {
      const fallback = fallbackSpeechMap.get(target.src);
      if (fallback) {
        speakWithBrowserTts(fallback.text, fallback.isMulti);
      }
    }
  }, true);

  window.addEventListener('pause', (e) => {
    const target = e.target as HTMLAudioElement;
    if (target && target.src && fallbackSpeechMap.has(target.src)) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.pause();
      }
    }
  }, true);

  window.addEventListener('ended', (e) => {
    const target = e.target as HTMLAudioElement;
    if (target && target.src && fallbackSpeechMap.has(target.src)) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }, true);

  // Pre-load voices on browser ready
  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => {
      window.speechSynthesis.getVoices();
    };
  }
}

export function speakWithBrowserTts(text: string, isMulti: boolean = false) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();

  const cleanLines = text.split('\n').map((s) => s.trim()).filter(Boolean);
  const voices = window.speechSynthesis.getVoices();
  const englishVoices = voices.filter((v) => v.lang.startsWith('en'));

  const maleVoice =
    englishVoices.find((v) => /male|david|george|alex|daniel/i.test(v.name)) ||
    englishVoices[0];
  const femaleVoice =
    englishVoices.find((v) => /female|zira|susan|hazel|samantha|victoria|kore/i.test(v.name)) ||
    englishVoices[1] ||
    englishVoices[0];

  if (isMulti && cleanLines.length > 0) {
    cleanLines.forEach((line) => {
      const isSpeaker2 = /^(speaker 2|b:)/i.test(line);
      const spokenText = line.replace(/^(speaker \d:|speaker [a-z]:|[a-z]:)\s*/i, '');
      const utterance = new SpeechSynthesisUtterance(spokenText);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      if (isSpeaker2) {
        if (femaleVoice) utterance.voice = femaleVoice;
        utterance.pitch = 1.25; // Female voice tone (Speaker 2)
      } else {
        if (maleVoice) utterance.voice = maleVoice;
        utterance.pitch = 0.85; // Male voice tone (Speaker 1)
      }
      window.speechSynthesis.speak(utterance);
    });
  } else {
    const spokenText = text.replace(/^(speaker \d:|speaker [a-z]:|[a-z]:)\s*/i, '');
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }
}

function generateSilentWavDataUrl(durationSeconds: number): string {
  const sampleRate = 22050;
  const numSamples = Math.floor(sampleRate * Math.max(2, durationSeconds));
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return 'data:audio/wav;base64,' + btoa(binary);
}

export async function fetchTtsAudio(req: TtsRequest): Promise<string> {
  const cacheKey = JSON.stringify(req);
  if (ttsCache.has(cacheKey)) {
    return ttsCache.get(cacheKey)!;
  }

  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.audioDataUrl) {
        ttsCache.set(cacheKey, data.audioDataUrl);
        return data.audioDataUrl;
      }
    }
  } catch (err) {
    console.warn('Gemini TTS endpoint failed, activating Web Speech fallback:', err);
  }

  // Graceful Fallback if Gemini TTS rate limits (429) or fails:
  const wordCount = req.text.trim().split(/\s+/).length;
  const estimatedSeconds = Math.max(3, Math.ceil((wordCount / 130) * 60));
  const fallbackUrl = generateSilentWavDataUrl(estimatedSeconds);

  fallbackSpeechMap.set(fallbackUrl, {
    text: req.text,
    isMulti: req.mode === 'multi',
  });

  ttsCache.set(cacheKey, fallbackUrl);
  return fallbackUrl;
}
