import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Loader2,
  Zap,
  Radio,
  Sparkles,
  Headphones,
  Download
} from 'lucide-react';
import { fetchTtsAudio } from '../services/ttsService';

interface AudioPlayerBarProps {
  title: string;
  audioText: string;
  isMultiSpeaker?: boolean;
  speakers?: { speaker: string; voice: string }[];
  voice?: string;
  onQuestionJump?: (qNum: number) => void;
  activeQuestion?: number;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  title,
  audioText,
  isMultiSpeaker = true,
  speakers = [
    { speaker: 'Speaker 1', voice: 'Puck' },
    { speaker: 'Speaker 2', voice: 'Kore' },
  ],
  voice = 'Kore',
  onQuestionJump,
  activeQuestion,
}) => {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<number>(0.85);
  const [volume, setVolume] = useState<number>(1.0);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Generate TTS audio when audioText changes or user presses play
  const loadAudio = async (autoplay = false) => {
    if (!audioText) return;
    setIsLoading(true);
    setError(null);
    try {
      const url = await fetchTtsAudio({
        text: audioText,
        mode: isMultiSpeaker ? 'multi' : 'single',
        speakers: isMultiSpeaker ? speakers : undefined,
        voice: !isMultiSpeaker ? voice : undefined,
      });
      setAudioUrl(url);
      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.playbackRate = playbackRate;
        if (autoplay) {
          await audioRef.current.play();
          setIsPlaying(true);
        }
      }
    } catch (err: any) {
      console.error('Audio load error:', err);
      setError(err.message || 'Failed to generate audio');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Reset state when audio text changes
    setIsPlaying(false);
    setCurrentTime(0);
    setAudioUrl(null);
    setError(null);
  }, [audioText]);

  const togglePlay = async () => {
    if (!audioUrl) {
      await loadAudio(true);
      return;
    }

    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        try {
          await audioRef.current.play();
          setIsPlaying(true);
        } catch (err) {
          console.error('Playback error:', err);
        }
      }
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const handleRewind = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 5);
    }
  };

  const handleForward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.min(duration, audioRef.current.currentTime + 5);
    }
  };

  const changeRate = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
      if (val === 0) setIsMuted(true);
      else setIsMuted(false);
    }
  };

  const formatTime = (timeInSec: number) => {
    if (isNaN(timeInSec)) return '00:00';
    const minutes = Math.floor(timeInSec / 60);
    const seconds = Math.floor(timeInSec % 60);
    return `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-4 md:p-5 shadow-xl text-white my-4">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleTimeUpdate}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Title & Status */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="p-3 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-xl flex items-center justify-center">
            {isPlaying ? (
              <Radio className="w-5 h-5 text-indigo-400 animate-pulse" />
            ) : (
              <Headphones className="w-5 h-5 text-indigo-300" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-slate-100">{title}</h3>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1 font-mono">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                gemini-3.1-flash-tts-preview
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isLoading
                ? 'Synthesizing voice audio with Gemini TTS...'
                : audioUrl
                ? 'Audio ready • Click play to listen'
                : 'Press play to generate native speech'}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleRewind}
            disabled={!audioUrl || isLoading}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 transition-colors"
            title="Rewind 5s"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={togglePlay}
            disabled={isLoading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-sm flex items-center gap-2 shadow-md shadow-indigo-600/30 transition-all transform active:scale-95 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Generating...</span>
              </>
            ) : isPlaying ? (
              <>
                <Pause className="w-4 h-4 text-white fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 text-white fill-current" />
                <span>Play Audio</span>
              </>
            )}
          </button>

          <button
            onClick={handleForward}
            disabled={!audioUrl || isLoading}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 transition-colors"
            title="Forward 5s"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

        {/* Playback speed & Volume & Download */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          {audioUrl && (
            <a
              href={audioUrl}
              download={`${title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.wav`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 transition-all text-xs font-semibold"
              title="Download generated WAV audio file"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tải Audio</span>
            </a>
          )}

          {/* Speed selector */}
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
            {[0.75, 0.85, 1.0, 1.25, 1.5].map((rate) => (
              <button
                key={rate}
                onClick={() => changeRate(rate)}
                className={`px-2 py-1 text-[11px] font-semibold rounded ${
                  playbackRate === rate
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {rate === 0.85 ? '0.85x (Chậm)' : `${rate}x`}
              </button>
            ))}
          </div>

          {/* Mute / Volume */}
          <div className="hidden sm:flex items-center gap-2 text-slate-400">
            <button onClick={toggleMute} className="hover:text-white transition-colors">
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-16 accent-indigo-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>
        </div>

      </div>

      {/* Progress Bar & Time */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center gap-3">
        <span className="text-xs font-mono text-indigo-300 min-w-[42px]">
          {formatTime(currentTime)}
        </span>
        <input
          type="range"
          min="0"
          max={duration || 100}
          value={currentTime}
          onChange={handleSeek}
          disabled={!audioUrl || isLoading}
          className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer disabled:opacity-30"
        />
        <span className="text-xs font-mono text-slate-400 min-w-[42px]">
          {formatTime(duration)}
        </span>
      </div>

      {/* Question quick jump buttons */}
      {onQuestionJump && (
        <div className="mt-3 flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/40">
          <span className="font-medium text-slate-300 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" /> Quick Question Jump:
          </span>
          <div className="flex items-center gap-1.5">
            {[11, 12, 13, 14, 15].map((qNum) => (
              <button
                key={qNum}
                onClick={() => onQuestionJump(qNum)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                  activeQuestion === qNum
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Q{qNum}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="mt-3 p-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl flex items-center justify-between">
          <span>Failed to load TTS audio: {error}</span>
          <button
            onClick={() => loadAudio(true)}
            className="underline font-semibold hover:text-rose-200"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
};
