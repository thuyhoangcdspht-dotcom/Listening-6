import React, { useState } from 'react';
import { PREBUILT_VOICES } from '../types';
import {
  Sliders,
  Volume2,
  Sparkles,
  Play,
  Pause,
  Download,
  Loader2,
  Users,
  User,
  Copy,
  Check,
  RotateCcw,
  AudioWaveform
} from 'lucide-react';
import { fetchTtsAudio } from '../services/ttsService';

export const TtsStudio: React.FC = () => {
  const [text, setText] = useState<string>(
    `A: Good morning! Welcome to the Cambridge English Language Center.\nB: Thank you! I would like to inquire about the upcoming listening and speaking workshops next month.`
  );
  const [mode, setMode] = useState<'single' | 'multi'>('multi');
  const [singleVoice, setSingleVoice] = useState<string>('Kore');
  const [speakerA, setSpeakerA] = useState<{ speaker: string; voice: string }>({
    speaker: 'A',
    voice: 'Fenrir',
  });
  const [speakerB, setSpeakerB] = useState<{ speaker: string; voice: string }>({
    speaker: 'B',
    voice: 'Kore',
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [audioRef] = useState<HTMLAudioElement>(new Audio());

  const handleGenerateTts = async () => {
    if (!text.trim()) return;
    setIsLoading(true);
    setError(null);
    setAudioUrl(null);
    setIsPlaying(false);

    try {
      const url = await fetchTtsAudio({
        text,
        mode,
        voice: mode === 'single' ? singleVoice : undefined,
        speakers: mode === 'multi' ? [speakerA, speakerB] : undefined,
      });

      setAudioUrl(url);
      audioRef.src = url;
      audioRef.onended = () => setIsPlaying(false);
      audioRef.onerror = () => setIsPlaying(false);
      await audioRef.play();
      setIsPlaying(true);
    } catch (err: any) {
      console.error('Studio TTS error:', err);
      setError(err.message || 'Speech synthesis failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const togglePlayPause = () => {
    if (!audioUrl) return;
    if (isPlaying) {
      audioRef.pause();
      setIsPlaying(false);
    } else {
      audioRef.play();
      setIsPlaying(true);
    }
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadTemplate = (templateType: string) => {
    if (templateType === 'ielts') {
      setMode('multi');
      setText(
        `A: Excuse me, how many students are going on the school trip?\nB: Well, thirty students signed up at first, but five of them couldn't come because they were sick. So only twenty-five will go in the end.`
      );
    } else if (templateType === 'announcement') {
      setMode('single');
      setSingleVoice('Zephyr');
      setText(
        `Attention passengers on platform 4. The 08:45 express train to London King's Cross is delayed by approximately 15 minutes due to signaling adjustments.`
      );
    } else if (templateType === 'dialogue') {
      setMode('multi');
      setText(
        `A: Hi Sarah, are you going to the library this afternoon?\nB: I was planning to go at two, but my tutorial was moved to three thirty, so I'll head over around four instead.`
      );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-7 text-white shadow-xl max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl font-bold text-slate-100">Gemini 3.1 Flash Text-To-Speech Studio</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Convert any custom English text or dialogue into natural speech using Gemini 3.1 Flash TTS.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => loadTemplate('ielts')}
            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 rounded-lg border border-slate-700 transition-colors"
          >
            Load IELTS Sample
          </button>
          <button
            onClick={() => loadTemplate('announcement')}
            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 rounded-lg border border-slate-700 transition-colors"
          >
            Announcement
          </button>
        </div>
      </div>

      {/* Mode & Voice Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        {/* Mode Selector */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
          <label className="text-xs font-bold text-slate-300 mb-2 block flex items-center gap-1.5">
            <Users className="w-4 h-4 text-indigo-400" /> Voice Synthesis Mode
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setMode('single')}
              className={`p-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                mode === 'single'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              <User className="w-4 h-4" /> Single Narrator
            </button>
            <button
              onClick={() => setMode('multi')}
              className={`p-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                mode === 'multi'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-4 h-4" /> Multi-Speaker Dialogue
            </button>
          </div>
        </div>

        {/* Voice Selectors */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
          {mode === 'single' ? (
            <div>
              <label className="text-xs font-bold text-slate-300 mb-2 block">
                Select Voice Character
              </label>
              <select
                value={singleVoice}
                onChange={(e) => setSingleVoice(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-medium text-slate-100 outline-none focus:border-indigo-500"
              >
                {PREBUILT_VOICES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.gender}) - {v.description}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-bold text-indigo-300 mb-1 block">
                  Speaker A Voice
                </label>
                <select
                  value={speakerA.voice}
                  onChange={(e) => setSpeakerA({ ...speakerA, voice: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                >
                  {PREBUILT_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.gender})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-bold text-violet-300 mb-1 block">
                  Speaker B Voice
                </label>
                <select
                  value={speakerB.voice}
                  onChange={(e) => setSpeakerB({ ...speakerB, voice: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                >
                  {PREBUILT_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.gender})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input TextArea */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold text-slate-300">Text Prompt to Synthesize</label>
          <button
            onClick={handleCopyText}
            className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Text'}</span>
          </button>
        </div>
        <textarea
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your conversation here..."
          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm font-sans text-slate-100 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all leading-relaxed"
        />
        <p className="text-[11px] text-slate-500 mt-1">
          {mode === 'multi' ? 'Format dialogue with A: and B: prefixes for seamless multi-speaker synthesis.' : 'Enter standard text for continuous single-speaker narration.'}
        </p>
      </div>

      {/* Action Button */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={handleGenerateTts}
          disabled={isLoading || !text.trim()}
          className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 text-white font-semibold text-sm rounded-xl transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2 active:scale-95"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Synthesizing with Gemini TTS...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Generate Audio (Gemini 3.1 Flash TTS)</span>
            </>
          )}
        </button>

        {audioUrl && (
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlayPause}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl flex items-center gap-2 border border-slate-700 transition-all"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current text-indigo-400" /> : <Play className="w-4 h-4 fill-current text-indigo-400" />}
              <span>{isPlaying ? 'Pause Audio' : 'Replay Audio'}</span>
            </button>

            <a
              href={audioUrl}
              download="listening-tts-speech.wav"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download WAV</span>
            </a>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl">
          {error}
        </div>
      )}
    </div>
  );
};
