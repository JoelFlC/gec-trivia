import { Crown } from 'lucide-react';

interface StreakBarProps {
  streak: number;
  target?: number;
}

export function StreakBar({ streak, target = 3 }: StreakBarProps) {
  return (
    <div
      className="clay-pill inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF9] px-3 py-1.5 border border-[#E7D8C3]"
      aria-label={`Racha para corona: ${streak} de ${target}`}
    >
      <Crown className="h-4 w-4 text-[#D97706] fill-[#F59E0B]" />
      <div className="flex items-center gap-1">
        {Array.from({ length: target }, (_, idx) => {
          const filled = idx < streak;
          return (
            <span
              key={idx}
              className="h-3 w-5 rounded-full"
              style={{
                backgroundColor: filled ? '#F59E0B' : '#E7D8C3',
                transition: 'background-color 180ms ease',
              }}
            />
          );
        })}
      </div>
      <span className="tabular-nums text-xs font-extrabold text-[#78350F]">
        {streak}/{target}
      </span>
    </div>
  );
}
