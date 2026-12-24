import { BookOpen, Clock, Crown, Square, Volume2, X } from 'lucide-react';
import crownImg from '../../assets/brand/crown-3d.webp';
import { CHARACTER_MAP } from '../../data/characters';
import type { Question, ShuffledOption } from '../../types/quiz';
import { ClayCard } from '../ui/ClayCard';
import { LifelineBar } from './LifelineBar';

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
              decoding="async"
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
                    <img
                      src={crownImg}
                      alt=""
                      decoding="async"
                      className="h-3.5 w-3.5 object-contain"
                    />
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

        {/* Highlighted Bible Hint Card when activated */}
        {hintRevealed && (
          <div className="animate-modal-in mt-4 flex items-center gap-3 rounded-[18px] bg-[#FEF3C7] px-4 py-3 text-[#451A03] border-2 border-[#F59E0B]">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] text-[#451A03]">
              <BookOpen className="h-5 w-5" />
            </span>
            <div className="min-w-0 leading-snug">
              <p className="text-xs font-extrabold text-[#92400E]">Pista bíblica</p>
              <p className="text-sm sm:text-base font-bold">{question.bibleHint}</p>
            </div>
          </div>
        )}
      </ClayCard>

      {/* Dedicated 3D Clay Power-Up Dock */}
      {lifelines && (onUseFiftyFifty || onUseBibleHint) && (
        <LifelineBar
          disabled={disabled}
          lifelines={lifelines}
          usedFiftyFiftyHere={eliminatedOptionIds.length > 0}
          usedHintHere={hintRevealed}
          onUseFiftyFifty={onUseFiftyFifty}
          onUseBibleHint={onUseBibleHint}
        />
      )}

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

          if (isEliminated) {
            bg = '#F1F5F9';
            border = '#CBD5E1';
            fg = '#64748B';
            badgeBg = '#FEE2E2';
            badgeFg = '#991B1B';
          } else if (disabled && isSelected) {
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
                'clay-interactive flex min-h-[60px] w-full items-center gap-3 rounded-[20px] border-2 px-4 py-3 text-left font-semibold cursor-pointer',
                isEliminated
                  ? 'border-dashed opacity-65 cursor-not-allowed'
                  : 'clay-btn-shadow-light',
                disabled && !isSelected && !opt.isCorrect && !isEliminated ? 'opacity-70' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <span
                style={{ backgroundColor: badgeBg, color: badgeFg }}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-base font-bold"
              >
                {isEliminated ? <X className="h-5 w-5" strokeWidth={2.8} /> : opt.label}
              </span>
              <span
                className={[
                  'scalable-body flex-1 leading-snug',
                  isEliminated ? 'line-through' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {opt.text}
              </span>
              {isEliminated && (
                <span className="shrink-0 rounded-full bg-[#FEE2E2] px-2.5 py-0.5 text-[11px] font-extrabold text-[#991B1B]">
                  Descartada
                </span>
              )}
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
