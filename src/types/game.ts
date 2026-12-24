import type { AvatarConfig } from './profile';
import type { CharacterId } from './quiz';

export type WheelSlot = CharacterId | 'crown';

export interface AdventureState {
  phase: 'spinning' | 'crown-pick' | 'question' | 'answer' | 'victory' | 'defeat';
  crowns: CharacterId[];
  lives: number;
  streak: number;
  isCrownChallenge: boolean;
  targetCharacter: CharacterId | null;
  currentQuestionId: string | null;
  usedQuestionIds: string[];
  sessionFailedIds: string[];
  sessionCorrectCount: number;
  sessionWrongCount: number;
  lifelines: {
    fiftyFifty: boolean;
    bibleHint: boolean;
  };
  eliminatedOptionIds: string[];
  hintRevealed: boolean;
  ttsPauseUsedForQuestion: boolean;
}

export type VersusDuration = 3 | 6;
export type VersusTimeLimit = 'none' | 45 | 25 | 15;

export interface VersusPlayer {
  id: string;
  name: string;
  avatar: AvatarConfig;
  colorHex: string;
  crowns: CharacterId[];
  streak: number;
  correctCount: number;
  wrongCount: number;
}

export interface VersusSession {
  active: boolean;
  targetCrowns: VersusDuration;
  timeLimit: VersusTimeLimit;
  players: VersusPlayer[];
  currentPlayerIndex: number;
  phase: 'handoff' | 'spinning' | 'crown-pick' | 'question' | 'answer' | 'finished';
  isCrownChallenge: boolean;
  targetCharacter: CharacterId | null;
  currentQuestionId: string | null;
  usedQuestionIds: string[];
  winnerId: string | null;
}

export const CAREER_SPLITS = [10, 25, 50, 100] as const;
export type CareerSplitMilestone = (typeof CAREER_SPLITS)[number];
