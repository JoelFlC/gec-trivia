import type { CharacterId } from './quiz';

export type QuestionStatus = 'unseen' | 'mastered' | 'failed';

export interface QuestionProgress {
  status: QuestionStatus;
  attempts: number;
  correctCount: number;
  wrongCount: number;
  lastAnsweredAt: number;
}

export type PaceMode = 'kid' | 'standard' | 'contest';
export type KidTimerLimit = 'none' | 45;
export type TextScale = 'sm' | 'md' | 'lg' | 'xl';
export type TtsRateMode = 'normal' | 'slow';

export type AvatarConfig =
  | { type: 'preset'; id: string }
  | { type: 'custom'; dataUrl: string };

export interface CareerRecord {
  bestStreak: number;
  bestAvgSecondsPerQuestion: number | null;
  splitsMs: Partial<Record<10 | 25 | 50 | 100, number>>;
  fullClearMs: number | null;
}

export interface ProfileStats {
  totalAnswered: number;
  totalCorrect: number;
  adventureWins: number;
  adventureGamesPlayed: number;
  currentWinStreak: number;
  bestAnswerStreak: number;
}

export interface Profile {
  id: string;
  name: string;
  avatar: AvatarConfig;
  paceMode: PaceMode;
  kidTimerLimit: KidTimerLimit;
  textScale: TextScale;
  preferredVoiceURI?: string;
  ttsRate?: TtsRateMode;
  createdAt: number;
  questionProgress: Record<string, QuestionProgress>;
  stats: ProfileStats;
  careerRecords: {
    standard: CareerRecord;
    extreme: CareerRecord;
  };
  achievements: string[];
  studyCursor: Partial<Record<CharacterId, number>>;
}

export interface RankInfo {
  id: string;
  name: string;
  minPercent: number;
  maxPercent: number;
  color: string;
  softColor: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: 'sparkles' | 'crown' | 'flame' | 'zap' | 'book' | 'shield' | 'trophy';
  color: string;
}
