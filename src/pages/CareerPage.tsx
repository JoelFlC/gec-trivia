import { BookOpen, Flame, Home, Play, RotateCcw, ShieldAlert, Timer } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import trophyImg from '../assets/brand/trophy-3d.webp';
import { sfx } from '../audio/sfx';
import { tts } from '../audio/tts';
import { AnswerSheet, type AnswerOutcome } from '../components/game/AnswerSheet';
import { CelebrationBurst } from '../components/game/CelebrationBurst';
import { LivesHearts } from '../components/game/LivesHearts';
import { QuestionCard } from '../components/game/QuestionCard';
import { AppShell } from '../components/layout/AppShell';
import { ClayButton } from '../components/ui/ClayButton';
import { ClayCard } from '../components/ui/ClayCard';
import { getAllQuestions, getQuestionById } from '../data/questionRepository';
import { buildShuffledOptions, shuffleArray } from '../engine/shuffle';
import { selectActiveProfile, useAppStore } from '../store/useAppStore';
import { CAREER_SPLITS, type CareerSplitMilestone } from '../types/game';
import type { ShuffledOption } from '../types/quiz';
import { formatTimeMMSS } from '../utils/textNormalize';

type CareerPhase = 'setup' | 'playing' | 'answer' | 'finished';

export function CareerPage() {
  const navigate = useNavigate();
  const activeProfile = useAppStore(selectActiveProfile);
  const recordAnswer = useAppStore((s) => s.recordAnswer);
  const updateCareerRecords = useAppStore((s) => s.updateCareerRecords);

  const [extremeMode, setExtremeMode] = useState(false);
  const [phase, setPhase] = useState<CareerPhase>('setup');
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionFailedIds, setSessionFailedIds] = useState<string[]>([]);
  const [splitsHit, setSplitsHit] = useState<Partial<Record<CareerSplitMilestone, number>>>({});
  const [newRecords, setNewRecords] = useState<string[]>([]);
  const [completedAll, setCompletedAll] = useState(false);

  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<AnswerOutcome>('correct');
  const [sheetNote, setSheetNote] = useState<string | undefined>(undefined);
  const [celebrationKey, setCelebrationKey] = useState<number | null>(null);

  // Active stopwatch (ms netos — pausado en TTS y en AnswerSheet)
  const [activeMs, setActiveMs] = useState(0);
  const activeMsRef = useRef(0);
  const lastPerfRef = useRef(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);

  const currentQuestion = queueIds[cursor] ? getQuestionById(queueIds[cursor]!) ?? null : null;
  const options = useMemo(
    () => (currentQuestion ? buildShuffledOptions(currentQuestion) : []),
    [currentQuestion],
  );

  useEffect(() => {
    return () => tts.stop();
  }, []);

  // Stopwatch loop: runs ONLY while phase === 'playing' and TTS is NOT speaking
  useEffect(() => {
    if (phase !== 'playing' || isSpeaking) return;
    lastPerfRef.current = performance.now();
    const id = window.setInterval(() => {
      if (document.hidden) {
        lastPerfRef.current = performance.now();
        return;
      }
      const now = performance.now();
      const dt = now - lastPerfRef.current;
      lastPerfRef.current = now;
      activeMsRef.current += dt;
      setActiveMs(activeMsRef.current);
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, isSpeaking]);

  if (!activeProfile) {
    return <Navigate to="/perfiles" replace />;
  }

  const totalBank = getAllQuestions().length;
  const currentBucket = extremeMode
    ? activeProfile.careerRecords.extreme
    : activeProfile.careerRecords.standard;

  const startCareer = () => {
    tts.stop();
    const mixed = shuffleArray(getAllQuestions()).map((q) => q.id);
    setQueueIds(mixed);
    setCursor(0);
    setLives(extremeMode ? 1 : 3);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setSessionFailedIds([]);
    setSplitsHit({});
    setNewRecords([]);
    setCompletedAll(false);
    setSelectedOptId(null);
    setIsSpeaking(false);
    setTtsError(null);
    activeMsRef.current = 0;
    setActiveMs(0);
    setPhase('playing');
  };

  const handleToggleSpeak = () => {
    if (!currentQuestion) return;
    if (isSpeaking) {
      tts.stop();
      setIsSpeaking(false);
      return;
    }
    setTtsError(null);
    const chunks = tts.buildQuestionSpeechChunks(currentQuestion.question, options);
    tts.speakChunks(chunks, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setIsSpeaking(false);
        setTtsError(msg ?? 'No se pudo iniciar la lectura.');
      },
    });
  };

  const handleAnswer = (opt: ShuffledOption) => {
    if (!currentQuestion || phase !== 'playing') return;
    tts.stop();
    setIsSpeaking(false);
    setSelectedOptId(opt.id);
    recordAnswer(currentQuestion.id, opt.isCorrect);

    if (opt.isCorrect) {
      sfx.playCorrect();
      const nextCorrect = correctCount + 1;
      const nextStreak = streak + 1;
      setCorrectCount(nextCorrect);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));

      const splitHit = CAREER_SPLITS.find((m) => m === nextCorrect);
      if (splitHit) {
        setSplitsHit((prev) => ({ ...prev, [splitHit]: Math.round(activeMsRef.current) }));
        setCelebrationKey(Date.now());
        setSheetNote(`¡Hito alcanzado! ${splitHit} aciertos en ${formatTimeMMSS(activeMsRef.current)}.`);
      } else {
        setSheetNote(`Racha actual: ${nextStreak}`);
      }
      setOutcome('correct');
    } else {
      sfx.playWrong();
      const nextLives = Math.max(0, lives - 1);
      setLives(nextLives);
      setStreak(0);
      setSessionFailedIds((prev) =>
        prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id],
      );
      setSheetNote(`Vidas restantes: ${nextLives}`);
      setOutcome('wrong');
    }

    setPhase('answer');
  };

  const handleNext = () => {
    setSelectedOptId(null);
    const outOfLives = lives <= 0;
    const finishedDeck = cursor + 1 >= queueIds.length;

    if (outOfLives || finishedDeck) {
      const doneAll = finishedDeck && !outOfLives;
      setCompletedAll(doneAll);
      if (doneAll) {
        sfx.playVictory();
        setCelebrationKey(Date.now() + 1);
      }
      const records = updateCareerRecords({
        extremeMode,
        bestStreak,
        correctCount,
        totalActiveMs: Math.round(activeMsRef.current),
        splitsHit,
        completedAll: doneAll,
      });
      setNewRecords(records);
      setPhase('finished');
      return;
    }

    setCursor((c) => c + 1);
    setPhase('playing');
  };

  const avgSec =
    correctCount > 0 ? (activeMs / 1000 / correctCount).toFixed(1) : '—';

  const failedIdsQuery = sessionFailedIds.join(',');

  return (
    <AppShell title="Modo Carrera" backTo="/" showProfile={false} maxWidthClass="max-w-2xl">
      <CelebrationBurst triggerKey={celebrationKey} intensity={completedAll ? 'victory' : 'crown'} />

      <div className="space-y-4 pb-8">
        {phase === 'setup' && (
          <div className="space-y-4">
            <ClayCard className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFEDD5] text-[#C2410C]">
                  <Flame className="h-8 w-8" />
                </span>
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#1E293B]">
                    Supervivencia sin reloj
                  </h2>
                  <p className="text-sm font-semibold text-[#475569]">
                    {totalBank} preguntas aleatorias. El cronómetro global se pausa al escuchar audio o leer la respuesta.
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={extremeMode}
                onClick={() => setExtremeMode((v) => !v)}
                className={[
                  'clay-interactive flex w-full min-h-[60px] items-center justify-between gap-3 rounded-[20px] p-4 border-2 cursor-pointer text-left',
                  extremeMode
                    ? 'bg-[#FEE2E2] border-[#EF4444] text-[#991B1B]'
                    : 'bg-[#FFF8EE] border-[#E7D8C3] text-[#1E293B]',
                ].join(' ')}
              >
                <div className="flex items-center gap-3">
                  <ShieldAlert className="h-6 w-6 shrink-0" />
                  <div>
                    <p className="font-display text-base font-bold">Modo Extremo (1 vida)</p>
                    <p className="text-xs font-semibold opacity-85">
                      Un solo error termina la carrera. Récords separados.
                    </p>
                  </div>
                </div>
                <span
                  className="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full"
                  style={{
                    backgroundColor: extremeMode ? '#DC2626' : '#CBD5E1',
                    transition: 'background-color 160ms ease',
                  }}
                >
                  <span
                    className="inline-block h-5 w-5 rounded-full bg-white"
                    style={{
                      transform: extremeMode ? 'translateX(24px)' : 'translateX(4px)',
                      transition: 'transform 160ms var(--ease-out)',
                    }}
                  />
                </span>
              </button>

              <ClayButton variant="gold" size="lg" fullWidth onClick={startCareer}>
                <Play className="h-5 w-5 fill-current" />
                Iniciar Carrera {extremeMode ? 'Extrema' : 'Estándar'}
              </ClayButton>
            </ClayCard>

            <ClayCard soft className="p-4 space-y-2">
              <h3 className="font-display text-lg font-bold text-[#1E293B]">
                Tus récords ({extremeMode ? 'Extremo' : 'Estándar'})
              </h3>
              <div className="grid grid-cols-2 gap-2.5 text-sm font-bold text-[#334155]">
                <div className="rounded-2xl bg-white p-3">
                  <p className="text-xs text-[#64748B]">Mejor racha</p>
                  <p className="tabular-nums font-display text-xl text-[#1E3A8A]">
                    {currentBucket.bestStreak}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-3">
                  <p className="text-xs text-[#64748B]">Mejor ritmo</p>
                  <p className="tabular-nums font-display text-xl text-[#1E3A8A]">
                    {currentBucket.bestAvgSecondsPerQuestion !== null
                      ? `${currentBucket.bestAvgSecondsPerQuestion}s`
                      : '—'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {CAREER_SPLITS.map((m) => (
                  <span
                    key={m}
                    className="tabular-nums rounded-full bg-white px-3 py-1 text-xs font-bold text-[#475569] border border-[#E7D8C3]"
                  >
                    {m} aciertos:{' '}
                    {currentBucket.splitsMs[m] !== undefined
                      ? formatTimeMMSS(currentBucket.splitsMs[m])
                      : '—'}
                  </span>
                ))}
              </div>
            </ClayCard>
          </div>
        )}

        {(phase === 'playing' || phase === 'answer') && currentQuestion && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <LivesHearts lives={lives} maxLives={extremeMode ? 1 : 3} />
              <div className="clay-pill inline-flex items-center gap-1.5 rounded-full bg-[#FFFDF9] px-3 py-1.5 border border-[#E7D8C3]">
                <Timer className="h-4 w-4 text-[#2563EB]" />
                <span className="tabular-nums text-sm font-extrabold text-[#1E293B]">
                  {formatTimeMMSS(activeMs)}
                </span>
                {(isSpeaking || phase === 'answer') && (
                  <span className="text-[11px] font-bold text-[#2563EB]">pausa</span>
                )}
              </div>
              <span className="clay-pill tabular-nums rounded-full bg-[#FEF3C7] px-3 py-1.5 text-xs font-extrabold text-[#78350F]">
                Racha: {streak} · {correctCount}/{totalBank}
              </span>
            </div>

            <QuestionCard
              question={currentQuestion}
              options={options}
              disabled={phase === 'answer'}
              selectedOptionId={selectedOptId}
              onAnswer={handleAnswer}
              isSpeaking={isSpeaking}
              ttsError={ttsError}
              onToggleSpeak={handleToggleSpeak}
            />
          </>
        )}

        {phase === 'finished' && (
          <ClayCard className="p-6 sm:p-8 text-center space-y-5">
            <img src={trophyImg} alt="Resumen de carrera" decoding="async" className="mx-auto h-24 w-24 object-contain" />
            <div className="space-y-1">
              <h2 className="font-display text-3xl font-bold text-[#1E293B]">
                {completedAll ? '¡Completaste toda la carrera!' : 'Carrera finalizada'}
              </h2>
              <p className="text-sm font-bold text-[#64748B]">
                Modo {extremeMode ? 'Extremo (1 vida)' : 'Estándar (3 vidas)'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'Aciertos', value: `${correctCount}/${totalBank}` },
                { label: 'Mejor racha', value: bestStreak },
                { label: 'Tiempo neto', value: formatTimeMMSS(activeMs) },
                { label: 'Ritmo', value: avgSec === '—' ? '—' : `${avgSec}s` },
              ].map((stat) => (
                <div key={stat.label} className="rounded-[18px] bg-[#FFF8EE] p-3 border border-[#E7D8C3]">
                  <p className="tabular-nums font-display text-xl font-bold text-[#1E3A8A]">
                    {stat.value}
                  </p>
                  <p className="text-xs font-bold text-[#64748B]">{stat.label}</p>
                </div>
              ))}
            </div>

            {newRecords.length > 0 && (
              <div className="rounded-[18px] bg-[#FEF3C7] p-3.5 text-sm font-bold text-[#78350F] space-y-1">
                {newRecords.map((rec) => (
                  <p key={rec}>{rec}</p>
                ))}
              </div>
            )}

            <div className="space-y-2.5">
              {sessionFailedIds.length > 0 && (
                <ClayButton
                  variant="danger"
                  size="lg"
                  fullWidth
                  onClick={() => navigate(`/estudio/fallos?ids=${encodeURIComponent(failedIdsQuery)}`)}
                >
                  <BookOpen className="h-5 w-5" />
                  Repasar fallos de esta partida ({sessionFailedIds.length})
                </ClayButton>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <ClayButton variant="gold" size="lg" fullWidth onClick={startCareer}>
                  <RotateCcw className="h-5 w-5" />
                  Correr de nuevo
                </ClayButton>
                <Link to="/" className="block">
                  <ClayButton variant="secondary" size="lg" fullWidth>
                    <Home className="h-5 w-5" />
                    Menú principal
                  </ClayButton>
                </Link>
              </div>
            </div>
          </ClayCard>
        )}
      </div>

      <AnswerSheet
        open={phase === 'answer'}
        question={currentQuestion}
        outcome={outcome}
        extraNote={sheetNote}
        nextLabel={lives <= 0 || cursor + 1 >= queueIds.length ? 'Ver resumen' : 'Siguiente'}
        onNext={handleNext}
      />
    </AppShell>
  );
}
