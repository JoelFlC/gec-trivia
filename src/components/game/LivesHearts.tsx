import { Heart } from 'lucide-react';

interface LivesHeartsProps {
  lives: number;
  maxLives?: number;
}

export function LivesHearts({ lives, maxLives = 3 }: LivesHeartsProps) {
  return (
    <div
      className="clay-pill inline-flex items-center gap-1 rounded-full bg-[#FFFDF9] px-2.5 py-1.5 border border-[#E7D8C3]"
      aria-label={`${lives} de ${maxLives} vidas restantes`}
    >
      {Array.from({ length: maxLives }, (_, idx) => {
        const alive = idx < lives;
        return (
          <Heart
            key={idx}
            className="h-5 w-5"
            style={{
              color: alive ? '#DC2626' : '#CBD5E1',
              fill: alive ? '#EF4444' : '#E2E8F0',
              transform: alive ? 'scale(1)' : 'scale(0.86)',
              transition: 'transform 160ms var(--ease-out), color 160ms ease, fill 160ms ease',
            }}
          />
        );
      })}
    </div>
  );
}
