import { BookOpen, Download, Crown, UserCircle2, X } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import crownImg from '../assets/brand/crown-3d.webp';
import logoGec from '../assets/brand/logo-gec.webp';
import { AppShell } from '../components/layout/AppShell';
import { AvatarView } from '../components/ui/AvatarView';
import { ClayButton } from '../components/ui/ClayButton';
import { ClayCard } from '../components/ui/ClayCard';
import {
  ModeCareerIcon,
  ModeDocumentIcon,
  ModeStudyIcon,
  ModeVersusIcon,
} from '../components/ui/ClayModeIcons';
import { InstallPwaModal } from '../components/ui/InstallPwaModal';
import { ProgressBar } from '../components/ui/ProgressBar';
import { getTotalQuestionCount } from '../data/questionRepository';
import { getFailedQuestionIds, getGlobalMastery, getRankForPercent } from '../engine/progression';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { selectActiveProfile, useAppStore } from '../store/useAppStore';

export function HomePage() {
  const activeProfile = useAppStore(selectActiveProfile);
  const pwa = usePwaInstall();

  if (!activeProfile) {
    return <Navigate to="/perfiles" replace />;
  }

  const mastery = getGlobalMastery(activeProfile);
  const rank = getRankForPercent(mastery.percent);
  const failedCount = getFailedQuestionIds(activeProfile).length;
  const totalQuestions = getTotalQuestionCount();

  return (
    <AppShell>
      <div className="space-y-5 pb-6">
        {/* Hero Greeting + Active Profile Status */}
        <ClayCard className="p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <img
                src={logoGec}
                alt="GEC"
                decoding="async"
                className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 object-contain"
              />
              <div className="min-w-0">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E3A8A] leading-tight">
                  ¡Hola, {activeProfile.name}!
                </h1>
                <p className="mt-0.5 text-sm font-bold" style={{ color: rank.color }}>
                  {rank.name} · {mastery.mastered}/{totalQuestions} dominadas
                </p>
              </div>
            </div>

            <Link
              to="/perfiles"
              className="clay-interactive inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FFF8EE] px-3.5 text-sm font-bold text-[#334155] border-2 border-[#E7D8C3]"
            >
              <AvatarView avatar={activeProfile.avatar} name={activeProfile.name} size={26} />
              Cambiar perfil
            </Link>
          </div>

          <div className="mt-4 space-y-1.5">
            <ProgressBar
              value={mastery.percent}
              max={100}
              color={rank.color}
              label="Progreso global"
            />
            <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
              <span className="tabular-nums">{mastery.percent}% de dominio general</span>
              {failedCount > 0 ? (
                <Link
                  to="/estudio/fallos"
                  className="text-[#DC2626] underline underline-offset-2"
                >
                  {failedCount} por repasar
                </Link>
              ) : (
                <span>Sin fallos pendientes</span>
              )}
            </div>
          </div>
        </ClayCard>

        {/* Mobile-only Web Install Banner (hidden on desktop & standalone mode) */}
        {pwa.canShowInstallBanner && (
          <div className="clay-surface relative flex items-center gap-3 rounded-[22px] bg-[#FEF3C7] p-3.5 border-2 border-[#F59E0B]/60">
            <img
              src={logoGec}
              alt="GEC"
              decoding="async"
              className="h-12 w-12 shrink-0 object-contain"
            />
            <div className="min-w-0 flex-1 pr-6">
              <p className="font-display text-sm font-bold text-[#451A03] leading-tight">
                Instala GEC en tu celular
              </p>
              <p className="text-xs font-semibold text-[#78350F] leading-snug mt-0.5">
                Juega más rápido y 100% sin internet.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void pwa.triggerInstall()}
              className="clay-interactive inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[16px] bg-[#F59E0B] px-3.5 text-xs font-extrabold text-[#451A03] border border-[#B45309]/40 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Instalar app
            </button>
            <button
              type="button"
              onClick={pwa.dismissBanner}
              aria-label="Cerrar sugerencia de instalación"
              className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full text-[#78350F] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Primary CTA: Aventura de Coronas */}
        <Link
          to="/aventura"
          className="clay-interactive clay-btn-shadow flex w-full items-center justify-between gap-4 rounded-[28px] bg-[#2563EB] p-5 sm:p-6 text-white border-2 border-[#60A5FA]/60"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1E3A8A]/70 px-3 py-1 text-xs font-extrabold text-[#FDE68A]">
              <Crown className="h-3.5 w-3.5 fill-current" />
              Modo principal
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              Aventura de Coronas
            </h2>
            <p className="text-sm sm:text-base font-semibold text-[#DBEAFE] leading-snug">
              Gira la ruleta, cuida tus 3 vidas y conquista las 6 coronas.
            </p>
          </div>
          <img
            src={crownImg}
            alt="Corona dorada"
            decoding="async"
            className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 object-contain"
          />
        </Link>

        {/* Secondary Game & Study Modes with 3D Clay Icons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Link
            to="/carrera"
            className="clay-interactive clay-surface flex items-center gap-3.5 rounded-[24px] p-4 min-h-[104px]"
          >
            <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#FFEDD5] border border-[#FED7AA]">
              <ModeCareerIcon className="h-14 w-14" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-xl font-bold text-[#1E293B]">Modo Carrera</h3>
              <p className="mt-0.5 text-sm font-semibold text-[#475569] leading-snug">
                Supervivencia aleatoria sin límite por pregunta, cronómetro global y splits.
              </p>
            </div>
          </Link>

          <Link
            to="/versus"
            className="clay-interactive clay-surface flex items-center gap-3.5 rounded-[24px] p-4 min-h-[104px]"
          >
            <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#FEE2E2] border border-[#FECACA]">
              <ModeVersusIcon className="h-14 w-14" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-xl font-bold text-[#1E293B]">Versus Local</h3>
              <p className="mt-0.5 text-sm font-semibold text-[#475569] leading-snug">
                Pasa el celular con 2 a 6 jugadores o equipos sin afectar tu perfil.
              </p>
            </div>
          </Link>

          <Link
            to="/estudio"
            className="clay-interactive clay-surface flex items-center gap-3.5 rounded-[24px] p-4 min-h-[104px]"
          >
            <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#D1FAE5] border border-[#A7F3D0]">
              <ModeStudyIcon className="h-14 w-14" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-xl font-bold text-[#1E293B]">Modo Estudio</h3>
              <p className="mt-0.5 text-sm font-semibold text-[#475569] leading-snug">
                Repaso cronológico por personaje, flashcards y tus fallos.
              </p>
            </div>
          </Link>

          <Link
            to="/documento"
            className="clay-interactive clay-surface flex items-center gap-3.5 rounded-[24px] p-4 min-h-[104px]"
          >
            <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] border border-[#DDD6FE]">
              <ModeDocumentIcon className="h-14 w-14" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-xl font-bold text-[#1E293B]">Modo Documento</h3>
              <p className="mt-0.5 text-sm font-semibold text-[#475569] leading-snug">
                Lectura fiel del cuestionario completo con buscador y texto A- / A+.
              </p>
            </div>
          </Link>
        </div>

        {/* Footer quick actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link to="/perfil">
            <ClayButton variant="secondary">
              <UserCircle2 className="h-5 w-5 text-[#2563EB]" />
              Mi progreso y respaldo
            </ClayButton>
          </Link>
          <Link to="/estudio/fallos">
            <ClayButton variant="secondary">
              <BookOpen className="h-5 w-5 text-[#047857]" />
              Mis fallos ({failedCount})
            </ClayButton>
          </Link>
        </div>
      </div>

      <InstallPwaModal
        open={pwa.showGuideModal}
        platform={pwa.platform}
        onClose={pwa.closeGuideModal}
      />
    </AppShell>
  );
}
