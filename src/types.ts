export interface Question {
  id: number;
  questionNumber: number;
  questionText: string;
  contextHint?: string;
  speakerA: string;
  speakerB: string;
  fullDialogue: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  explanation: string;
  distractorsExplanation: string;
  options?: { key: string; text: string }[];
}

export interface ListeningSection {
  id: string;
  sectionTitle: string;
  instructions: string;
  audioPrompt: string;
  questions: Question[];
}

export interface UserAnswerState {
  userAnswer: string;
  isSubmitted: boolean;
  isCorrect?: boolean;
}

export interface VoiceOption {
  id: string;
  name: string;
  gender: 'Female' | 'Male' | 'Neutral';
  description: string;
}

export const PREBUILT_VOICES: VoiceOption[] = [
  { id: 'Kore', name: 'Kore', gender: 'Female', description: 'Clear, natural British/Standard tone' },
  { id: 'Fenrir', name: 'Fenrir', gender: 'Male', description: 'Deep, expressive male narrator' },
  { id: 'Puck', name: 'Puck', gender: 'Male', description: 'Upbeat, energetic dialogue voice' },
  { id: 'Zephyr', name: 'Zephyr', gender: 'Female', description: 'Calm, smooth conversational voice' },
  { id: 'Charon', name: 'Charon', gender: 'Male', description: 'Formal, resonant voice' },
];
