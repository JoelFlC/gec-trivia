import { Crown } from 'lucide-react';
import type { VersusPlayer } from '../../types/game';
import { AvatarView } from '../ui/AvatarView';
import { ClayButton } from '../ui/ClayButton';
import { ClayCard } from '../ui/ClayCard';

interface TurnHandoffScreenProps {
  player: VersusPlayer;
  allPlayers: readonly VersusPlayer[];
  targetCrowns: number;
  onReady: () => void;
}

export function TurnHandoffScreen({
  player,
  allPlayers,
  targetCrowns,
  onReady,
}: TurnHandoffScreenProps) {
  return (
    <div className="space-y-5">
      <ClayCard className="p-6 text-center space-y-4">
        <p className="text-sm font-bold text-[#64748B]">Pasa el celular a</p>

        <div className="flex flex-col items-center gap-3">
          <AvatarView
            avatar={player.avatar}
            name={player.name}
            size={96}
            ringColor={player.colorHex}
          />
          <h2 className="font-display text-3xl font-bold text-[#1E293B]">
            Turno de {player.name}
          </h2>
          <div
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-extrabold text-white"
            style={{ backgroundColor: player.colorHex }}
          >
            <Crown className="h-4 w-4 fill-current" />
            <span className="tabular-nums">
              {player.crowns.length}/{targetCrowns} coronas
            </span>
          </div>
        </div>

        <ClayButton variant="gold" size="lg" fullWidth onClick={onReady}>
          ¡Listo, girar ruleta!
        </ClayButton>
      </ClayCard>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {allPlayers.map((p) => {
          const isCurrent = p.id === player.id;
          return (
            <div
              key={p.id}
              className="flex items-center gap-2 rounded-[18px] bg-[#FFFDF9] p-2.5 border-2"
              style={{ borderColor: isCurrent ? p.colorHex : '#E7D8C3' }}
            >
              <AvatarView avatar={p.avatar} name={p.name} size={34} ringColor={p.colorHex} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-[#1E293B]">{p.name}</p>
                <p className="tabular-nums text-xs font-bold text-[#64748B]">
                  {p.crowns.length}/{targetCrowns} coronas
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
