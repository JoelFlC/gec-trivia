import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { sfx } from '../audio/sfx';
import { computeUnlockedAchievements } from '../engine/progression';
import type { CareerSplitMilestone } from '../types/game';
import type {
  AvatarConfig,
  CareerRecord,
  KidTimerLimit,
  PaceMode,
  Profile,
  TextScale,
  TtsRateMode,
} from '../types/profile';
import type { CharacterId } from '../types/quiz';

export const MAX_PROFILES = 5;

function createEmptyCareerRecord(): CareerRecord {
  return {
    bestStreak: 0,
    bestAvgSecondsPerQuestion: null,
    splitsMs: {},
    fullClearMs: null,
  };
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export interface CreateProfileInput {
  name: string;
  avatar: AvatarConfig;
  paceMode: PaceMode;
  kidTimerLimit: KidTimerLimit;
  textScale: TextScale;
  preferredVoiceURI?: string;
  ttsRate?: TtsRateMode;
}

export interface CareerRunSummary {
  extremeMode: boolean;
  bestStreak: number;
  correctCount: number;
  totalActiveMs: number;
  splitsHit: Partial<Record<CareerSplitMilestone, number>>;
  completedAll: boolean;
}

interface AppStoreState {
  profiles: Profile[];
  activeProfileId: string | null;
  soundMuted: boolean;
  storageError: string | null;

  clearStorageError: () => void;
  toggleSoundMuted: () => void;
  setSoundMuted: (muted: boolean) => void;

  createProfile: (input: CreateProfileInput) => { ok: true; profile: Profile } | { ok: false; error: string };
  updateProfile: (id: string, patch: Partial<CreateProfileInput>) => void;
  deleteProfile: (id: string) => void;
  selectProfile: (id: string | null) => void;
  setActiveTextScale: (scale: TextScale) => void;

  recordAnswer: (questionId: string, isCorrect: boolean) => void;
  setStudyCursor: (characterId: CharacterId, orderIndex: number) => void;
  recordAdventureResult: (won: boolean) => void;
  updateCareerRecords: (summary: CareerRunSummary) => string[];
  importProfiles: (
    incoming: Profile[],
    mode: 'replace-all' | 'merge',
  ) => { ok: true; count: number } | { ok: false; error: string };
}

let quotaListener: ((msg: string) => void) | null = null;

const safeLocalStorage: StateStorage = {
  getItem: (name: string) => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string) => {
    try {
      window.localStorage.setItem(name, value);
    } catch (err) {
      const isQuota =
        err instanceof DOMException &&
        (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
      if (isQuota) {
        quotaListener?.('No queda espacio en el almacenamiento local del dispositivo. Prueba eliminar perfiles o fotos antiguas.');
      } else {
        quotaListener?.('No se pudo guardar tu progreso localmente en este navegador.');
      }
    }
  },
  removeItem: (name: string) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // noop
    }
  },
};

function updateProfileList(
  profiles: Profile[],
  activeProfileId: string | null,
  updater: (profile: Profile) => Profile,
): Profile[] {
  if (!activeProfileId) return profiles;
  return profiles.map((p) => {
    if (p.id !== activeProfileId) return p;
    const updated = updater(p);
    return {
      ...updated,
      achievements: computeUnlockedAchievements(updated),
    };
  });
}

export const useAppStore = create<AppStoreState>()(
  persist(
    (set, get) => {
      quotaListener = (msg: string) => {
        set({ storageError: msg });
      };

      return {
        profiles: [],
        activeProfileId: null,
        soundMuted: false,
        storageError: null,

        clearStorageError: () => set({ storageError: null }),

        toggleSoundMuted: () => {
          const next = !get().soundMuted;
          sfx.setMuted(next);
          set({ soundMuted: next });
        },

        setSoundMuted: (muted: boolean) => {
          sfx.setMuted(muted);
          set({ soundMuted: muted });
        },

        createProfile: (input) => {
          const state = get();
          if (state.profiles.length >= MAX_PROFILES) {
            return { ok: false, error: `Ya tienes el máximo de ${MAX_PROFILES} perfiles locales.` };
          }
          const cleanName = input.name.trim().slice(0, 20);
          if (!cleanName) {
            return { ok: false, error: 'Escribe un nombre para el perfil.' };
          }
          const profile: Profile = {
            id: createId('perfil'),
            name: cleanName,
            avatar: input.avatar,
            paceMode: input.paceMode,
            kidTimerLimit: input.kidTimerLimit,
            textScale: input.textScale,
            preferredVoiceURI: input.preferredVoiceURI ?? '',
            ttsRate: input.ttsRate ?? 'normal',
            createdAt: Date.now(),
            questionProgress: {},
            stats: {
              totalAnswered: 0,
              totalCorrect: 0,
              adventureWins: 0,
              adventureGamesPlayed: 0,
              currentWinStreak: 0,
              bestAnswerStreak: 0,
            },
            careerRecords: {
              standard: createEmptyCareerRecord(),
              extreme: createEmptyCareerRecord(),
            },
            achievements: [],
            studyCursor: {},
          };

          set({
            profiles: [...state.profiles, profile],
            activeProfileId: profile.id,
          });
          return { ok: true, profile };
        },

        updateProfile: (id, patch) => {
          set((state) => ({
            profiles: state.profiles.map((p) => {
              if (p.id !== id) return p;
              return {
                ...p,
                name: patch.name !== undefined ? patch.name.trim().slice(0, 20) || p.name : p.name,
                avatar: patch.avatar ?? p.avatar,
                paceMode: patch.paceMode ?? p.paceMode,
                kidTimerLimit: patch.kidTimerLimit ?? p.kidTimerLimit,
                textScale: patch.textScale ?? p.textScale,
                preferredVoiceURI:
                  patch.preferredVoiceURI !== undefined
                    ? patch.preferredVoiceURI
                    : (p.preferredVoiceURI ?? ''),
                ttsRate: patch.ttsRate ?? p.ttsRate ?? 'normal',
              };
            }),
          }));
        },

        deleteProfile: (id) => {
          set((state) => {
            const remaining = state.profiles.filter((p) => p.id !== id);
            const nextActive =
              state.activeProfileId === id ? (remaining[0]?.id ?? null) : state.activeProfileId;
            return {
              profiles: remaining,
              activeProfileId: nextActive,
            };
          });
        },

        selectProfile: (id) => {
          set({ activeProfileId: id });
        },

        setActiveTextScale: (scale) => {
          set((state) => ({
            profiles: updateProfileList(state.profiles, state.activeProfileId, (p) => ({
              ...p,
              textScale: scale,
            })),
          }));
        },

        recordAnswer: (questionId, isCorrect) => {
          set((state) => ({
            profiles: updateProfileList(state.profiles, state.activeProfileId, (p) => {
              const prev = p.questionProgress[questionId];
              const nextProgress = {
                status: isCorrect ? ('mastered' as const) : ('failed' as const),
                attempts: (prev?.attempts ?? 0) + 1,
                correctCount: (prev?.correctCount ?? 0) + (isCorrect ? 1 : 0),
                wrongCount: (prev?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
                lastAnsweredAt: Date.now(),
              };
              const nextWinStreak = isCorrect ? p.stats.currentWinStreak + 1 : 0;
              return {
                ...p,
                questionProgress: {
                  ...p.questionProgress,
                  [questionId]: nextProgress,
                },
                stats: {
                  ...p.stats,
                  totalAnswered: p.stats.totalAnswered + 1,
                  totalCorrect: p.stats.totalCorrect + (isCorrect ? 1 : 0),
                  currentWinStreak: nextWinStreak,
                  bestAnswerStreak: Math.max(p.stats.bestAnswerStreak, nextWinStreak),
                },
              };
            }),
          }));
        },

        setStudyCursor: (characterId, orderIndex) => {
          set((state) => ({
            profiles: updateProfileList(state.profiles, state.activeProfileId, (p) => ({
              ...p,
              studyCursor: {
                ...p.studyCursor,
                [characterId]: orderIndex,
              },
            })),
          }));
        },

        recordAdventureResult: (won) => {
          set((state) => ({
            profiles: updateProfileList(state.profiles, state.activeProfileId, (p) => ({
              ...p,
              stats: {
                ...p.stats,
                adventureGamesPlayed: p.stats.adventureGamesPlayed + 1,
                adventureWins: p.stats.adventureWins + (won ? 1 : 0),
              },
            })),
          }));
        },

        updateCareerRecords: (summary) => {
          const newRecords: string[] = [];
          const bucketKey = summary.extremeMode ? 'extreme' : 'standard';

          set((state) => ({
            profiles: updateProfileList(state.profiles, state.activeProfileId, (p) => {
              const prev = p.careerRecords[bucketKey];
              const nextSplits = { ...prev.splitsMs };
              const nextRecord: CareerRecord = {
                bestStreak: prev.bestStreak,
                bestAvgSecondsPerQuestion: prev.bestAvgSecondsPerQuestion,
                splitsMs: nextSplits,
                fullClearMs: prev.fullClearMs,
              };

              if (summary.bestStreak > prev.bestStreak) {
                nextRecord.bestStreak = summary.bestStreak;
                newRecords.push(`Nueva mejor racha: ${summary.bestStreak}`);
              }

              if (summary.correctCount > 0 && summary.totalActiveMs > 0) {
                const avg = Number((summary.totalActiveMs / 1000 / summary.correctCount).toFixed(1));
                if (prev.bestAvgSecondsPerQuestion === null || avg < prev.bestAvgSecondsPerQuestion) {
                  nextRecord.bestAvgSecondsPerQuestion = avg;
                  newRecords.push(`Mejor ritmo: ${avg} s/pregunta`);
                }
              }

              const milestones: CareerSplitMilestone[] = [10, 25, 50, 100];
              for (const m of milestones) {
                const hitMs = summary.splitsHit[m];
                if (hitMs !== undefined) {
                  const prevSplit = prev.splitsMs[m];
                  if (prevSplit === undefined || hitMs < prevSplit) {
                    nextSplits[m] = hitMs;
                    newRecords.push(`Récord en ${m} aciertos`);
                  }
                }
              }

              if (summary.completedAll && summary.totalActiveMs > 0) {
                if (prev.fullClearMs === null || summary.totalActiveMs < prev.fullClearMs) {
                  nextRecord.fullClearMs = summary.totalActiveMs;
                  newRecords.push('Récord de carrera completa');
                }
              }

              return {
                ...p,
                careerRecords: {
                  ...p.careerRecords,
                  [bucketKey]: nextRecord,
                },
              };
            }),
          }));

          return newRecords;
        },

        importProfiles: (incoming, mode) => {
          const state = get();
          if (mode === 'replace-all') {
            if (incoming.length > MAX_PROFILES) {
              return { ok: false, error: `El archivo supera el límite de ${MAX_PROFILES} perfiles.` };
            }
            const next = incoming.map((p) => ({
              ...p,
              achievements: computeUnlockedAchievements(p),
            }));
            set({
              profiles: next,
              activeProfileId: next[0]?.id ?? null,
            });
            return { ok: true, count: next.length };
          }

          // mode === 'merge': actualizar si mismo ID, agregar si hay espacio
          const merged = [...state.profiles];
          for (const p of incoming) {
            const idx = merged.findIndex((item) => item.id === p.id);
            const normalized = {
              ...p,
              achievements: computeUnlockedAchievements(p),
            };
            if (idx >= 0) {
              merged[idx] = normalized;
            } else {
              if (merged.length >= MAX_PROFILES) {
                return {
                  ok: false,
                  error: `No hay espacio para importar "${p.name}". Elimina un perfil o usa "Reemplazar todos".`,
                };
              }
              merged.push(normalized);
            }
          }

          set({
            profiles: merged,
            activeProfileId: state.activeProfileId ?? merged[0]?.id ?? null,
          });
          return { ok: true, count: incoming.length };
        },
      };
    },
    {
      name: 'gec-trivia-storage-v1',
      version: 1,
      storage: createJSONStorage(() => safeLocalStorage),
      // Persistimos estrictamente los perfiles, el perfil activo y el ajuste de silencio.
      partialize: (state) => ({
        profiles: state.profiles,
        activeProfileId: state.activeProfileId,
        soundMuted: state.soundMuted,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          sfx.setMuted(state.soundMuted);
        }
      },
    },
  ),
);

export function selectActiveProfile(state: AppStoreState): Profile | null {
  if (!state.activeProfileId) return null;
  return state.profiles.find((p) => p.id === state.activeProfileId) ?? null;
}
