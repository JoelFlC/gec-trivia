import type { WheelSlot } from '../types/game';
import type { KidTimerLimit, PaceMode, Profile } from '../types/profile';
import type { CharacterId } from '../types/quiz';

export const WHEEL_SLOTS: readonly WheelSlot[] = [
  'jose',
  'moises',
  'crown',
  'josue',
  'elias',
  'eliseo',
  'jeremias',
];

export const ALL_CHARACTER_IDS: readonly CharacterId[] = [
  'jose',
  'moises',
  'josue',
  'elias',
  'eliseo',
  'jeremias',
];

export function getQuestionTimeLimitSeconds(
  paceMode: PaceMode,
  kidTimerLimit: KidTimerLimit,
): number | null {
  if (paceMode === 'kid') {
    return kidTimerLimit === 'none' ? null : 45;
  }
  if (paceMode === 'standard') return 25;
  return 15;
}

export function getProfileQuestionTimeLimit(profile: Profile | null | undefined): number | null {
  if (!profile) return 25;
  return getQuestionTimeLimitSeconds(profile.paceMode, profile.kidTimerLimit);
}

export function shouldTtsAlwaysPause(paceMode: PaceMode | undefined): boolean {
  return paceMode === 'kid';
}

export function getMissingCrowns(ownedCrowns: readonly CharacterId[]): CharacterId[] {
  const ownedSet = new Set(ownedCrowns);
  return ALL_CHARACTER_IDS.filter((id) => !ownedSet.has(id));
}

export function pickRandomWheelSlotIndex(): number {
  return Math.floor(Math.random() * WHEEL_SLOTS.length);
}
