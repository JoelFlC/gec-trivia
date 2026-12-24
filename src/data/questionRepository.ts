import type { CharacterId, Question } from '../types/quiz';
import joseQuestions from './questions/jose.json';
import moisesQuestions from './questions/moises.json';
import josueQuestions from './questions/josue.json';
import eliasQuestions from './questions/elias.json';
import eliseoQuestions from './questions/eliseo.json';
import jeremiasQuestions from './questions/jeremias.json';

/**
 * Capa única de acceso al banco de preguntas.
 * Fase 6 completada: carga estáticamente los 6 archivos particionados
 * (263 preguntas totales, 100% offline-first precacheadas por Workbox).
 */
export type QuestionDataSource = 'mock' | 'full';

export const DATA_SOURCE: QuestionDataSource = 'full';

export type CharacterQuestionBanks = Record<CharacterId, Question[]>;

export const DOCUMENT_INTRO = {
  title: 'Cuestionario Bíblico: Los hechos importantes de seis grandes personajes de la Biblia',
  focus: 'Teológico, histórico y formativo',
  paragraphs: [
    'Este material presenta un cuestionario bíblico de los personajes José, Moisés, Josué, Elías, Eliseo y Jeremías. Cada acontecimiento está formulado como pregunta e incluye su respuesta y la respectiva cita bíblica.',
    'El contenido está organizado cronológicamente para facilitar su estudio, memorización, enseñanza y utilización en concursos bíblicos juveniles.',
    'Las respuestas procuran ser breves, claras y fieles al relato bíblico. Se incluyen los acontecimientos principales de sus vidas y ministerios, sin limitarse únicamente a sus milagros.',
  ],
} as const;

export function mergeCharacterQuestionBanks(banks: CharacterQuestionBanks): Question[] {
  const orderedIds: CharacterId[] = ['jose', 'moises', 'josue', 'elias', 'eliseo', 'jeremias'];
  return orderedIds.flatMap((id) =>
    [...banks[id]].sort((a, b) => a.order - b.order),
  );
}

const ACTIVE_QUESTIONS: Question[] = mergeCharacterQuestionBanks({
  jose: joseQuestions as Question[],
  moises: moisesQuestions as Question[],
  josue: josueQuestions as Question[],
  elias: eliasQuestions as Question[],
  eliseo: eliseoQuestions as Question[],
  jeremias: jeremiasQuestions as Question[],
});

const QUESTIONS_BY_ID = new Map<string, Question>(
  ACTIVE_QUESTIONS.map((q) => [q.id, q]),
);

const QUESTIONS_BY_CHARACTER = new Map<CharacterId, Question[]>();
for (const q of ACTIVE_QUESTIONS) {
  const list = QUESTIONS_BY_CHARACTER.get(q.characterId) ?? [];
  list.push(q);
  QUESTIONS_BY_CHARACTER.set(q.characterId, list);
}
for (const list of QUESTIONS_BY_CHARACTER.values()) {
  list.sort((a, b) => a.order - b.order);
}

export function getAllQuestions(): Question[] {
  return ACTIVE_QUESTIONS;
}

export function getTotalQuestionCount(): number {
  return ACTIVE_QUESTIONS.length;
}

export function getQuestionsByCharacter(characterId: CharacterId): Question[] {
  return QUESTIONS_BY_CHARACTER.get(characterId) ?? [];
}

export function getQuestionById(id: string): Question | undefined {
  return QUESTIONS_BY_ID.get(id);
}

export function getQuestionsByIds(ids: readonly string[]): Question[] {
  const seen = new Set<string>();
  const result: Question[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    const found = QUESTIONS_BY_ID.get(id);
    if (found) {
      seen.add(id);
      result.push(found);
    }
  }
  return result;
}
