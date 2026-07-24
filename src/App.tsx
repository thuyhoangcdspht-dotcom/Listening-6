import React, { useState } from 'react';
import { OFFICIAL_SECTION_A, OFFICIAL_SECTION_B } from './data/officialTest';
import { Header } from './components/Header';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { QuestionCard } from './components/QuestionCard';
import { TranscriptView } from './components/TranscriptView';
import { TtsStudio } from './components/TtsStudio';
import { TestGenerator } from './components/TestGenerator';
import {
  RotateCcw,
  CheckCircle2,
  Award,
  Sparkles,
  Headphones,
  BookOpen,
  Volume2,
  Layers
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'test' | 'transcript' | 'studio' | 'generator'>('test');
  const [selectedSection, setSelectedSection] = useState<'all' | 'section-a' | 'section-b'>('all');
  const [userAnswers, setUserAnswers] = useState<{ [key: number]: string }>({});
  const [submittedAnswers, setSubmittedAnswers] = useState<{ [key: number]: boolean }>({});
  const [activeQuestionJump, setActiveQuestionJump] = useState<number | undefined>(undefined);

  const sections =
    selectedSection === 'section-a'
      ? [OFFICIAL_SECTION_A]
      : selectedSection === 'section-b'
      ? [OFFICIAL_SECTION_B]
      : [OFFICIAL_SECTION_A, OFFICIAL_SECTION_B];

  const questions = sections.flatMap((sec) => sec.questions);

  const currentAudioText =
    selectedSection === 'section-a'
      ? OFFICIAL_SECTION_A.audioPrompt
      : selectedSection === 'section-b'
      ? OFFICIAL_SECTION_B.audioPrompt
      : `${OFFICIAL_SECTION_A.audioPrompt}\n\n${OFFICIAL_SECTION_B.audioPrompt}`;

  const currentTitle =
    selectedSection === 'section-a'
      ? 'Section A Audio Track (Questions 11–15)'
      : selectedSection === 'section-b'
      ? 'Section B Audio Track (Questions 16–20)'
      : 'Full Test Audio Track (Questions 11–20)';

  const handleAnswerChange = (qNum: number, value: string) => {
    setUserAnswers((prev) => ({ ...prev, [qNum]: value }));
  };

  const handleSubmitAnswer = (qNum: number) => {
    setSubmittedAnswers((prev) => ({ ...prev, [qNum]: true }));
  };

  const handleSubmitAll = () => {
    const allSubmitted: { [key: number]: boolean } = {};
    questions.forEach((q) => {
      allSubmitted[q.questionNumber] = true;
    });
    setSubmittedAnswers(allSubmitted);
  };

  const handleResetTest = () => {
    setUserAnswers({});
    setSubmittedAnswers({});
  };

  const checkIsCorrect = (qNum: number) => {
    const q = questions.find((item) => item.questionNumber === qNum);
    if (!q) return false;
    const ans = userAnswers[qNum];
    if (!ans) return false;
    const cleanUser = ans.trim().toLowerCase();
    return q.acceptedAnswers.some((a) => a.trim().toLowerCase() === cleanUser);
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q) => {
      if (submittedAnswers[q.questionNumber] && checkIsCorrect(q.questionNumber)) {
        correct++;
      }
    });
    return { correct, total: questions.length };
  };

  const score = calculateScore();
  const allQuestionsSubmitted = questions.length > 0 && questions.every((q) => submittedAnswers[q.questionNumber]);

  const handleQuestionJump = (qNum: number) => {
    setActiveQuestionJump(qNum);
    const element = document.getElementById(`question-${qNum}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Header */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} score={score} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'test' && (
          <div className="space-y-6">

            {/* Section Switcher Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-2 rounded-2xl">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 pl-2">
                <Layers className="w-4 h-4 text-indigo-400" />
                <span className="font-semibold text-slate-300">Test Sections:</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedSection('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedSection === 'all'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Full Test (Q11–20)
                </button>
                <button
                  onClick={() => setSelectedSection('section-a')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedSection === 'section-a'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Section A (Q11–15)
                </button>
                <button
                  onClick={() => setSelectedSection('section-b')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedSection === 'section-b'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Section B (Q16–20)
                </button>
              </div>
            </div>
            
            {/* Listening Banner & Instructions */}
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
              <div className="absolute -right-12 -top-12 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
                      IELTS / Cambridge Listening Practice
                    </span>
                    <span className="text-xs text-slate-400">•
                      {selectedSection === 'all'
                        ? ' Questions 11–20'
                        : selectedSection === 'section-a'
                        ? ' Questions 11–15'
                        : ' Questions 16–20'}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                    {selectedSection === 'all'
                      ? 'LISTENING PRACTICE TEST (Questions 11–20)'
                      : selectedSection === 'section-a'
                      ? OFFICIAL_SECTION_A.sectionTitle
                      : OFFICIAL_SECTION_B.sectionTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
                    {selectedSection === 'all'
                      ? 'Listen to short conversations in Section A and Section B. Answer all questions.'
                      : selectedSection === 'section-a'
                      ? OFFICIAL_SECTION_A.instructions
                      : OFFICIAL_SECTION_B.instructions}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleSubmitAll}
                    disabled={allQuestionsSubmitted}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold text-xs rounded-xl transition-all shadow-md active:scale-95"
                  >
                    Check All Answers
                  </button>
                  <button
                    onClick={handleResetTest}
                    className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-colors"
                    title="Reset Test"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Main Audio Player Bar */}
            <AudioPlayerBar
              title={currentTitle}
              audioText={currentAudioText}
              isMultiSpeaker={true}
              onQuestionJump={handleQuestionJump}
              activeQuestion={activeQuestionJump}
            />

            {/* Score Review Banner */}
            {allQuestionsSubmitted && (
              <div className="bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/40 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg animate-fade-in">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-emerald-300">
                      Test Completed! Score: {score.correct} / {score.total}
                    </h3>
                    <p className="text-xs text-slate-300">
                      {score.correct === score.total
                        ? 'Perfect score! You correctly answered all questions in this session.'
                        : 'Great effort! Review the transcript and detailed explanations below for any missed questions.'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('transcript')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 transition-all shadow-md"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Review Transcript & Audio</span>
                </button>
              </div>
            )}

            {/* Question Cards */}
            <div className="space-y-4 pt-2">
              {questions.map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  userAnswer={userAnswers[q.questionNumber] || ''}
                  isSubmitted={submittedAnswers[q.questionNumber] || false}
                  isCorrect={checkIsCorrect(q.questionNumber)}
                  onAnswerChange={(val) => handleAnswerChange(q.questionNumber, val)}
                  onSubmitAnswer={() => handleSubmitAnswer(q.questionNumber)}
                />
              ))}
            </div>

          </div>
        )}

        {activeTab === 'transcript' && (
          <TranscriptView sections={[OFFICIAL_SECTION_A, OFFICIAL_SECTION_B]} />
        )}

        {activeTab === 'studio' && <TtsStudio />}

        {activeTab === 'generator' && <TestGenerator />}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900/80 border-t border-slate-800 py-4 text-center text-xs text-slate-400 mt-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>Listening Test & Speech Synthesis Studio</p>
          <p className="flex items-center gap-1">
            <span>Powered by</span>
            <span className="font-semibold text-indigo-400">gemini-3.1-flash-tts-preview</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
