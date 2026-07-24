import React, { useState } from 'react';
import { ListeningSection } from '../types';
import {
  Volume2,
  Sparkles,
  BookOpen,
  User,
  CheckCircle,
  Play,
  Loader2,
  Eye,
  EyeOff
} from 'lucide-react';
import { fetchTtsAudio } from '../services/ttsService';

interface TranscriptViewProps {
  section?: ListeningSection;
  sections?: ListeningSection[];
}

export const TranscriptView: React.FC<TranscriptViewProps> = ({ section, sections }) => {
  const [playingLineId, setPlayingLineId] = useState<string | null>(null);
  const [loadingLineId, setLoadingLineId] = useState<string | null>(null);
  const [showAnswerHighlights, setShowAnswerHighlights] = useState<boolean>(true);

  const activeSections = sections || (section ? [section] : []);

  const handlePlayLine = async (lineId: string, text: string, speaker: string) => {
    setLoadingLineId(lineId);
    try {
      const voice = speaker === 'A' ? 'Puck' : 'Kore';
      const audioUrl = await fetchTtsAudio({
        text,
        mode: 'single',
        voice,
      });

      const audio = new Audio(audioUrl);
      setPlayingLineId(lineId);
      audio.onended = () => setPlayingLineId(null);
      audio.onerror = () => setPlayingLineId(null);
      await audio.play();
    } catch (err) {
      console.error('Play line error:', err);
      setPlayingLineId(null);
    } finally {
      setLoadingLineId(null);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-7 text-white shadow-xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl font-bold text-slate-100">Listening Script & Transcript Sync</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Click any speaker line to trigger instant line-by-line Gemini TTS voice synthesis (Speaker 1: Puck / Male, Speaker 2: Kore / Female).
          </p>
        </div>

        <button
          onClick={() => setShowAnswerHighlights(!showAnswerHighlights)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-colors"
        >
          {showAnswerHighlights ? <EyeOff className="w-4 h-4 text-amber-400" /> : <Eye className="w-4 h-4 text-emerald-400" />}
          <span>{showAnswerHighlights ? 'Hide Key Highlights' : 'Highlight Target Answers'}</span>
        </button>
      </div>

      {/* Transcript Items list grouped by section */}
      <div className="space-y-8">
        {activeSections.map((sec) => (
          <div key={sec.id} className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800/80">
              <span className="text-sm font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-lg border border-indigo-500/20">
                {sec.sectionTitle}
              </span>
              <span className="text-xs text-slate-400 font-medium">{sec.instructions}</span>
            </div>

            <div className="space-y-4">
              {sec.questions.map((q) => (
                <div
                  key={q.id}
                  className="p-4 sm:p-5 bg-slate-950/80 border border-slate-800/80 rounded-2xl space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold px-2.5 py-1 bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg">
                      Question {q.questionNumber}: {q.questionText}
                    </span>
                    <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                      Answer: {q.displayAnswer}
                    </span>
                  </div>

                  {/* Line 1 */}
                  <div className="flex items-start gap-3 p-3 bg-slate-900 rounded-xl border border-slate-800/60 hover:border-slate-700 transition-all">
                    <button
                      onClick={() => handlePlayLine(`q${q.id}-A`, q.speakerA, 'A')}
                      disabled={loadingLineId === `q${q.id}-A`}
                      className="p-2 rounded-lg bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all mt-0.5"
                      title="Nghe câu nói của Speaker 1 (Giọng Nam - Puck)"
                    >
                      {loadingLineId === `q${q.id}-A` ? (
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                      ) : playingLineId === `q${q.id}-A` ? (
                        <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
                      ) : (
                        <Play className="w-4 h-4 fill-current" />
                      )}
                    </button>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-bold text-indigo-300 flex items-center gap-1">
                          <User className="w-3 h-3 text-indigo-400" /> Speaker 1 (Giọng Nam - Puck)
                        </span>
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed font-sans">{q.speakerA}</p>
                    </div>
                  </div>

                  {/* Line 2 */}
                  <div className="flex items-start gap-3 p-3 bg-slate-900 rounded-xl border border-slate-800/60 hover:border-slate-700 transition-all">
                    <button
                      onClick={() => handlePlayLine(`q${q.id}-B`, q.speakerB, 'B')}
                      disabled={loadingLineId === `q${q.id}-B`}
                      className="p-2 rounded-lg bg-violet-600/20 text-violet-400 hover:bg-violet-600 hover:text-white transition-all mt-0.5"
                      title="Nghe câu nói của Speaker 2 (Giọng Nữ - Kore)"
                    >
                      {loadingLineId === `q${q.id}-B` ? (
                        <Loader2 className="w-4 h-4 animate-spin text-violet-400" />
                      ) : playingLineId === `q${q.id}-B` ? (
                        <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
                      ) : (
                        <Play className="w-4 h-4 fill-current" />
                      )}
                    </button>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-bold text-violet-300 flex items-center gap-1">
                          <User className="w-3 h-3 text-violet-400" /> Speaker 2 (Giọng Nữ - Kore)
                        </span>
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed font-sans">
                        {showAnswerHighlights ? renderHighlightedText(q.speakerB, q.questionNumber) : q.speakerB}
                      </p>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

function renderHighlightedText(text: string, qNum: number) {
  if (qNum === 11) {
    // "four dogs, but she gave two of them... new cat"
    return (
      <>
        She used to have <mark className="bg-amber-500/30 text-amber-200 px-1 rounded">four dogs</mark>, but she gave <mark className="bg-amber-500/30 text-amber-200 px-1 rounded">two of them</mark> to her sister last year. Now she also has a <mark className="bg-emerald-500/30 text-emerald-200 px-1 rounded font-bold">new cat</mark>. (Total = 3)
      </>
    );
  }
  if (qNum === 12) {
    return (
      <>
        Well, <mark className="bg-amber-500/30 text-amber-200 px-1 rounded">thirty students</mark> signed up at first, but <mark className="bg-amber-500/30 text-amber-200 px-1 rounded">five of them</mark> couldn't come because they were sick. So only <mark className="bg-emerald-500/30 text-emerald-200 px-1 rounded font-bold">twenty-five</mark> will go in the end.
      </>
    );
  }
  if (qNum === 13) {
    return (
      <>
        A lot of people think that, but it's actually in <mark className="bg-emerald-500/30 text-emerald-200 px-1 rounded font-bold">August</mark>. My sister's birthday is the one in <mark className="bg-amber-500/30 text-amber-200 px-1 rounded">June</mark>, not mine.
      </>
    );
  }
  if (qNum === 14) {
    return (
      <>
        She was sleeping on the <mark className="bg-amber-500/30 text-amber-200 px-1 rounded">sofa</mark> a minute ago, but she just jumped down and ran <mark className="bg-emerald-500/30 text-emerald-200 px-1 rounded font-bold">under the table</mark> because she saw a mouse.
      </>
    );
  }
  if (qNum === 15) {
    return (
      <>
        She used to get up at <mark className="bg-amber-500/30 text-amber-200 px-1 rounded">seven</mark>, but now she gets up earlier, at <mark className="bg-emerald-500/30 text-emerald-200 px-1 rounded font-bold">six thirty</mark>, because she has swimming practice before school.
      </>
    );
  }
  if (qNum === 16) {
    return (
      <>
        She used to <mark className="bg-amber-500/30 text-amber-200 px-1 rounded">like Math</mark>, but not anymore. Now she prefers <mark className="bg-emerald-500/30 text-emerald-200 px-1 rounded font-bold">Music</mark> because she's learning to play the piano.
      </>
    );
  }
  if (qNum === 17) {
    return (
      <>
        They wanted to <mark className="bg-amber-500/30 text-amber-200 px-1 rounded">go to the zoo</mark>, but it started raining heavily in the morning, so they decided to visit <mark className="bg-emerald-500/30 text-emerald-200 px-1 rounded font-bold">the museum</mark> instead.
      </>
    );
  }
  if (qNum === 18) {
    return (
      <>
        It was <mark className="bg-amber-500/30 text-amber-200 px-1 rounded">sunny</mark> early this morning, but look outside now — it's <mark className="bg-emerald-500/30 text-emerald-200 px-1 rounded font-bold">raining and windy</mark>.
      </>
    );
  }
  if (qNum === 19) {
    return (
      <>
        Not exactly <mark className="bg-amber-500/30 text-amber-200 px-1 rounded">a nurse</mark>. She wants to become <mark className="bg-emerald-500/30 text-emerald-200 px-1 rounded font-bold">a doctor</mark> because she wants to help sick people, just like her mother.
      </>
    );
  }
  if (qNum === 20) {
    return (
      <>
        He used to <mark className="bg-amber-500/30 text-amber-200 px-1 rounded">take the bus</mark>, but now he goes <mark className="bg-emerald-500/30 text-emerald-200 px-1 rounded font-bold">by bike</mark> every morning because it's good exercise and it's faster too.
      </>
    );
  }
  return text;
}
