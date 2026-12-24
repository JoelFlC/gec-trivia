import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { sfx } from '../../audio/sfx';
import crownImg from '../../assets/brand/crown-3d.webp';
import { CHARACTER_MAP } from '../../data/characters';
import { pickRandomWheelSlotIndex, WHEEL_SLOTS } from '../../engine/gameRules';
import type { WheelSlot } from '../../types/game';
import { ClayButton } from '../ui/ClayButton';

interface Wheel3DProps {
  disabled?: boolean;
  onResult: (slot: WheelSlot) => void;
  spinButtonLabel?: string;
}

const SLICE_COUNT = WHEEL_SLOTS.length; // 7
const SLICE_DEG = 360 / SLICE_COUNT;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    `M ${cx} ${cy}`,
    `L ${start.x.toFixed(2)} ${start.y.toFixed(2)}`,
    `A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function getSlotVisual(slot: WheelSlot) {
  if (slot === 'crown') {
    return {
      color: '#F59E0B',
      label: 'Corona',
      imageSrc: crownImg,
    };
  }
  const meta = CHARACTER_MAP[slot];
  return {
    color: meta.colors.primary,
    label: meta.shortName,
    imageSrc: meta.imageSrc,
  };
}

/**
 * Ruleta 3D clay de 7 casillas (6 personajes + 1 casilla Corona).
 * Animación impulsada fuera de React (`requestAnimationFrame` escribiendo
 * directamente `transform` en el DOM ref) para 60fps estables sin re-renders.
 * Soporta botón táctil y gesto swipe/fling sobre la rueda.
 */
export function Wheel3D({
  disabled = false,
  onResult,
  spinButtonLabel = '¡Girar ruleta!',
}: Wheel3DProps) {
  const reducedMotion = useReducedMotion();
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const angleRef = useRef<number>(0);
  const dragStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const triggerSpin = (extraTurns = 0) => {
    if (spinning || disabled) return;
    const targetIdx = pickRandomWheelSlotIndex();
    const targetSlot = WHEEL_SLOTS[targetIdx]!;
    setSpinning(true);

    // El centro de la casilla `targetIdx` está en `(targetIdx + 0.5) * SLICE_DEG`
    // Para dejarlo bajo el puntero superior (0 deg), rotamos a `360 - center`.
    const sliceCenter = (targetIdx + 0.5) * SLICE_DEG;
    const jitter = (Math.random() - 0.5) * (SLICE_DEG * 0.42);
    const desiredMod = (360 - (sliceCenter + jitter) + 360) % 360;

    if (reducedMotion) {
      angleRef.current = desiredMod;
      if (wheelRef.current) {
        wheelRef.current.style.transform = `rotate(${desiredMod}deg)`;
      }
      sfx.playTick(targetIdx);
      window.setTimeout(() => {
        setSpinning(false);
        onResult(targetSlot);
      }, 220);
      return;
    }

    const current = angleRef.current;
    const currentMod = ((current % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const fullSpins = 4 + Math.min(3, Math.max(0, extraTurns));
    const endAngle = current + fullSpins * 360 + deltaMod;
    const durationMs = 2800 + Math.min(700, extraTurns * 200);
    const startTime = performance.now();
    let lastSegment = Math.floor(current / SLICE_DEG);

    const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = easeOutQuart(t);
      const nextAngle = current + (endAngle - current) * eased;
      angleRef.current = nextAngle;

      if (wheelRef.current) {
        wheelRef.current.style.transform = `rotate(${nextAngle}deg)`;
      }

      const seg = Math.floor(nextAngle / SLICE_DEG);
      if (seg !== lastSegment) {
        lastSegment = seg;
        sfx.playTick(seg);
        if (pointerRef.current) {
          pointerRef.current.style.transform = 'translateX(-50%) rotate(-16deg)';
          window.setTimeout(() => {
            if (pointerRef.current) {
              pointerRef.current.style.transform = 'translateX(-50%) rotate(0deg)';
            }
          }, 55);
        }
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        rafRef.current = null;
        window.setTimeout(() => {
          setSpinning(false);
          onResult(targetSlot);
        }, 260);
      }
    };

    rafRef.current = requestAnimationFrame(frame);
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative flex items-center justify-center w-[290px] h-[290px] sm:w-[330px] sm:h-[330px] select-none">
        {/* Pointer */}
        <div
          ref={pointerRef}
          aria-hidden="true"
          className="absolute -top-2 left-1/2 z-20 -translate-x-1/2"
          style={{
            transformOrigin: 'center top',
            transition: 'transform 75ms var(--ease-out)',
          }}
        >
          <svg width="40" height="44" viewBox="0 0 40 44">
            <path
              d="M20 42 L6 12 A14 14 0 0 1 34 12 Z"
              fill="#F59E0B"
              stroke="#FFF8EE"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <circle cx="20" cy="14" r="5" fill="#FFF8EE" />
          </svg>
        </div>

        {/* Outer clay rim */}
        <div
          className="relative h-full w-full rounded-full p-2.5 bg-[#FFFDF9] border-4 border-[#FDE68A]"
          style={{
            boxShadow:
              '0 18px 34px -14px rgba(30, 41, 59, 0.28), inset 0 3px 6px rgba(255,255,255,0.9), inset 0 -5px 10px rgba(217,119,6,0.2)',
            touchAction: 'none',
          }}
          onPointerDown={(e) => {
            if (spinning || disabled) return;
            dragStartRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
          }}
          onPointerUp={(e) => {
            const start = dragStartRef.current;
            dragStartRef.current = null;
            if (!start || spinning || disabled) return;
            const dx = e.clientX - start.x;
            const dy = e.clientY - start.y;
            const dist = Math.hypot(dx, dy);
            const dt = Math.max(16, performance.now() - start.time);
            const velocity = dist / dt;
            if (dist >= 28 || velocity > 0.35) {
              const boost = Math.min(2, Math.floor(velocity * 1.4));
              triggerSpin(boost);
            }
          }}
        >
          {/* Rotating Wheel */}
          <div
            ref={wheelRef}
            className="relative h-full w-full rounded-full overflow-hidden"
            style={{
              transform: 'rotate(0deg)',
              willChange: spinning ? 'transform' : 'auto',
            }}
          >
            <svg viewBox="0 0 300 300" className="h-full w-full" aria-label="Ruleta de 7 casillas">
              {WHEEL_SLOTS.map((slot, idx) => {
                const start = idx * SLICE_DEG;
                const end = start + SLICE_DEG;
                const visual = getSlotVisual(slot);
                return (
                  <path
                    key={`${slot}-${idx}`}
                    d={describeSlice(150, 150, 150, start, end)}
                    fill={visual.color}
                    stroke="#FFF8EE"
                    strokeWidth="4"
                  />
                );
              })}
            </svg>

            {/* Category images placed radially inside each slice */}
            {WHEEL_SLOTS.map((slot, idx) => {
              const visual = getSlotVisual(slot);
              const centerAngle = (idx + 0.5) * SLICE_DEG;
              const rad = ((centerAngle - 90) * Math.PI) / 180;
              const rPct = 33.5;
              const left = 50 + Math.cos(rad) * rPct;
              const top = 50 + Math.sin(rad) * rPct;
              return (
                <div
                  key={`icon-${slot}-${idx}`}
                  className="pointer-events-none absolute flex items-center justify-center"
                  style={{
                    left: `${left}%`,
                    top: `${top}%`,
                    width: '21%',
                    height: '21%',
                    transform: `translate(-50%, -50%) rotate(${centerAngle}deg)`,
                  }}
                >
                  <img
                    src={visual.imageSrc}
                    alt={visual.label}
                    draggable={false}
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </div>
              );
            })}
          </div>

          {/* Center spin hub */}
          <button
            type="button"
            disabled={spinning || disabled}
            onClick={() => triggerSpin(0)}
            aria-label={spinButtonLabel}
            className="clay-interactive absolute left-1/2 top-1/2 z-10 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#1E40AF] text-white border-4 border-[#FFF8EE] font-display text-sm font-bold tracking-tight cursor-pointer shadow-[0_8px_18px_-4px_rgba(15,23,42,0.4)]"
          >
            {spinning ? '...' : 'GIRAR'}
          </button>
        </div>
      </div>

      <ClayButton
        variant="gold"
        size="lg"
        disabled={spinning || disabled}
        onClick={() => triggerSpin(0)}
        className="min-w-[230px]"
      >
        {spinning ? 'Girando...' : spinButtonLabel}
      </ClayButton>
    </div>
  );
}
