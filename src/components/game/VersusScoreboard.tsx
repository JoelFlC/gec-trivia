import { Crown } from 'lucide-react';
import type { VersusPlayer } from '../../types/game';
import { AvatarView } from '../ui/AvatarView';

interface VersusScoreboardProps {
  players: readonly VersusPlayer[];
  activePlayerId: string;
  targetCrowns: number;
}

export function VersusScoreboard({
  players,
  activePlayerId,
  targetCrowns,
}: VersusScoreboardProps) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
      {players.map((p) => {
        const isActive = p.id === activePlayerId;
        return (
          <div
            key={p.id}
            className="flex shrink-0 items-center gap-2 rounded-full bg-[#FFFDF9] pl-1.5 pr-3 py-1 border-2"
            style={{
              borderColor: isActive ? p.colorHex : '#E7D8C3',
              opacity: isActive ? 1 : 0.82,
            }}
          >
            <AvatarView avatar={p.avatar} name={p.name} size={30} ringColor={p.colorHex} />
            <div className="leading-tight">
              <p className="max-w-[84px] truncate text-xs font-extrabold text-[#1E293B]">
                {p.name}
              </p>
              <p className="tabular-nums inline-flex items-center gap-1 text-[11px] font-bold text-[#78350F]">
                <Crown className="h-3 w-3 text-[#D97706] fill-[#F59E0B]" />
                {p.crowns.length}/{targetCrowns}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
