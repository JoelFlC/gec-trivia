import { Minus, Play, Plus, Users } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { AvatarView } from '../components/ui/AvatarView';
import { ClayButton } from '../components/ui/ClayButton';
import { ClayCard } from '../components/ui/ClayCard';
import { PRESET_AVATARS, VERSUS_COLORS } from '../data/avatars';
import { useVersusStore, type VersusPlayerDraft } from '../store/useVersusStore';
import type { VersusDuration, VersusTimeLimit } from '../types/game';

function createDefaultDraft(index: number): VersusPlayerDraft {
  const avatar = PRESET_AVATARS[index % PRESET_AVATARS.length]!;
  return {
    name: `Jugador ${index + 1}`,
    avatar: { type: 'preset', id: avatar.id },
    colorHex: VERSUS_COLORS[index % VERSUS_COLORS.length]!,
  };
}

export function VersusSetupPage() {
  const navigate = useNavigate();
  const startMatch = useVersusStore((s) => s.startMatch);
  const lastSetup = useVersusStore((s) => s.lastSetup);

  const [players, setPlayers] = useState<VersusPlayerDraft[]>(
    () => lastSetup?.players ?? [createDefaultDraft(0), createDefaultDraft(1)],
  );
  const [targetCrowns, setTargetCrowns] = useState<VersusDuration>(lastSetup?.targetCrowns ?? 3);
  const [timeLimit, setTimeLimit] = useState<VersusTimeLimit>(lastSetup?.timeLimit ?? 25);

  const addPlayer = () => {
    if (players.length >= 6) return;
    setPlayers((prev) => [...prev, createDefaultDraft(prev.length)]);
  };

  const removePlayer = () => {
    if (players.length <= 2) return;
    setPlayers((prev) => prev.slice(0, -1));
  };

  const updatePlayer = (index: number, patch: Partial<VersusPlayerDraft>) => {
    setPlayers((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  };

  const cycleAvatar = (index: number) => {
    const current = players[index];
    if (!current || current.avatar.type !== 'preset') return;
    const presetId = current.avatar.id;
    const matchIdx = PRESET_AVATARS.findIndex((a) => a.id === presetId);
    const nextAvatar = PRESET_AVATARS[(matchIdx + 1) % PRESET_AVATARS.length]!;
    updatePlayer(index, { avatar: { type: 'preset', id: nextAvatar.id } });
  };

  const handleStart = () => {
    startMatch(players, targetCrowns, timeLimit);
    navigate('/versus/jugar');
  };

  return (
    <AppShell title="Versus Local" backTo="/" maxWidthClass="max-w-2xl">
      <div className="space-y-4 pb-8">
        <ClayCard className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#B91C1C]">
              <Users className="h-6 w-6" />
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1E293B]">
                Pasa el celular
              </h2>
              <p className="text-sm font-semibold text-[#475569]">
                Partida temporal para 2 a 6 jugadores o equipos. No modifica tu perfil personal.
              </p>
            </div>
          </div>

          {/* Player Count */}
          <div className="flex items-center justify-between rounded-[20px] bg-[#FFF8EE] p-3 border border-[#E7D8C3]">
            <span className="font-display text-base font-bold text-[#1E293B]">
              Jugadores / equipos
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={players.length <= 2}
                onClick={removePlayer}
                aria-label="Quitar jugador"
                className="clay-interactive inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#1E293B] border-2 border-[#E7D8C3] disabled:opacity-40 cursor-pointer"
              >
                <Minus className="h-5 w-5" />
              </button>
              <span className="tabular-nums font-display text-2xl font-bold w-6 text-center text-[#1E3A8A]">
                {players.length}
              </span>
              <button
                type="button"
                disabled={players.length >= 6}
                onClick={addPlayer}
                aria-label="Agregar jugador"
                className="clay-interactive inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#1E293B] border-2 border-[#E7D8C3] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Player rows */}
          <div className="space-y-2.5">
            {players.map((p, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 rounded-[20px] bg-[#FFFDF9] p-2.5 border-2"
                style={{ borderColor: p.colorHex }}
              >
                <button
                  type="button"
                  onClick={() => cycleAvatar(idx)}
                  aria-label={`Cambiar avatar de ${p.name}`}
                  className="clay-interactive rounded-full cursor-pointer"
                  title="Toca para cambiar avatar"
                >
                  <AvatarView avatar={p.avatar} name={p.name} size={46} ringColor={p.colorHex} />
                </button>
                <input
                  type="text"
                  maxLength={18}
                  value={p.name}
                  onChange={(e) => updatePlayer(idx, { name: e.target.value })}
                  aria-label={`Nombre del jugador ${idx + 1}`}
                  className="min-h-[48px] flex-1 min-w-0 rounded-xl border-2 border-[#E7D8C3] bg-white px-3 text-base font-bold text-[#1E293B] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            ))}
          </div>
          <p className="text-xs font-semibold text-[#64748B]">
            Toca un avatar para cambiarlo.
          </p>
        </ClayCard>

        {/* Match settings */}
        <ClayCard soft className="p-5 space-y-4">
          <div>
            <p className="mb-2 text-sm font-bold text-[#334155]">Duración</p>
            <div className="grid grid-cols-2 gap-2.5">
              {([
                { value: 3 as const, label: 'Rápida', sub: '3 coronas' },
                { value: 6 as const, label: 'Completa', sub: '6 coronas' },
              ]).map((opt) => {
                const active = targetCrowns === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTargetCrowns(opt.value)}
                    className={[
                      'clay-interactive min-h-[58px] rounded-[18px] p-3 border-2 cursor-pointer text-left',
                      active
                        ? 'bg-[#2563EB] text-white border-[#1E40AF]'
                        : 'bg-white text-[#1E293B] border-[#E7D8C3]',
                    ].join(' ')}
                  >
                    <p className="font-display text-base font-bold leading-tight">{opt.label}</p>
                    <p className="text-xs font-semibold opacity-90">{opt.sub}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-bold text-[#334155]">Tiempo por pregunta</p>
            <div className="grid grid-cols-4 gap-2">
              {(['none', 45, 25, 15] as const).map((limit) => {
                const active = timeLimit === limit;
                return (
                  <button
                    key={String(limit)}
                    type="button"
                    onClick={() => setTimeLimit(limit)}
                    className={[
                      'clay-interactive min-h-[48px] rounded-[16px] text-sm font-bold border-2 cursor-pointer',
                      active
                        ? 'bg-[#F59E0B] text-[#451A03] border-[#B45309]'
                        : 'bg-white text-[#334155] border-[#E7D8C3]',
                    ].join(' ')}
                  >
                    {limit === 'none' ? 'Libre' : `${limit}s`}
                  </button>
                );
              })}
            </div>
          </div>
        </ClayCard>

        <ClayButton variant="gold" size="lg" fullWidth onClick={handleStart}>
          <Play className="h-5 w-5 fill-current" />
          ¡Comenzar Versus!
        </ClayButton>
      </div>
    </AppShell>
  );
}
