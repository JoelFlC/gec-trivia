import { useReducedMotion } from 'motion/react';
import { useMemo, type CSSProperties } from 'react';

interface CelebrationBurstProps {
  triggerKey: number | string | null;
  intensity?: 'crown' | 'victory';
}

const COLORS = ['#F59E0B', '#2563EB', '#EF4444', '#F97316', '#10B981', '#8B5CF6', '#FDE047'];

/**
 * Celebración visual ligera usando solo propiedades compuestas (`transform` y `opacity`).
 * Respeta estrictamente `prefers-reduced-motion` mostrando únicamente un brillo suave.
 */
export function CelebrationBurst({ triggerKey, intensity = 'crown' }: CelebrationBurstProps) {
  const reducedMotion = useReducedMotion();

  const particles = useMemo(() => {
    const count = intensity === 'victory' ? 28 : 18;
    return Array.from({ length: count }, (_, idx) => {
      const angle = (idx / count) * Math.PI * 2 + (idx % 3) * 0.14;
      const dist = intensity === 'victory' ? 95 + (idx % 5) * 32 : 70 + (idx % 4) * 24;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - (intensity === 'victory' ? 50 : 30);
      const rot = (idx % 2 === 0 ? 1 : -1) * (160 + (idx % 4) * 70);
      const size = idx % 3 === 0 ? 12 : 9;
      const delayMs = (idx % 6) * 28;
      const durationMs = 760 + (idx % 5) * 90;
      const color = COLORS[idx % COLORS.length] ?? '#F59E0B';
      const isRound = idx % 2 === 0;
      return { id: idx, tx, ty, rot, size, delayMs, durationMs, color, isRound };
    });
  }, [intensity, triggerKey]);

  if (!triggerKey) return null;

  if (reducedMotion) {
    return (
      <div
        key={String(triggerKey)}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center"
      >
        <div
          className="h-44 w-44 rounded-full bg-[#FDE68A]/55"
          style={{ animation: 'crownGlow 550ms var(--ease-out) both' }}
        />
      </div>
    );
  }

  return (
    <div
      key={String(triggerKey)}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    >
      <div className="relative h-full w-full flex items-center justify-center">
        {particles.map((p) => {
          const style: CSSProperties & Record<'--tx' | '--ty' | '--rot', string> = {
            width: `${p.size}px`,
            height: `${p.isRound ? p.size : p.size * 1.45}px`,
            borderRadius: p.isRound ? '9999px' : '4px',
            backgroundColor: p.color,
            '--tx': `${Math.round(p.tx)}px`,
            '--ty': `${Math.round(p.ty)}px`,
            '--rot': `${p.rot}deg`,
            animation: `confettiPop ${p.durationMs}ms var(--ease-out) ${p.delayMs}ms both`,
          };
          return <span key={p.id} className="absolute" style={style} />;
        })}
      </div>
    </div>
  );
}
