export type CharacterId = 'jose' | 'moises' | 'josue' | 'elias' | 'eliseo' | 'jeremias';

export interface CharacterColors {
  primary: string;
  dark: string;
  soft: string;
  textOnPrimary: string;
  textOnSoft: string;
}

export interface CharacterMeta {
  id: CharacterId;
  order: number;
  name: string;
  shortName: string;
  subtitle: string;
  readingRange: string;
  expectedQuestionCount: number;
  colors: CharacterColors;
  imageSrc: string;
}

export interface Question {
  id: string;
  characterId: CharacterId;
  order: number;
  question: string;
  officialAnswer: string;
  citation: string | null;
  bibleHint: string;
  correctOption: string;
  distractors: [string, string, string];
}

export interface ShuffledOption {
  id: string;
  label: 'A' | 'B' | 'C' | 'D';
  text: string;
  isCorrect: boolean;
}
