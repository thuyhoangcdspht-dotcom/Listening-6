import React, { useState } from 'react';
import { Question } from '../types';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Volume2,
  Sparkles,
  Info,
  Loader2,
  Play
} from 'lucide-react';
import { fetchTtsAudio } from '../services/ttsService';

interface QuestionCardProps {
  question: Question;
  userAnswer: string;
  isSubmitted: boolean;
  isCorrect?: boolean;
  onAnswerChange: (value: string) => void;
  onSubmitAnswer: () => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  userAnswer,
  isSubmitted,
  isCorrect,
  onAnswerChange,
  onSubmitAnswer,
}) => {
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showExplanation, setShowExplanation] = useState<boolean>(isSubmitted);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [audioLoading, setAudioLoading] = useState<boolean>(false);

  const handlePlayQuestionAudio = async () => {
    setAudioLoading(true);
    try {
      const audioUrl = await fetchTtsAudio({
        text: `Speaker 1: Question ${question.questionNumber}. ${question.speakerA}\nSpeaker 2: ${question.speakerB}`,
        mode: 'multi',
        speakers: [
          { speaker: 'Speaker 1', voice: 'Puck' },
          { speaker: 'Speaker 2', voice: 'Kore' },
        ],
      });
      const audio = new Audio(audioUrl);
      setIsPlayingAudio(true);
      audio.onended = () => setIsPlayingAudio(false);
      audio.onerror = () => setIsPlayingAudio(false);
      await audio.play();
    } catch (err) {
      console.error('Line audio play error:', err);
    } finally {
      setAudioLoading(false);
    }
  };

  return (
    <div
      id={`question-${question.questionNumber}`}
      className={`bg-slate-900 border ${
        isSubmitted
          ? isCorrect
            ? 'border-emerald-500/50 ring-1 ring-emerald-500/30'
            : 'border-rose-500/50 ring-1 ring-rose-500/30'
          : 'border-slate-800 hover:border-slate-700'
      } rounded-2xl p-5 md:p-6 transition-all shadow-lg text-white mb-5`}
    >
      {/* Header: Question badge & Listen Line button */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <span className="bg-indigo-600 text-white font-bold text-xs px-3 py-1 rounded-full shadow-sm">
            Question {question.questionNumber}
          </span>
          <span className="text-xs text-slate-400 font-medium">Listening Test Section A</span>
        </div>

        <button
          onClick={handlePlayQuestionAudio}
          disabled={audioLoading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-950/80 border border-indigo-800/80 text-indigo-300 hover:text-white hover:bg-indigo-900/80 transition-all text-xs font-semibold"
          title="Listen to this question dialogue with Gemini TTS"
        >
          {audioLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
          ) : isPlayingAudio ? (
            <Volume2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          ) : (
            <Play className="w-3.5 h-3.5 text-indigo-400 fill-current" />
          )}
          <span>{isPlayingAudio ? 'Playing...' : 'Listen Q' + question.questionNumber}</span>
        </button>
      </div>

      {/* Question prompt */}
      <h3 className="text-base sm:text-lg font-semibold text-slate-100 mb-4 leading-snug">
        {question.questionText}
      </h3>

      {/* Multiple Choice Options if available */}
      {question.options && question.options.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
          {question.options.map((opt) => {
            const isSelected = userAnswer.trim().toUpperCase() === opt.key.toUpperCase();
            return (
              <button
                key={opt.key}
                disabled={isSubmitted}
                onClick={() => {
                  onAnswerChange(opt.key);
                }}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left text-sm ${
                  isSelected
                    ? isSubmitted
                      ? isCorrect
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-semibold'
                        : 'bg-rose-500/20 border-rose-500 text-rose-200 font-semibold'
                      : 'bg-indigo-600/30 border-indigo-500 text-white font-semibold ring-1 ring-indigo-500'
                    : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/50'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                    isSelected
                      ? isSubmitted
                        ? isCorrect
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-rose-500 text-white'
                        : 'bg-indigo-500 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {opt.key}
                </span>
                <span className="flex-1">{opt.text}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Answer Form */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => onAnswerChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSubmitAnswer()}
              placeholder={question.options ? "Select A, B, C or D above..." : "Write a word or a number..."}
              disabled={isSubmitted}
              className={`w-full bg-slate-950 border ${
                isSubmitted
                  ? isCorrect
                    ? 'border-emerald-500 text-emerald-300'
                    : 'border-rose-500 text-rose-300'
                  : 'border-slate-700 text-slate-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'
              } rounded-xl px-4 py-2.5 text-sm font-medium outline-none transition-all placeholder-slate-500`}
            />

            {isSubmitted && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400" />
                )}
              </div>
            )}
          </div>

          {!isSubmitted ? (
            <button
              onClick={onSubmitAnswer}
              disabled={!userAnswer.trim()}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-medium text-sm rounded-xl transition-all shadow-md shadow-indigo-600/20 active:scale-95"
            >
              Submit Answer
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  isCorrect
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                }`}
              >
                {isCorrect ? 'Correct!' : `Correct Answer: ${question.displayAnswer}`}
              </span>
            </div>
          )}
        </div>

        {/* Hint toggle */}
        {question.contextHint && (
          <div className="pt-1">
            <button
              onClick={() => setShowHint(!showHint)}
              className="text-xs text-amber-400/90 hover:text-amber-300 flex items-center gap-1 font-medium transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{showHint ? 'Hide Listening Strategy Hint' : 'Need a listening hint?'}</span>
            </button>
            {showHint && (
              <div className="mt-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-200">
                <span className="font-semibold text-amber-300">Strategy Hint: </span>
                {question.contextHint}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Explanation Accordion Toggle */}
      {(isSubmitted || showExplanation) && (
        <div className="mt-4 pt-3 border-t border-slate-800">
          <button
            onClick={() => setShowExplanation(!showExplanation)}
            className="flex items-center justify-between w-full text-xs font-semibold text-indigo-400 hover:text-indigo-300 py-1 transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Info className="w-4 h-4 text-indigo-400" />
              Detailed Breakdown & Logic Explanation
            </span>
            {showExplanation ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>

          {showExplanation && (
            <div className="mt-2.5 p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3 text-xs text-slate-300">
              
              <div>
                <p className="font-semibold text-slate-200 mb-1">Transcript Dialogue:</p>
                <div className="p-2.5 bg-slate-900 rounded-lg font-mono text-slate-300 whitespace-pre-line border border-slate-800">
                  {question.fullDialogue}
                </div>
              </div>

              <div>
                <p className="font-semibold text-emerald-400 mb-0.5">Answer Logic & Calculation:</p>
                <p className="text-slate-300 leading-relaxed">{question.explanation}</p>
              </div>

              <div>
                <p className="font-semibold text-amber-400/90 mb-0.5">Watch Out for Distractors:</p>
                <p className="text-slate-400 leading-relaxed">{question.distractorsExplanation}</p>
              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
};
