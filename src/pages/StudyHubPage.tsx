import { CheckCircle2, RotateCcw } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { ClayCard } from '../components/ui/ClayCard';
import { ProgressBar } from '../components/ui/ProgressBar';
import { CHARACTERS } from '../data/characters';
import { getCharacterMastery, getFailedQuestionIds } from '../engine/progression';
import { selectActiveProfile, useAppStore } from '../store/useAppStore';

export function StudyHubPage() {
  const activeProfile = useAppStore(selectActiveProfile);

  if (!activeProfile) {
    return <Navigate to="/perfiles" replace />;
  }

  const failedIds = getFailedQuestionIds(activeProfile);

  return (
    <AppShell title="Modo Estudio" backTo="/">
      <div className="space-y-5 pb-8">
        <div className="space-y-1 px-1">
          <h2 className="font-display text-2xl font-bold text-[#1E293B]">
            Practica sin presión
          </h2>
          <p className="text-sm sm:text-base font-semibold text-[#475569]">
            Orden cronológico exacto del documento. Elige entre opción múltiple guiada o tarjetas de repaso oral.
          </p>
        </div>

        {/* Special Queue: Mis Fallos */}
        <Link
          to="/estudio/fallos"
          className="clay-interactive clay-surface flex items-center justify-between gap-4 rounded-[26px] p-5 border-2"
          style={{
            backgroundColor: failedIds.length > 0 ? '#FEE2E2' : '#D1FAE5',
            borderColor: failedIds.length > 0 ? '#FCA5A5' : '#6EE7B7',
          }}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white"
              style={{ backgroundColor: failedIds.length > 0 ? '#DC2626' : '#047857' }}
            >
              {failedIds.length > 0 ? (
                <RotateCcw className="h-6 w-6" />
              ) : (
                <CheckCircle2 className="h-6 w-6" />
              )}
            </span>
            <div className="min-w-0">
              <h3
                className="font-display text-xl font-bold leading-tight"
                style={{ color: failedIds.length > 0 ? '#991B1B' : '#065F46' }}
              >
                Repasar mis fallos
              </h3>
              <p
                className="text-sm font-semibold mt-0.5"
                style={{ color: failedIds.length > 0 ? '#7F1D1D' : '#047857' }}
              >
                {failedIds.length > 0
                  ? `Tienes ${failedIds.length} ${failedIds.length === 1 ? 'pregunta pendiente' : 'preguntas pendientes'} por dominar.`
                  : '¡Excelente! No tienes preguntas pendientes en tu cola de fallos.'}
              </p>
            </div>
          </div>
          <span
            className="tabular-nums shrink-0 rounded-full bg-white/85 px-3 py-1 font-display text-base font-bold"
            style={{ color: failedIds.length > 0 ? '#991B1B' : '#065F46' }}
          >
            {failedIds.length}
          </span>
        </Link>

        {/* Characters grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {CHARACTERS.map((char) => {
            const m = getCharacterMastery(activeProfile, char.id);
            return (
              <Link
                key={char.id}
                to={`/estudio/${char.id}`}
                className="clay-interactive block"
              >
                <ClayCard className="scroll-list-item p-4 space-y-3 h-full">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={char.imageSrc}
                      alt={char.shortName}
                      decoding="async"
                      className="h-14 w-14 shrink-0 object-contain"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-xl font-bold text-[#1E293B] truncate">
                        {char.order}. {char.shortName}
                      </h3>
                      <p className="text-xs font-semibold text-[#64748B] truncate">
                        {char.readingRange}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <ProgressBar
                      value={m.percent}
                      max={100}
                      color={char.colors.primary}
                      trackColor={char.colors.soft}
                      heightClass="h-3"
                    />
                    <div className="flex justify-between text-xs font-bold text-[#475569]">
                      <span className="tabular-nums">
                        {m.mastered}/{m.total} dominadas
                      </span>
                      <span className="tabular-nums">{m.percent}%</span>
                    </div>
                  </div>
                </ClayCard>
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
