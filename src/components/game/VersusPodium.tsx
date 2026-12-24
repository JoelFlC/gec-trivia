import { Crown, RotateCcw, Users } from 'lucide-react';
import trophyImg from '../../assets/brand/trophy-3d.webp';
import type { VersusPlayer } from '../../types/game';
import { AvatarView } from '../ui/AvatarView';
import { ClayButton } from '../ui/ClayButton';
import { ClayCard } from '../ui/ClayCard';

interface VersusPodiumProps {
  players: readonly VersusPlayer[];
  targetCrowns: number;
  onRematch: () => void;
  onChangePlayers: () => void;
}

export function VersusPodium({
  players,
  targetCrowns,
  onRematch,
  onChangePlayers,
}: VersusPodiumProps) {
  const ranked = [...players].sort(
    (a, b) =>
      b.crowns.length - a.crowns.length ||
      b.correctCount - a.correctCount ||
      a.wrongCount - b.wrongCount,
  );
  const winner = ranked[0];

  return (
    <div className="space-y-5">
      <ClayCard className="p-6 text-center space-y-3">
        <img
          src={trophyImg}
          alt="Trofeo de victoria"
          decoding="async"
          className="mx-auto h-28 w-28 object-contain"
        />
        <h2 className="font-display text-3xl font-bold text-[#1E293B]">
          {winner ? `¡Ganó ${winner.name}!` : '¡Partida terminada!'}
        </h2>
        {winner && (
          <p className="text-sm font-bold text-[#78350F]">
            Conquistó {winner.crowns.length}/{targetCrowns} coronas con {winner.correctCount} aciertos.
          </p>
        )}
      </ClayCard>

      <ClayCard className="p-4 space-y-2.5">
        <h3 className="font-display text-lg font-bold text-[#1E293B] px-1">
          Clasificación final
        </h3>
        {ranked.map((p, idx) => (
          <div
            key={p.id}
            className="flex items-center justify-between gap-3 rounded-[18px] p-3 border-2"
            style={{
              backgroundColor: idx === 0 ? '#FEF3C7' : '#FFF8EE',
              borderColor: idx === 0 ? '#F59E0B' : '#E7D8C3',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="tabular-nums font-display text-lg font-bold w-6 text-center text-[#475569]">
                {idx + 1}
              </span>
              <AvatarView avatar={p.avatar} name={p.name} size={42} ringColor={p.colorHex} />
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold text-[#1E293B]">
                  {p.name}
                </p>
                <p className="tabular-nums text-xs font-semibold text-[#64748B]">
                  {p.correctCount} aciertos · {p.wrongCount} errores
                </p>
              </div>
            </div>
            <span className="tabular-nums inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1 text-sm font-extrabold text-[#78350F]">
              <Crown className="h-4 w-4 text-[#D97706] fill-[#F59E0B]" />
              {p.crowns.length}
            </span>
          </div>
        ))}
      </ClayCard>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <ClayButton variant="gold" size="lg" fullWidth onClick={onRematch}>
          <RotateCcw className="h-5 w-5" />
          Revancha rápida
        </ClayButton>
        <ClayButton variant="secondary" size="lg" fullWidth onClick={onChangePlayers}>
          <Users className="h-5 w-5" />
          Cambiar jugadores
        </ClayButton>
      </div>
    </div>
  );
}
