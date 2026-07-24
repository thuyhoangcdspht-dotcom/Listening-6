import React, { useState } from 'react';
import { ListeningSection, Question } from '../types';
import { Sparkles, Loader2, Play, BookOpen, CheckCircle, HelpCircle } from 'lucide-react';
import { AudioPlayerBar } from './AudioPlayerBar';
import { QuestionCard } from './QuestionCard';

export const TestGenerator: React.FC = () => {
  const [topic, setTopic] = useState<string>('Airport Travel & Delays');
  const [difficulty, setDifficulty] = useState<string>('Intermediate');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedSection, setGeneratedSection] = useState<ListeningSection | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [userAnswers, setUserAnswers] = useState<{ [key: number]: string }>({});
  const [submittedAnswers, setSubmittedAnswers] = useState<{ [key: number]: boolean }>({});

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch('/api/generate-listening', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, difficulty }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate listening test section');
      }

      const data = await response.json();
      
      const fullAudioPrompt = `TTS the following listening test section:
${data.instructions}

${data.conversations
  .map(
    (c: any) => `Question ${c.questionNumber}.
${c.dialogue}`
  )
  .join('\n\n')}

This is the end of the section.`;

      const section: ListeningSection = {
        id: `gen-${Date.now()}`,
        sectionTitle: data.sectionTitle || `Custom Section: ${topic}`,
        instructions: data.instructions || 'Listen carefully and write a word or a number for each answer.',
        audioPrompt: fullAudioPrompt,
        questions: data.conversations.map((c: any) => ({
          id: c.questionNumber,
          questionNumber: c.questionNumber,
          questionText: c.questionText,
          contextHint: `Listen for numbers, times, or key details in dialogue ${c.questionNumber}`,
          speakerA: c.speakerA,
          speakerB: c.speakerB,
          fullDialogue: c.dialogue,
          acceptedAnswers: c.acceptedAnswers || [],
          displayAnswer: c.acceptedAnswers?.[0] || 'See explanation',
          explanation: c.explanation || '',
          distractorsExplanation: 'Listen carefully to distinguish between past plans and final decisions.',
        })),
      };

      setGeneratedSection(section);
      setUserAnswers({});
      setSubmittedAnswers({});
    } catch (err: any) {
      console.error('Generator error:', err);
      setError(err.message || 'Failed to generate test.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnswerSubmit = (qNum: number) => {
    setSubmittedAnswers((prev) => ({ ...prev, [qNum]: true }));
  };

  const isAnswerCorrect = (question: Question, val: string) => {
    if (!val) return false;
    const cleanUser = val.trim().toLowerCase();
    return question.acceptedAnswers.some((ans) => ans.trim().toLowerCase() === cleanUser);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-7 text-white shadow-xl max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
        <div className="p-3 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-100">AI Listening Test Practice Generator</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Create brand new Cambridge/IELTS style listening comprehension tests with instant TTS audio synthesis.
          </p>
        </div>
      </div>

      {/* Generator Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="text-xs font-bold text-slate-300 mb-1.5 block">Test Topic Focus</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Booking a Hotel, Train Schedule..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-300 mb-1.5 block">Difficulty Level</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 outline-none focus:border-indigo-500"
          >
            <option value="Beginner">Beginner (A2)</option>
            <option value="Intermediate">Intermediate (B1 / B2 - IELTS 5.5 - 6.5)</option>
            <option value="Advanced">Advanced (C1 / C2 - IELTS 7.0+)</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 disabled:opacity-40 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 active:scale-95"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Crafting Questions with Gemini...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>Generate Test & Audio</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs rounded-xl mb-6">
          {error}
        </div>
      )}

      {/* Render Generated Test if present */}
      {generatedSection && (
        <div className="mt-8 pt-6 border-t border-slate-800">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 mb-6">
            <h3 className="font-bold text-lg text-slate-100 mb-1">{generatedSection.sectionTitle}</h3>
            <p className="text-xs text-slate-400">{generatedSection.instructions}</p>
          </div>

          {/* Audio Player Bar */}
          <AudioPlayerBar
            title={generatedSection.sectionTitle}
            audioText={generatedSection.audioPrompt}
            isMultiSpeaker={true}
          />

          {/* Questions */}
          <div className="space-y-4 mt-6">
            {generatedSection.questions.map((q) => (
              <QuestionCard
                key={q.id}
                question={q}
                userAnswer={userAnswers[q.questionNumber] || ''}
                isSubmitted={submittedAnswers[q.questionNumber] || false}
                isCorrect={isAnswerCorrect(q, userAnswers[q.questionNumber] || '')}
                onAnswerChange={(val) =>
                  setUserAnswers((prev) => ({ ...prev, [q.questionNumber]: val }))
                }
                onSubmitAnswer={() => handleAnswerSubmit(q.questionNumber)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
