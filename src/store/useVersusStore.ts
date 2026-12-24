import { create } from 'zustand';
import type { AvatarConfig } from '../types/profile';
import type { VersusDuration, VersusPlayer, VersusSession, VersusTimeLimit } from '../types/game';
import type { CharacterId } from '../types/quiz';

/**
 * Store 100% EN MEMORIA para el Modo Versus Local ("Pasa el Celular").
 * IMPORTANTE:
 * - NO usa middleware `persist`.
 * - NO importa `useAppStore`.
 * - NO escribe ni lee `localStorage`.
 * Garantiza aislamiento absoluto respecto a los 5 perfiles personales.
 */

export interface VersusPlayerDraft {
  name: string;
  avatar: AvatarConfig;
  colorHex: string;
}

interface VersusStoreState {
  session: VersusSession | null;
  lastSetup: {
    players: VersusPlayerDraft[];
    targetCrowns: VersusDuration;
    timeLimit: VersusTimeLimit;
  } | null;

  startMatch: (
    players: VersusPlayerDraft[],
    targetCrowns: VersusDuration,
    timeLimit: VersusTimeLimit,
  ) => void;
  rematch: () => void;
  endMatch: () => void;

  beginSpin: () => void;
  startCrownPick: () => void;
  startQuestion: (characterId: CharacterId, questionId: string, isCrownChallenge: boolean) => void;
  setAnswerPhase: () => void;

  advanceAfterCorrect: (awardedCrownCharacter: CharacterId | null) => {
    won: boolean;
    needsCrownPick: boolean;
  };
  advanceAfterWrong: () => void;
}

function createInitialSession(
  drafts: VersusPlayerDraft[],
  targetCrowns: VersusDuration,
  timeLimit: VersusTimeLimit,
): VersusSession {
  const players: VersusPlayer[] = drafts.map((d, idx) => ({
    id: `vp-${idx + 1}`,
    name: d.name.trim() || `Jugador ${idx + 1}`,
    avatar: d.avatar,
    colorHex: d.colorHex,
    crowns: [],
    streak: 0,
    correctCount: 0,
    wrongCount: 0,
  }));

  return {
    active: true,
    targetCrowns,
    timeLimit,
    players,
    currentPlayerIndex: 0,
    phase: 'handoff',
    isCrownChallenge: false,
    targetCharacter: null,
    currentQuestionId: null,
    usedQuestionIds: [],
    winnerId: null,
  };
}

export const useVersusStore = create<VersusStoreState>()((set, get) => ({
  session: null,
  lastSetup: null,

  startMatch: (players, targetCrowns, timeLimit) => {
    const cleanPlayers = players.slice(0, 6);
    set({
      lastSetup: { players: cleanPlayers, targetCrowns, timeLimit },
      session: createInitialSession(cleanPlayers, targetCrowns, timeLimit),
    });
  },

  rematch: () => {
    const setup = get().lastSetup;
    if (!setup) return;
    set({
      session: createInitialSession(setup.players, setup.targetCrowns, setup.timeLimit),
    });
  },

  endMatch: () => {
    set({ session: null });
  },

  beginSpin: () => {
    set((state) => {
      if (!state.session) return state;
      return {
        session: {
          ...state.session,
          phase: 'spinning',
          isCrownChallenge: false,
          targetCharacter: null,
          currentQuestionId: null,
        },
      };
    });
  },

  startCrownPick: () => {
    set((state) => {
      if (!state.session) return state;
      return {
        session: {
          ...state.session,
          phase: 'crown-pick',
          isCrownChallenge: true,
        },
      };
    });
  },

  startQuestion: (characterId, questionId, isCrownChallenge) => {
    set((state) => {
      if (!state.session) return state;
      const used = state.session.usedQuestionIds.includes(questionId)
        ? state.session.usedQuestionIds
        : [...state.session.usedQuestionIds, questionId];
      return {
        session: {
          ...state.session,
          phase: 'question',
          targetCharacter: characterId,
          currentQuestionId: questionId,
          isCrownChallenge,
          usedQuestionIds: used,
        },
      };
    });
  },

  setAnswerPhase: () => {
    set((state) => {
      if (!state.session) return state;
      return {
        session: {
          ...state.session,
          phase: 'answer',
        },
      };
    });
  },

  advanceAfterCorrect: (awardedCrownCharacter) => {
    const current = get().session;
    if (!current) return { won: false, needsCrownPick: false };

    const players = [...current.players];
    const active = players[current.currentPlayerIndex];
    if (!active) return { won: false, needsCrownPick: false };

    const updatedCrowns =
      awardedCrownCharacter && !active.crowns.includes(awardedCrownCharacter)
        ? [...active.crowns, awardedCrownCharacter]
        : active.crowns;

    const won = updatedCrowns.length >= current.targetCrowns;
    const nextStreak = awardedCrownCharacter ? 0 : active.streak + 1;
    const needsCrownPick = !won && !awardedCrownCharacter && nextStreak >= 3;

    players[current.currentPlayerIndex] = {
      ...active,
      crowns: updatedCrowns,
      streak: needsCrownPick ? 0 : nextStreak,
      correctCount: active.correctCount + 1,
    };

    set({
      session: {
        ...current,
        players,
        phase: won ? 'finished' : needsCrownPick ? 'crown-pick' : 'spinning',
        isCrownChallenge: needsCrownPick,
        targetCharacter: null,
        currentQuestionId: null,
        winnerId: won ? active.id : null,
      },
    });

    return { won, needsCrownPick };
  },

  advanceAfterWrong: () => {
    const current = get().session;
    if (!current) return;

    const players = [...current.players];
    const active = players[current.currentPlayerIndex];
    if (active) {
      // Al fallar o agotarse el tiempo, conserva sus coronas y reinicia la racha del turno.
      players[current.currentPlayerIndex] = {
        ...active,
        streak: 0,
        wrongCount: active.wrongCount + 1,
      };
    }

    const nextIndex = (current.currentPlayerIndex + 1) % players.length;

    set({
      session: {
        ...current,
        players,
        currentPlayerIndex: nextIndex,
        phase: 'handoff',
        isCrownChallenge: false,
        targetCharacter: null,
        currentQuestionId: null,
      },
    });
  },
}));
