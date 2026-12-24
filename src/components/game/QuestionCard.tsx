import { BookOpen, Clock, Crown, Divide, Square, Volume2 } from 'lucide-react';
import crownImg from '../../assets/brand/crown-3d.webp';
import { CHARACTER_MAP } from '../../data/characters';
import type { Question, ShuffledOption } from '../../types/quiz';
import { ClayCard } from '../ui/ClayCard';

interface QuestionCardProps {
  question: Question;
  options: readonly ShuffledOption[];
  isCrownChallenge?: boolean;
  disabled?: boolean;
  selectedOptionId?: string | null;
  eliminatedOptionIds?: readonly string[];
  hintRevealed?: boolean;
  lifelines?: {
    fiftyFifty: boolean;
    bibleHint: boolean;
  };
  onUseFiftyFifty?: () => void;
  onUseBibleHint?: () => void;
  onAnswer: (option: ShuffledOption) => void;
  // Timer display (optional)
  timeRemainingSec?: number | null;
  timeLimitSec?: number | null;
  timerPaused?: boolean;
  // TTS control
  isSpeaking?: boolean;
  ttsError?: string | null;
  onToggleSpeak: () => void;
}

export function QuestionCard({
  question,
  options,
  isCrownChallenge = false,
  disabled = false,
  selectedOptionId = null,
  eliminatedOptionIds = [],
  hintRevealed = false,
  lifelines,
  onUseFiftyFifty,
  onUseBibleHint,
  onAnswer,
  timeRemainingSec = null,
  timeLimitSec = null,
  timerPaused = false,
  isSpeaking = false,
  ttsError = null,
  onToggleSpeak,
}: QuestionCardProps) {
  const charMeta = CHARACTER_MAP[question.characterId];
  const eliminatedSet = new Set(eliminatedOptionIds);

  const ratio =
    timeRemainingSec !== null && timeLimitSec !== null && timeLimitSec > 0
      ? Math.max(0, Math.min(1, timeRemainingSec / timeLimitSec))
      : null;

  const isLowTime = timeRemainingSec !== null && timeRemainingSec <= 5;

  return (
    <div className="space-y-4">
      <ClayCard className="p-4 sm:p-6">
        {/* Category Header */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={charMeta.imageSrc}
              alt={charMeta.shortName}
              className="h-11 w-11 shrink-0 object-contain"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className="font-display text-base font-bold leading-none"
                  style={{ color: charMeta.colors.textOnSoft }}
                >
                  {charMeta.shortName}
                </span>
                {isCrownChallenge && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-extrabold text-[#92400E] border border-[#F59E0B]/40">
                    <img src={crownImg} alt="" className="h-3.5 w-3.5 object-contain" />
                    Corona
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-[#64748B] mt-0.5">
                Pregunta #{question.order}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSpeak}
            aria-label={isSpeaking ? 'Detener lectura en voz alta' : 'Escuchar pregunta y opciones'}
            className={[
              'clay-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full px-3.5 text-sm font-bold border-2 cursor-pointer',
              isSpeaking
                ? 'bg-[#2563EB] text-white border-[#60A5FA]'
                : 'bg-[#FFF8EE] text-[#1E293B] border-[#E7D8C3]',
            ].join(' ')}
          >
            {isSpeaking ? (
              <>
                <Square className="h-4 w-4 fill-current" />
                <span>Detener</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 text-[#2563EB]" />
                <span>Escuchar</span>
              </>
            )}
          </button>
        </div>

        {/* Question Timer (when active) */}
        {ratio !== null && timeRemainingSec !== null && (
          <div className="mb-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span
                className="inline-flex items-center gap-1"
                style={{ color: timerPaused ? '#2563EB' : isLowTime ? '#DC2626' : '#475569' }}
              >
                <Clock className="h-3.5 w-3.5" />
                {timerPaused ? 'Reloj pausado' : 'Tiempo'}
              </span>
              <span
                className="tabular-nums text-sm"
                style={{ color: isLowTime && !timerPaused ? '#DC2626' : '#1E293B' }}
              >
                {Math.ceil(timeRemainingSec)}s
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#E7D8C3]">
              <div
                className="progress-fill-gpu h-full w-full rounded-full"
                style={{
                  transform: `scaleX(${ratio})`,
                  backgroundColor: timerPaused
                    ? '#2563EB'
                    : isLowTime
                      ? '#DC2626'
                      : charMeta.colors.primary,
                }}
              />
            </div>
          </div>
        )}

        {ttsError && (
          <p className="mb-3 rounded-xl bg-[#FEF3C7] px-3 py-2 text-xs font-semibold text-[#78350F]">
            {ttsError}
          </p>
        )}

        {/* Question Stem */}
        <h2 className="scalable-question font-display font-semibold text-[#1E293B] text-balance">
          {question.question}
        </h2>

        {/* Bible Hint Banner */}
        {hintRevealed && (
          <div className="mt-3 flex items-center gap-2 rounded-[16px] bg-[#DBEAFE] px-3.5 py-2.5 text-sm font-bold text-[#1E3A8A] border border-[#93C5FD]">
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>Pista bíblica: {question.bibleHint}</span>
          </div>
        )}

        {/* Lifelines */}
        {lifelines && (onUseFiftyFifty || onUseBibleHint) && (
          <div className="mt-4 flex flex-wrap gap-2">
            {onUseFiftyFifty && (
              <button
                type="button"
                disabled={disabled || !lifelines.fiftyFifty}
                onClick={onUseFiftyFifty}
                className={[
                  'clay-interactive inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-extrabold border-2 cursor-pointer',
                  lifelines.fiftyFifty && !disabled
                    ? 'bg-[#EDE9FE] text-[#5B21B6] border-[#C4B5FD]'
                    : 'bg-[#F1F5F9] text-[#94A3B8] border-[#E2E8F0] opacity-60 cursor-not-allowed',
                ].join(' ')}
              >
                <Divide className="h-4 w-4" />
                50/50
              </button>
            )}
            {onUseBibleHint && (
              <button
                type="button"
                disabled={disabled || !lifelines.bibleHint || hintRevealed}
                onClick={onUseBibleHint}
                className={[
                  'clay-interactive inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-extrabold border-2 cursor-pointer',
                  lifelines.bibleHint && !hintRevealed && !disabled
                    ? 'bg-[#DBEAFE] text-[#1E3A8A] border-[#93C5FD]'
                    : 'bg-[#F1F5F9] text-[#94A3B8] border-[#E2E8F0] opacity-60 cursor-not-allowed',
                ].join(' ')}
              >
                <BookOpen className="h-4 w-4" />
                Pista bíblica
              </button>
            )}
          </div>
        )}
      </ClayCard>

      {/* Options */}
      <div className="grid grid-cols-1 gap-3">
        {options.map((opt) => {
          const isEliminated = eliminatedSet.has(opt.id);
          const isSelected = selectedOptionId === opt.id;
          const isLocked = disabled || isEliminated;

          let bg = '#FFFDF9';
          let border = '#E7D8C3';
          let fg = '#1E293B';
          let badgeBg = charMeta.colors.soft;
          let badgeFg = charMeta.colors.textOnSoft;

          if (disabled && isSelected) {
            if (opt.isCorrect) {
              bg = '#D1FAE5';
              border = '#059669';
              fg = '#065F46';
              badgeBg = '#047857';
              badgeFg = '#FFFFFF';
            } else {
              bg = '#FEE2E2';
              border = '#EF4444';
              fg = '#991B1B';
              badgeBg = '#DC2626';
              badgeFg = '#FFFFFF';
            }
          } else if (disabled && opt.isCorrect) {
            bg = '#D1FAE5';
            border = '#059669';
            fg = '#065F46';
            badgeBg = '#047857';
            badgeFg = '#FFFFFF';
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={isLocked}
              onClick={() => onAnswer(opt)}
              style={{
                backgroundColor: bg,
                borderColor: border,
                color: fg,
              }}
              className={[
                'clay-interactive clay-btn-shadow-light flex min-h-[60px] w-full items-center gap-3 rounded-[20px] border-2 px-4 py-3 text-left font-semibold cursor-pointer',
                isEliminated ? 'opacity-30 line-through cursor-not-allowed' : '',
                disabled && !isSelected && !opt.isCorrect ? 'opacity-70' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <span
                style={{ backgroundColor: badgeBg, color: badgeFg }}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-base font-bold"
              >
                {opt.label}
              </span>
              <span className="scalable-body flex-1 leading-snug">{opt.text}</span>
              {isCrownChallenge && disabled && opt.isCorrect && (
                <Crown className="h-5 w-5 shrink-0 text-[#D97706] fill-[#F59E0B]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
