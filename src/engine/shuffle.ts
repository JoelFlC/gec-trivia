import type { Question, ShuffledOption } from '../types/quiz';

const OPTION_LABELS: readonly ['A', 'B', 'C', 'D'] = ['A', 'B', 'C', 'D'];

export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    const swap = copy[j];
    if (temp !== undefined && swap !== undefined) {
      copy[i] = swap;
      copy[j] = temp;
    }
  }
  return copy;
}

export function buildShuffledOptions(question: Question): ShuffledOption[] {
  const raw = [
    { id: `${question.id}-c`, text: question.correctOption, isCorrect: true },
    { id: `${question.id}-d0`, text: question.distractors[0], isCorrect: false },
    { id: `${question.id}-d1`, text: question.distractors[1], isCorrect: false },
    { id: `${question.id}-d2`, text: question.distractors[2], isCorrect: false },
  ];

  const mixed = shuffleArray(raw);
  return mixed.map((opt, idx) => ({
    ...opt,
    label: OPTION_LABELS[idx] ?? 'A',
  }));
}
