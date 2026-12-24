import { Check, Lock } from 'lucide-react';
import { sfx } from '../../audio/sfx';
import { Lifeline5050Icon, LifelineHintIcon } from '../ui/ClayModeIcons';

interface LifelineBarProps {
  disabled: boolean;
  lifelines: {
    fiftyFifty: boolean;
    bibleHint: boolean;
  };
  usedFiftyFiftyHere: boolean;
  usedHintHere: boolean;
  onUseFiftyFifty?: () => void;
  onUseBibleHint?: () => void;
}

function StatusBadge({
  available,
  usedHere,
}: {
  available: boolean;
  usedHere: boolean;
}) {
  if (available) {
    return (
      <span
        aria-hidden="true"
        className="absolute -right-1.5 -top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-extrabold text-white border-2 border-[#FFF8EE]"
      >
        1
      </span>
    );
  }
  if (usedHere) {
    return (
      <span
        aria-hidden="true"
        className="absolute -right-1.5 -top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#047857] text-white border-2 border-[#FFF8EE]"
      >
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="absolute -right-1.5 -top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#64748B] text-white border-2 border-[#FFF8EE]"
    >
      <Lock className="h-3 w-3" strokeWidth={2.8} />
    </span>
  );
}

/**
 * Bandeja dedicada de comodines estilo Preguntados con fichas 3D clay táctiles.
 */
export function LifelineBar({
  disabled,
  lifelines,
  usedFiftyFiftyHere,
  usedHintHere,
  onUseFiftyFifty,
  onUseBibleHint,
}: LifelineBarProps) {
  if (!onUseFiftyFifty && !onUseBibleHint) return null;

  const can5050 = lifelines.fiftyFifty && !disabled;
  const canHint = lifelines.bibleHint && !usedHintHere && !disabled;

  return (
    <div
      role="group"
      aria-label="Comodines disponibles"
      className="rounded-[22px] bg-[#F4E9D8] px-3.5 pb-3 pt-2.5 border-2 border-[#E7D8C3]"
    >
      <p className="mb-2 text-xs font-extrabold text-[#78350F] px-0.5">
        Comodines de partida
      </p>
      <div className="grid grid-cols-2 gap-3">
        {onUseFiftyFifty && (
          <button
            type="button"
            disabled={!can5050}
            aria-label={
              can5050
                ? 'Usar comodín 50/50: descarta 2 opciones incorrectas (1 disponible)'
                : usedFiftyFiftyHere
                  ? 'Comodín 50/50 activado en esta pregunta'
                  : 'Comodín 50/50 ya utilizado'
            }
            onClick={() => {
              if (!can5050) return;
              sfx.playPowerup();
              onUseFiftyFifty();
            }}
            className={[
              'relative clay-interactive flex min-h-[60px] items-center gap-2.5 rounded-[20px] px-3 py-2 text-left border-2 cursor-pointer',
              lifelines.fiftyFifty
                ? 'bg-[#6D28D9] text-white border-[#4C1D95] clay-btn-shadow'
                : 'bg-[#E2E8F0] text-[#64748B] border-[#CBD5E1] opacity-75 cursor-not-allowed',
            ].join(' ')}
          >
            <StatusBadge available={lifelines.fiftyFifty} usedHere={usedFiftyFiftyHere} />
            <Lifeline5050Icon
              className={[
                'h-11 w-11 shrink-0',
                !lifelines.fiftyFifty ? 'grayscale opacity-65' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            />
            <span className="min-w-0 leading-tight">
              <span className="block font-display text-base font-bold">50/50</span>
              <span
                className={[
                  'block text-[11px] font-bold',
                  lifelines.fiftyFifty ? 'text-[#EDE9FE]' : 'text-[#64748B]',
                ].join(' ')}
              >
                {usedFiftyFiftyHere
                  ? 'Activado'
                  : lifelines.fiftyFifty
                    ? 'Quita 2'
                    : 'Usado'}
              </span>
            </span>
          </button>
        )}

        {onUseBibleHint && (
          <button
            type="button"
            disabled={!canHint}
            aria-label={
              canHint
                ? 'Usar comodín Pista Bíblica: muestra el libro y capítulo (1 disponible)'
                : usedHintHere
                  ? 'Pista Bíblica activada en esta pregunta'
                  : 'Comodín Pista Bíblica ya utilizado'
            }
            onClick={() => {
              if (!canHint) return;
              sfx.playPowerup();
              onUseBibleHint();
            }}
            className={[
              'relative clay-interactive flex min-h-[60px] items-center gap-2.5 rounded-[20px] px-3 py-2 text-left border-2 cursor-pointer',
              lifelines.bibleHint
                ? 'bg-[#FEF3C7] text-[#451A03] border-[#D97706] clay-btn-shadow'
                : 'bg-[#E2E8F0] text-[#64748B] border-[#CBD5E1] opacity-75 cursor-not-allowed',
            ].join(' ')}
          >
            <StatusBadge available={lifelines.bibleHint} usedHere={usedHintHere} />
            <LifelineHintIcon
              className={[
                'h-11 w-11 shrink-0',
                !lifelines.bibleHint ? 'grayscale opacity-65' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            />
            <span className="min-w-0 leading-tight">
              <span className="block font-display text-base font-bold">Pista</span>
              <span
                className={[
                  'block text-[11px] font-bold',
                  lifelines.bibleHint ? 'text-[#78350F]' : 'text-[#64748B]',
                ].join(' ')}
              >
                {usedHintHere
                  ? 'Activada'
                  : lifelines.bibleHint
                    ? 'Cita bíblica'
                    : 'Usada'}
              </span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
