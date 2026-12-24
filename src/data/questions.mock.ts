import type { Question } from '../types/quiz';

/**
 * Dataset mock con 18 preguntas reales extraídas fielmente de
 * `CUESTIONARIO BÍBLICO_5_PERSONAJES.pdf` (3 por personaje).
 * Incluye intencionalmente:
 * - moises-18 (respuesta multilínea numerada: las 10 plagas)
 * - josue-03 (respuesta ultra corta: "Oseas.")
 * - jeremias-46 (citation: null, bibleHint explícita)
 *
 * En la Fase 6 este mock será reemplazado limpiamente por los 6 archivos
 * particionados en `src/data/questions/*.json` vía `questionRepository.ts`.
 */
export const MOCK_QUESTIONS: Question[] = [
  // === JOSÉ (3) ===
  {
    id: 'jose-01',
    characterId: 'jose',
    order: 1,
    question: '¿Quiénes fueron los padres de José?',
    officialAnswer: 'Jacob fue su padre y Raquel su madre.',
    citation: 'Génesis 30:22-24',
    bibleHint: 'Génesis 30',
    correctOption: 'Jacob y Raquel',
    distractors: ['Jacob y Lea', 'Isaac y Rebeca', 'Abraham y Sara'],
  },
  {
    id: 'jose-03',
    characterId: 'jose',
    order: 3,
    question: '¿Qué regalo especial recibió José de su padre?',
    officialAnswer: 'Una túnica de diversos colores.',
    citation: 'Génesis 37:3',
    bibleHint: 'Génesis 37',
    correctOption: 'Una túnica de diversos colores',
    distractors: ['Un anillo de sello real', 'Una copa de plata fina', 'Una vara de almendro'],
  },
  {
    id: 'jose-25',
    characterId: 'jose',
    order: 25,
    question: '¿Qué nombre egipcio recibió José?',
    officialAnswer: 'Zafnat-panea.',
    citation: 'Génesis 41:45',
    bibleHint: 'Génesis 41',
    correctOption: 'Zafnat-panea',
    distractors: ['Potifera', 'Melquisedec', 'Senaquerib'],
  },

  // === MOISÉS (3) ===
  {
    id: 'moises-11',
    characterId: 'moises',
    order: 11,
    question: '¿Cómo se manifestó Dios a Moisés en el monte Horeb?',
    officialAnswer: 'Por medio de una zarza que ardía en fuego, pero no se consumía.',
    citation: 'Éxodo 3:1-6',
    bibleHint: 'Éxodo 3',
    correctOption: 'En una zarza que ardía sin consumirse',
    distractors: [
      'En un silbo apacible y delicado',
      'En una columna de nube sobre el río',
      'En un carro de caballos de fuego',
    ],
  },
  {
    id: 'moises-18',
    characterId: 'moises',
    order: 18,
    question: '¿Cuáles fueron las diez plagas que Dios envió sobre Egipto?',
    officialAnswer: [
      '1. Agua convertida en sangre.',
      '2. Ranas.',
      '3. Piojos o mosquitos.',
      '4. Moscas.',
      '5. Peste sobre el ganado.',
      '6. Úlceras.',
      '7. Granizo.',
      '8. Langostas.',
      '9. Tinieblas.',
      '10. Muerte de los primogénitos.',
    ].join('\n'),
    citation: 'Éxodo 7–12',
    bibleHint: 'Éxodo 7–12',
    correctOption: 'Sangre, ranas, piojos, moscas, peste, úlceras, granizo, langostas, tinieblas y primogénitos',
    distractors: [
      'Sequía, terremoto, fuego, serpientes, peste, granizo, lepra, langostas, niebla y hambre',
      'Sangre, sapos, abejas, polvo, sequía, fiebre, nieve, cuervos, eclipse y escasez',
      'Vino amargo, ranas, hormigas, plaga, ceniza, úlceras, tormenta, orugas, sueño y guerra',
    ],
  },
  {
    id: 'moises-52',
    characterId: 'moises',
    order: 52,
    question: '¿Qué edad tenía Moisés cuando murió?',
    officialAnswer: 'Tenía 120 años; sus ojos nunca se oscurecieron ni perdió su vigor.',
    citation: 'Deuteronomio 34:7',
    bibleHint: 'Deuteronomio 34',
    correctOption: '120 años',
    distractors: ['110 años', '130 años', '95 años'],
  },

  // === JOSUÉ (3) ===
  {
    id: 'josue-03',
    characterId: 'josue',
    order: 3,
    question: '¿Qué nombre tenía Josué antes de que Moisés se lo cambiara?',
    officialAnswer: 'Oseas.',
    citation: 'Números 13:16',
    bibleHint: 'Números 13',
    correctOption: 'Oseas',
    distractors: ['Caleb', 'Eleazar', 'Otoniel'],
  },
  {
    id: 'josue-19',
    characterId: 'josue',
    order: 19,
    question: '¿Cómo cayeron los muros de Jericó?',
    officialAnswer: 'Después de la séptima vuelta del séptimo día, el pueblo gritó y los muros cayeron.',
    citation: 'Josué 6:15-20',
    bibleHint: 'Josué 6',
    correctOption: 'Tras la séptima vuelta del séptimo día, el pueblo gritó y cayeron',
    distractors: [
      'Con arietes de bronce preparados durante siete semanas',
      'Por un terremoto ocurrido mientras dormían los guardias',
      'Cuando Josué golpeó la puerta principal con su vara',
    ],
  },
  {
    id: 'josue-37',
    characterId: 'josue',
    order: 37,
    question: '¿Qué declaración de compromiso hizo Josué respecto a su familia?',
    officialAnswer: '«Yo y mi casa serviremos a Jehová».',
    citation: 'Josué 24:15',
    bibleHint: 'Josué 24',
    correctOption: '«Yo y mi casa serviremos a Jehová»',
    distractors: [
      '«Jehová es mi pastor, nada me faltará»',
      '«Heme aquí, envíame a mí»',
      '«El principio de la sabiduría es el temor de Jehová»',
    ],
  },

  // === ELÍAS (3) ===
  {
    id: 'elias-01',
    characterId: 'elias',
    order: 1,
    question: '¿De dónde era originario el profeta Elías?',
    officialAnswer: 'Era de Tisbé, en Galaad.',
    citation: '1 Reyes 17:1',
    bibleHint: '1 Reyes 17',
    correctOption: 'De Tisbé, en Galaad',
    distractors: ['De Anatot, en Benjamín', 'De Abel-mehola, en Samaria', 'De Belén, en Judá'],
  },
  {
    id: 'elias-14',
    characterId: 'elias',
    order: 14,
    question: '¿Cuántos profetas de Baal participaron en el desafío?',
    officialAnswer: 'Cuatrocientos cincuenta profetas de Baal.',
    citation: '1 Reyes 18:22',
    bibleHint: '1 Reyes 18',
    correctOption: '450 profetas de Baal',
    distractors: ['300 profetas de Baal', '150 profetas de Baal', '600 profetas de Baal'],
  },
  {
    id: 'elias-37',
    characterId: 'elias',
    order: 37,
    question: '¿Cómo fue llevado Elías al cielo?',
    officialAnswer: 'Fue llevado en un torbellino, mientras aparecía un carro de fuego con caballos de fuego que separó a ambos profetas.',
    citation: '2 Reyes 2:11',
    bibleHint: '2 Reyes 2',
    correctOption: 'En un torbellino, con un carro y caballos de fuego',
    distractors: [
      'En una nube luminosa desde la cima del monte Carmelo',
      'Sobre una columna de agua que se elevó del Jordán',
      'En un sueño profundo dentro de la cueva de Horeb',
    ],
  },

  // === ELISEO (3) ===
  {
    id: 'eliseo-05',
    characterId: 'eliseo',
    order: 5,
    question: '¿Qué pidió Eliseo a Elías antes de que fuera llevado al cielo?',
    officialAnswer: 'Pidió una doble porción de su espíritu.',
    citation: '2 Reyes 2:9',
    bibleHint: '2 Reyes 2',
    correctOption: 'Una doble porción de su espíritu',
    distractors: [
      'Su túnica bordada y su báculo de madera',
      'Ser nombrado sumo sacerdote en Samaria',
      'Llevar la corona de hierro del rey de Israel',
    ],
  },
  {
    id: 'eliseo-20',
    characterId: 'eliseo',
    order: 20,
    question: '¿Qué instrucciones le dio Eliseo a Naamán para que fuera sanado?',
    officialAnswer: 'Le ordenó lavarse siete veces en el río Jordán.',
    citation: '2 Reyes 5:9-10',
    bibleHint: '2 Reyes 5',
    correctOption: 'Lavarse siete veces en el río Jordán',
    distractors: [
      'Ayunar tres días en el monte Carmelo',
      'Traer diez siclos de plata al altar de Gilgal',
      'Bañarse en las fuentes de agua salada de Jericó',
    ],
  },
  {
    id: 'eliseo-25',
    characterId: 'eliseo',
    order: 25,
    question: '¿Qué milagro realizó Eliseo cuando un hijo de los profetas perdió un hacha en el río?',
    officialAnswer: 'Hizo flotar el hierro del hacha después de arrojar un palo al agua.',
    citation: '2 Reyes 6:1-7',
    bibleHint: '2 Reyes 6',
    correctOption: 'Arrojó un palo al agua e hizo flotar el hierro del hacha',
    distractors: [
      'Secó todo el cauce del río con el manto de Elías',
      'Transformó una piedra en una nueva hoja de bronce',
      'Envió dos ángeles para recoger el hierro del fondo',
    ],
  },

  // === JEREMÍAS (3) ===
  {
    id: 'jeremias-22',
    characterId: 'jeremias',
    order: 22,
    question: '¿Cuántos años de cautiverio anunció Jeremías para Judá bajo Babilonia?',
    officialAnswer: 'Setenta años.',
    citation: 'Jeremías 25:11-12',
    bibleHint: 'Jeremías 25',
    correctOption: 'Setenta años',
    distractors: ['Cuarenta años', 'Cien años', 'Doce años'],
  },
  {
    id: 'jeremias-34',
    characterId: 'jeremias',
    order: 34,
    question: '¿Quién intervino para rescatar a Jeremías de la cisterna?',
    officialAnswer: 'Ebed-melec, un etíope que pidió autorización al rey y organizó su rescate.',
    citation: 'Jeremías 38:7-13',
    bibleHint: 'Jeremías 38',
    correctOption: 'Ebed-melec, un etíope del palacio del rey',
    distractors: [
      'Baruc, el escriba fiel de Anatot',
      'Gedalías, el gobernador de Judá',
      'Pasur, el sacerdote de la entrada del templo',
    ],
  },
  {
    id: 'jeremias-46',
    characterId: 'jeremias',
    order: 46,
    question: '¿Qué libro de lamentaciones está relacionado tradicionalmente con Jeremías?',
    officialAnswer: 'El libro de Lamentaciones, que expresa el dolor por la destrucción de Jerusalén. La tradición judía y cristiana lo ha asociado con Jeremías.',
    citation: null,
    bibleHint: 'Lamentaciones (Antiguo Testamento)',
    correctOption: 'El libro de Lamentaciones',
    distractors: [
      'El libro de Eclesiastés',
      'El libro de los Salmos',
      'El libro de Nahúm',
    ],
  },
];
