import { CheckCircle2, Clock, BookMarked, XCircle } from 'lucide-react';
import { CHARACTER_MAP } from '../../data/characters';
import type { Question } from '../../types/quiz';
import { ClayButton } from '../ui/ClayButton';
import { ClaySheet } from '../ui/ClaySheet';

export type AnswerOutcome = 'correct' | 'wrong' | 'timeout';

interface AnswerSheetProps {
  open: boolean;
  question: Question | null;
  outcome: AnswerOutcome;
  extraNote?: string;
  nextLabel?: string;
  onNext: () => void;
}

export function AnswerSheet({
  open,
  question,
  outcome,
  extraNote,
  nextLabel = 'Siguiente',
  onNext,
}: AnswerSheetProps) {
  if (!question) return null;

  const charMeta = CHARACTER_MAP[question.characterId];
  const answerLines = question.officialAnswer.split('\n').filter((l) => l.trim().length > 0);

  const meta =
    outcome === 'correct'
      ? {
          title: '¡Correcto!',
          bg: '#D1FAE5',
          fg: '#065F46',
          Icon: CheckCircle2,
          btnVariant: 'success' as const,
        }
      : outcome === 'timeout'
        ? {
            title: 'Se acabó el tiempo',
            bg: '#FEF3C7',
            fg: '#92400E',
            Icon: Clock,
            btnVariant: 'gold' as const,
          }
        : {
            title: 'Casi — aprende la respuesta',
            bg: '#FEE2E2',
            fg: '#991B1B',
            Icon: XCircle,
            btnVariant: 'primary' as const,
          };

  const StatusIcon = meta.Icon;

  return (
    <ClaySheet open={open} ariaLabel={meta.title}>
      <div className="space-y-4">
        <div
          className="flex items-center gap-3 rounded-[20px] p-3.5"
          style={{ backgroundColor: meta.bg, color: meta.fg }}
        >
          <StatusIcon className="h-7 w-7 shrink-0" strokeWidth={2.5} />
          <div className="min-w-0">
            <p className="font-display text-xl font-bold leading-tight">{meta.title}</p>
            {extraNote && (
              <p className="text-sm font-semibold opacity-95 mt-0.5">{extraNote}</p>
            )}
          </div>
        </div>

        <div className="rounded-[22px] bg-[#FFF8EE] p-4 border-2 border-[#E7D8C3]">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span
              className="rounded-full px-2.5 py-0.5 text-xs font-extrabold"
              style={{ backgroundColor: charMeta.colors.soft, color: charMeta.colors.textOnSoft }}
            >
              {charMeta.shortName} · #{question.order}
            </span>
            {question.citation && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#475569]">
                <BookMarked className="h-3.5 w-3.5" />
                {question.citation}
              </span>
            )}
          </div>

          <p className="mb-1.5 text-xs font-bold text-[#64748B]">
            Respuesta oficial del cuestionario:
          </p>
          {answerLines.length > 1 ? (
            <ul className="scalable-body space-y-1 font-semibold text-[#1E293B]">
              {answerLines.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          ) : (
            <p className="scalable-body font-bold text-[#1E293B]">{question.officialAnswer}</p>
          )}
        </div>

        <ClayButton variant={meta.btnVariant} size="lg" fullWidth onClick={onNext}>
          {nextLabel}
        </ClayButton>
      </div>
    </ClaySheet>
  );
}
