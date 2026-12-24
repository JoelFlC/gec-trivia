import { getAllQuestions, getQuestionsByCharacter } from '../data/questionRepository';
import type { AchievementDef, Profile, RankInfo } from '../types/profile';
import type { CharacterId, Question } from '../types/quiz';
import { shuffleArray } from './shuffle';

export const RANKS: readonly RankInfo[] = [
  {
    id: 'iniciado',
    name: 'Iniciado',
    minPercent: 0,
    maxPercent: 14,
    color: '#64748B',
    softColor: '#E2E8F0',
  },
  {
    id: 'escudero',
    name: 'Escudero',
    minPercent: 15,
    maxPercent: 34,
    color: '#059669',
    softColor: '#D1FAE5',
  },
  {
    id: 'centinela',
    name: 'Centinela',
    minPercent: 35,
    maxPercent: 59,
    color: '#2563EB',
    softColor: '#DBEAFE',
  },
  {
    id: 'guerrero-escogido',
    name: 'Guerrero Escogido',
    minPercent: 60,
    maxPercent: 84,
    color: '#B45309',
    softColor: '#FEF3C7',
  },
  {
    id: 'maestro-biblico',
    name: 'Maestro Bíblico',
    minPercent: 85,
    maxPercent: 100,
    color: '#6D28D9',
    softColor: '#EDE9FE',
  },
];

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  {
    id: 'first-step',
    title: 'Primer paso',
    description: 'Responde tu primera pregunta bíblica.',
    icon: 'sparkles',
    color: '#2563EB',
  },
  {
    id: 'streak-5',
    title: 'En racha',
    description: 'Logra 5 aciertos seguidos.',
    icon: 'flame',
    color: '#EA580C',
  },
  {
    id: 'character-master',
    title: 'Experto de personaje',
    description: 'Domina el 100% de las preguntas de un personaje.',
    icon: 'book',
    color: '#059669',
  },
  {
    id: 'first-crown-win',
    title: 'Conquistador',
    description: 'Gana tu primera partida de Aventura de Coronas.',
    icon: 'crown',
    color: '#D97706',
  },
  {
    id: 'career-runner',
    title: 'Corredor constante',
    description: 'Alcanza una racha de 10 en Modo Carrera.',
    icon: 'zap',
    color: '#7C3AED',
  },
  {
    id: 'extreme-hero',
    title: 'Sin margen de error',
    description: 'Consigue al menos 5 aciertos seguidos en Modo Extremo.',
    icon: 'shield',
    color: '#DC2626',
  },
  {
    id: 'full-master',
    title: 'Maestro bíblico',
    description: 'Domina todas las preguntas disponibles del cuestionario.',
    icon: 'trophy',
    color: '#B45309',
  },
];

export function getCharacterMastery(
  profile: Profile,
  characterId: CharacterId,
): { mastered: number; failed: number; total: number; percent: number } {
  const questions = getQuestionsByCharacter(characterId);
  const total = questions.length;
  if (total === 0) return { mastered: 0, failed: 0, total: 0, percent: 0 };

  let mastered = 0;
  let failed = 0;
  for (const q of questions) {
    const progress = profile.questionProgress[q.id];
    if (progress?.status === 'mastered') mastered += 1;
    else if (progress?.status === 'failed') failed += 1;
  }

  return {
    mastered,
    failed,
    total,
    percent: Math.round((mastered / total) * 100),
  };
}

export function getGlobalMastery(profile: Profile): {
  mastered: number;
  failed: number;
  total: number;
  percent: number;
} {
  const questions = getAllQuestions();
  const total = questions.length;
  if (total === 0) return { mastered: 0, failed: 0, total: 0, percent: 0 };

  let mastered = 0;
  let failed = 0;
  for (const q of questions) {
    const progress = profile.questionProgress[q.id];
    if (progress?.status === 'mastered') mastered += 1;
    else if (progress?.status === 'failed') failed += 1;
  }

  return {
    mastered,
    failed,
    total,
    percent: Math.round((mastered / total) * 100),
  };
}

export function getRankForPercent(percent: number): RankInfo {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  for (let i = RANKS.length - 1; i >= 0; i -= 1) {
    const rank = RANKS[i];
    if (rank && clamped >= rank.minPercent) {
      return rank;
    }
  }
  return RANKS[0]!;
}

export function getNextRank(percent: number): RankInfo | null {
  const current = getRankForPercent(percent);
  const idx = RANKS.findIndex((r) => r.id === current.id);
  if (idx < 0 || idx >= RANKS.length - 1) return null;
  return RANKS[idx + 1] ?? null;
}

export function getFailedQuestionIds(profile: Profile): string[] {
  return getAllQuestions()
    .filter((q) => profile.questionProgress[q.id]?.status === 'failed')
    .map((q) => q.id);
}

/**
 * Selecciona una pregunta priorizando:
 * 1) no vistas ('unseen')
 * 2) con fallos ('failed')
 * 3) dominadas ('mastered')
 * evitando repetir preguntas ya usadas en la partida.
 * Si un personaje agota preguntas nuevas (caso del mock de 3 preguntas),
 * recicla de las ya usadas para no bloquear nunca el juego.
 */
export function pickPrioritizedQuestion(
  characterId: CharacterId,
  usedIds: readonly string[],
  profile?: Profile | null,
): Question | null {
  const pool = getQuestionsByCharacter(characterId);
  if (pool.length === 0) return null;

  const usedSet = new Set(usedIds);
  const available = pool.filter((q) => !usedSet.has(q.id));
  const candidates = available.length > 0 ? available : pool;

  if (!profile) {
    const shuffled = shuffleArray(candidates);
    return shuffled[0] ?? null;
  }

  const unseen: Question[] = [];
  const failed: Question[] = [];
  const mastered: Question[] = [];

  for (const q of candidates) {
    const status = profile.questionProgress[q.id]?.status ?? 'unseen';
    if (status === 'unseen') unseen.push(q);
    else if (status === 'failed') failed.push(q);
    else mastered.push(q);
  }

  const bucket = unseen.length > 0 ? unseen : failed.length > 0 ? failed : mastered;
  const shuffled = shuffleArray(bucket);
  return shuffled[0] ?? null;
}

export function computeUnlockedAchievements(profile: Profile): string[] {
  const unlocked = new Set<string>(profile.achievements);
  const global = getGlobalMastery(profile);
  const charIds: CharacterId[] = ['jose', 'moises', 'josue', 'elias', 'eliseo', 'jeremias'];

  if (profile.stats.totalAnswered >= 1) unlocked.add('first-step');
  if (profile.stats.bestAnswerStreak >= 5) unlocked.add('streak-5');
  if (charIds.some((id) => {
    const m = getCharacterMastery(profile, id);
    return m.total > 0 && m.mastered === m.total;
  })) {
    unlocked.add('character-master');
  }
  if (profile.stats.adventureWins >= 1) unlocked.add('first-crown-win');
  if (
    profile.careerRecords.standard.bestStreak >= 10 ||
    profile.careerRecords.extreme.bestStreak >= 10
  ) {
    unlocked.add('career-runner');
  }
  if (profile.careerRecords.extreme.bestStreak >= 5) unlocked.add('extreme-hero');
  if (global.total > 0 && global.mastered === global.total) unlocked.add('full-master');

  return Array.from(unlocked);
}
