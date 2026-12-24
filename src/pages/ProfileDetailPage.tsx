import {
  BookOpen,
  Crown,
  Download,
  Flame,
  Shield,
  Sparkles,
  Trophy,
  Upload,
  Zap,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { AvatarView } from '../components/ui/AvatarView';
import { ClayButton } from '../components/ui/ClayButton';
import { ClayCard } from '../components/ui/ClayCard';
import { ClayModal } from '../components/ui/ClayModal';
import { ProgressBar } from '../components/ui/ProgressBar';
import { VoiceSettingsField } from '../components/ui/VoiceSettingsField';
import { CHARACTERS } from '../data/characters';
import {
  ACHIEVEMENTS,
  getCharacterMastery,
  getFailedQuestionIds,
  getGlobalMastery,
  getNextRank,
  getRankForPercent,
} from '../engine/progression';
import { selectActiveProfile, useAppStore } from '../store/useAppStore';
import type { AchievementDef, Profile } from '../types/profile';
import { buildBackupPayload, downloadBackupJson, parseBackupJson } from '../utils/backup';
import { formatTimeMMSS } from '../utils/textNormalize';

function AchievementIcon({ icon }: { icon: AchievementDef['icon'] }) {
  switch (icon) {
    case 'crown':
      return <Crown className="h-5 w-5" />;
    case 'flame':
      return <Flame className="h-5 w-5" />;
    case 'zap':
      return <Zap className="h-5 w-5" />;
    case 'book':
      return <BookOpen className="h-5 w-5" />;
    case 'shield':
      return <Shield className="h-5 w-5" />;
    case 'trophy':
      return <Trophy className="h-5 w-5" />;
    default:
      return <Sparkles className="h-5 w-5" />;
  }
}

export function ProfileDetailPage() {
  const navigate = useNavigate();
  const profiles = useAppStore((s) => s.profiles);
  const activeProfile = useAppStore(selectActiveProfile);
  const updateProfile = useAppStore((s) => s.updateProfile);
  const importProfiles = useAppStore((s) => s.importProfiles);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [pendingImport, setPendingImport] = useState<Profile[] | null>(null);

  if (!activeProfile) {
    return <Navigate to="/perfiles" replace />;
  }

  const global = getGlobalMastery(activeProfile);
  const rank = getRankForPercent(global.percent);
  const nextRank = getNextRank(global.percent);
  const failedIds = getFailedQuestionIds(activeProfile);
  const accuracy =
    activeProfile.stats.totalAnswered > 0
      ? Math.round((activeProfile.stats.totalCorrect / activeProfile.stats.totalAnswered) * 100)
      : 0;

  const handleExportProfile = () => {
    const payload = buildBackupPayload([activeProfile], 'profile');
    const safeName = activeProfile.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'perfil';
    downloadBackupJson(payload, `gec-respaldo-${safeName}.json`);
    setFeedback({ kind: 'ok', text: `Respaldo de ${activeProfile.name} descargado.` });
  };

  const handleExportGlobal = () => {
    const payload = buildBackupPayload(profiles, 'global');
    downloadBackupJson(payload, 'gec-respaldo-todos-los-perfiles.json');
    setFeedback({ kind: 'ok', text: `Respaldo global (${profiles.length} perfiles) descargado.` });
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    setFeedback(null);
    const text = await file.text();
    const parsed = parseBackupJson(text);
    if (!parsed.ok) {
      setFeedback({ kind: 'err', text: parsed.error });
      return;
    }
    setPendingImport(parsed.payload.profiles);
  };

  const applyImport = (mode: 'merge' | 'replace-all') => {
    if (!pendingImport) return;
    const res = importProfiles(pendingImport, mode);
    if (!res.ok) {
      setFeedback({ kind: 'err', text: res.error });
    } else {
      setFeedback({
        kind: 'ok',
        text: `Se importaron ${res.count} perfil(es) correctamente.`,
      });
    }
    setPendingImport(null);
  };

  return (
    <AppShell title="Mi progreso" backTo="/" showProfile={false}>
      <div className="space-y-5 pb-8">
        {/* Profile summary card */}
        <ClayCard className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-4">
            <AvatarView
              avatar={activeProfile.avatar}
              name={activeProfile.name}
              size={80}
              ringColor={rank.color}
            />
            <div className="min-w-0 flex-1 space-y-1">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E293B] truncate">
                {activeProfile.name}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-3 py-1 text-xs font-extrabold"
                  style={{ backgroundColor: rank.softColor, color: rank.color }}
                >
                  {rank.name}
                </span>
                <span className="text-xs font-bold text-[#64748B]">
                  {activeProfile.paceMode === 'kid'
                    ? `Niño (${activeProfile.kidTimerLimit === 'none' ? 'sin límite' : '45s'})`
                    : activeProfile.paceMode === 'standard'
                      ? 'Estándar (25s)'
                      : 'Concurso (15s)'}
                </span>
              </div>
            </div>
            <ClayButton variant="secondary" onClick={() => navigate('/perfiles')}>
              Cambiar
            </ClayButton>
          </div>

          <div className="mt-5 space-y-2">
            <div className="flex items-center justify-between text-sm font-bold text-[#334155]">
              <span>Dominio total</span>
              <span className="tabular-nums">
                {global.mastered}/{global.total} ({global.percent}%)
              </span>
            </div>
            <ProgressBar value={global.percent} max={100} color={rank.color} />
            {nextRank && (
              <p className="text-xs font-semibold text-[#64748B]">
                Próximo rango: <strong>{nextRank.name}</strong> al alcanzar {nextRank.minPercent}%.
              </p>
            )}
          </div>
        </ClayCard>

        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Respondidas', value: activeProfile.stats.totalAnswered },
            { label: 'Precisión', value: `${accuracy}%` },
            { label: 'Mejor racha', value: activeProfile.stats.bestAnswerStreak },
            { label: 'Victorias', value: activeProfile.stats.adventureWins },
          ].map((stat) => (
            <ClayCard key={stat.label} soft className="p-3.5 text-center">
              <p className="tabular-nums font-display text-2xl font-bold text-[#1E3A8A]">
                {stat.value}
              </p>
              <p className="text-xs font-bold text-[#64748B]">{stat.label}</p>
            </ClayCard>
          ))}
        </div>

        {/* Mastery per character */}
        <ClayCard className="scroll-list-item p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-[#1E293B]">
              Dominio por personaje
            </h3>
            {failedIds.length > 0 && (
              <Link
                to="/estudio/fallos"
                className="text-sm font-extrabold text-[#DC2626] underline underline-offset-2"
              >
                Repasar {failedIds.length} fallos
              </Link>
            )}
          </div>

          <div className="space-y-3.5">
            {CHARACTERS.map((char) => {
              const m = getCharacterMastery(activeProfile, char.id);
              return (
                <div key={char.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={char.imageSrc} alt="" decoding="async" className="h-9 w-9 shrink-0 object-contain" />
                      <span className="truncate font-display text-base font-bold text-[#1E293B]">
                        {char.shortName}
                      </span>
                    </div>
                    <span className="tabular-nums text-xs font-extrabold text-[#475569]">
                      {m.mastered}/{m.total} · {m.percent}%
                    </span>
                  </div>
                  <ProgressBar
                    value={m.percent}
                    max={100}
                    color={char.colors.primary}
                    trackColor={char.colors.soft}
                    heightClass="h-3"
                  />
                </div>
              );
            })}
          </div>
        </ClayCard>

        {/* Career Records */}
        <ClayCard className="scroll-list-item p-5 space-y-4">
          <h3 className="font-display text-xl font-bold text-[#1E293B]">
            Récords de Modo Carrera
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {([
              { key: 'standard' as const, title: 'Estándar (3 vidas)', bg: '#DBEAFE', fg: '#1E3A8A' },
              { key: 'extreme' as const, title: 'Extremo (1 vida)', bg: '#FEE2E2', fg: '#991B1B' },
            ]).map((bucket) => {
              const rec = activeProfile.careerRecords[bucket.key];
              return (
                <div
                  key={bucket.key}
                  className="rounded-[20px] p-4 space-y-2"
                  style={{ backgroundColor: bucket.bg, color: bucket.fg }}
                >
                  <p className="font-display text-base font-bold">{bucket.title}</p>
                  <p className="tabular-nums text-sm font-bold">
                    Mejor racha: {rec.bestStreak}
                  </p>
                  <p className="tabular-nums text-sm font-semibold">
                    Mejor ritmo:{' '}
                    {rec.bestAvgSecondsPerQuestion !== null
                      ? `${rec.bestAvgSecondsPerQuestion} s/preg.`
                      : '—'}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {([10, 25, 50, 100] as const).map((m) => (
                      <span
                        key={m}
                        className="tabular-nums rounded-full bg-white/75 px-2.5 py-0.5 text-xs font-bold"
                      >
                        {m}: {rec.splitsMs[m] !== undefined ? formatTimeMMSS(rec.splitsMs[m]) : '—'}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </ClayCard>

        {/* Achievements */}
        <ClayCard className="scroll-list-item p-5 space-y-3">
          <h3 className="font-display text-xl font-bold text-[#1E293B]">
            Medallas ({activeProfile.achievements.length}/{ACHIEVEMENTS.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = activeProfile.achievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={[
                    'flex items-center gap-3 rounded-[18px] p-3 border-2',
                    unlocked
                      ? 'bg-[#FFF8EE] border-[#F59E0B]/45'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] opacity-55',
                  ].join(' ')}
                >
                  <span
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: unlocked ? ach.color : '#94A3B8' }}
                  >
                    <AchievementIcon icon={ach.icon} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-[#1E293B]">{ach.title}</p>
                    <p className="text-xs font-semibold text-[#64748B]">{ach.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </ClayCard>

        {/* Voice Settings */}
        <ClayCard className="scroll-list-item p-5 space-y-3">
          <h3 className="font-display text-xl font-bold text-[#1E293B]">
            Voz y lectura en voz alta
          </h3>
          <p className="text-sm font-semibold text-[#475569]">
            Elige la voz en español que suene más natural en este dispositivo y ajusta su velocidad.
          </p>
          <VoiceSettingsField
            preferredVoiceURI={activeProfile.preferredVoiceURI ?? ''}
            ttsRate={activeProfile.ttsRate ?? 'normal'}
            onChangeVoiceURI={(uri) => updateProfile(activeProfile.id, { preferredVoiceURI: uri })}
            onChangeRate={(rate) => updateProfile(activeProfile.id, { ttsRate: rate })}
          />
        </ClayCard>

        {/* Backup JSON */}
        <ClayCard className="scroll-list-item p-5 space-y-3">
          <h3 className="font-display text-xl font-bold text-[#1E293B]">
            Respaldo de progreso (JSON)
          </h3>
          <p className="text-sm font-semibold text-[#475569]">
            Guarda una copia de tus perfiles en tu dispositivo o restáurala cuando quieras.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              void handleImportFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <ClayButton variant="secondary" fullWidth onClick={handleExportProfile}>
              <Download className="h-4 w-4" />
              Exportar perfil
            </ClayButton>
            <ClayButton variant="secondary" fullWidth onClick={handleExportGlobal}>
              <Download className="h-4 w-4" />
              Exportar todos
            </ClayButton>
            <ClayButton
              variant="primary"
              fullWidth
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              Importar JSON
            </ClayButton>
          </div>
          {feedback && (
            <p
              role="status"
              className={[
                'rounded-xl px-3.5 py-2.5 text-sm font-bold',
                feedback.kind === 'ok'
                  ? 'bg-[#D1FAE5] text-[#065F46]'
                  : 'bg-[#FEE2E2] text-[#991B1B]',
              ].join(' ')}
            >
              {feedback.text}
            </p>
          )}
        </ClayCard>
      </div>

      <ClayModal
        open={Boolean(pendingImport)}
        onClose={() => setPendingImport(null)}
        title="Importar respaldo"
      >
        {pendingImport && (
          <div className="space-y-4">
            <p className="text-sm font-semibold text-[#334155]">
              Se encontraron <strong>{pendingImport.length} perfil(es)</strong> válidos. ¿Cómo deseas importarlos?
            </p>
            <div className="space-y-2.5">
              <ClayButton variant="primary" fullWidth onClick={() => applyImport('merge')}>
                Combinar con los existentes
              </ClayButton>
              <ClayButton variant="danger" fullWidth onClick={() => applyImport('replace-all')}>
                Reemplazar todos los perfiles
              </ClayButton>
              <ClayButton variant="secondary" fullWidth onClick={() => setPendingImport(null)}>
                Cancelar
              </ClayButton>
            </div>
          </div>
        )}
      </ClayModal>
    </AppShell>
  );
}
