import joseImg from '../assets/characters/jose.webp';
import moisesImg from '../assets/characters/moises.webp';
import josueImg from '../assets/characters/josue.webp';
import eliasImg from '../assets/characters/elias.webp';
import eliseoImg from '../assets/characters/eliseo.webp';
import jeremiasImg from '../assets/characters/jeremias.webp';
import type { CharacterId, CharacterMeta } from '../types/quiz';

export const CHARACTERS: readonly CharacterMeta[] = [
  {
    id: 'jose',
    order: 1,
    name: 'José, hijo de Jacob',
    shortName: 'José',
    subtitle: 'Túnica de colores y sueños',
    readingRange: 'Génesis 30–50.',
    expectedQuestionCount: 43,
    colors: {
      primary: '#F59E0B',
      dark: '#B45309',
      soft: '#FEF3C7',
      textOnPrimary: '#451A03',
      textOnSoft: '#78350F',
    },
    imageSrc: joseImg,
  },
  {
    id: 'moises',
    order: 2,
    name: 'Moisés',
    shortName: 'Moisés',
    subtitle: 'Tablas de la ley y zarza ardiente',
    readingRange: 'Éxodo 1–40; Levítico; Números; Deuteronomio.',
    expectedQuestionCount: 53,
    colors: {
      primary: '#2563EB',
      dark: '#1E40AF',
      soft: '#DBEAFE',
      textOnPrimary: '#FFFFFF',
      textOnSoft: '#1E3A8A',
    },
    imageSrc: moisesImg,
  },
  {
    id: 'josue',
    order: 3,
    name: 'Josué',
    shortName: 'Josué',
    subtitle: 'Trompetas y muros de Jericó',
    readingRange: 'Éxodo 17; Números 13–14; Josué 1–24.',
    expectedQuestionCount: 42,
    colors: {
      primary: '#DC2626',
      dark: '#991B1B',
      soft: '#FEE2E2',
      textOnPrimary: '#FFFFFF',
      textOnSoft: '#991B1B',
    },
    imageSrc: josueImg,
  },
  {
    id: 'elias',
    order: 4,
    name: 'Elías, el profeta de fuego',
    shortName: 'Elías',
    subtitle: 'Fuego del cielo y Carmelo',
    readingRange: '1 Reyes 17–21; 2 Reyes 1–2.',
    expectedQuestionCount: 39,
    colors: {
      primary: '#F97316',
      dark: '#C2410C',
      soft: '#FFEDD5',
      textOnPrimary: '#431407',
      textOnSoft: '#9A3412',
    },
    imageSrc: eliasImg,
  },
  {
    id: 'eliseo',
    order: 5,
    name: 'Eliseo, el profeta de los milagros',
    shortName: 'Eliseo',
    subtitle: 'Manto y vasija de aceite',
    readingRange: '1 Reyes 19:19-21; 2 Reyes 2–13.',
    expectedQuestionCount: 39,
    colors: {
      primary: '#047857',
      dark: '#065F46',
      soft: '#D1FAE5',
      textOnPrimary: '#FFFFFF',
      textOnSoft: '#065F46',
    },
    imageSrc: eliseoImg,
  },
  {
    id: 'jeremias',
    order: 6,
    name: 'Jeremías, el profeta llorón',
    shortName: 'Jeremías',
    subtitle: 'Pergamino y vasija de barro',
    readingRange: 'Jeremías 1–52; 2 Reyes 22–25; 2 Crónicas 34–36.',
    expectedQuestionCount: 47,
    colors: {
      primary: '#7C3AED',
      dark: '#5B21B6',
      soft: '#EDE9FE',
      textOnPrimary: '#FFFFFF',
      textOnSoft: '#5B21B6',
    },
    imageSrc: jeremiasImg,
  },
];

export const CHARACTER_MAP: Record<CharacterId, CharacterMeta> = CHARACTERS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CharacterId, CharacterMeta>,
);
