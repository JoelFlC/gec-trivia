import { Crown, RotateCcw, BookOpen, Home } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import crownImg from '../assets/brand/crown-3d.webp';
import trophyImg from '../assets/brand/trophy-3d.webp';
import { sfx } from '../audio/sfx';
import { tts } from '../audio/tts';
import { AnswerSheet, type AnswerOutcome } from '../components/game/AnswerSheet';
import { CelebrationBurst } from '../components/game/CelebrationBurst';
import { CrownPickerModal } from '../components/game/CrownPickerModal';
import { LivesHearts } from '../components/game/LivesHearts';
import { QuestionCard } from '../components/game/QuestionCard';
import { StreakBar } from '../components/game/StreakBar';
import { Wheel3D } from '../components/game/Wheel3D';
import { AppShell } from '../components/layout/AppShell';
import { ClayButton } from '../components/ui/ClayButton';
import { ClayCard } from '../components/ui/ClayCard';
import { CHARACTERS, CHARACTER_MAP } from '../data/characters';
import { getQuestionById } from '../data/questionRepository';
import {
  getMissingCrowns,
  getProfileQuestionTimeLimit,
  shouldTtsAlwaysPause,
} from '../engine/gameRules';
import { pickPrioritizedQuestion } from '../engine/progression';
import { buildShuffledOptions, shuffleArray } from '../engine/shuffle';
import { selectActiveProfile, useAppStore } from '../store/useAppStore';
import type { AdventureState, WheelSlot } from '../types/game';
import type { CharacterId, ShuffledOption } from '../types/quiz';

function createInitialAdventure(): AdventureState {
  return {
    phase: 'spinning',
    crowns: [],
    lives: 3,
    streak: 0,
    isCrownChallenge: false,
    targetCharacter: null,
    currentQuestionId: null,
    usedQuestionIds: [],
    sessionFailedIds: [],
    sessionCorrectCount: 0,
    sessionWrongCount: 0,
    lifelines: {
      fiftyFifty: true,
      bibleHint: true,
    },
    eliminatedOptionIds: [],
    hintRevealed: false,
    ttsPauseUsedForQuestion: false,
  };
}

export function AdventurePage() {
  const navigate = useNavigate();
  const activeProfile = useAppStore(selectActiveProfile);
  const recordAnswer = useAppStore((s) => s.recordAnswer);
  const recordAdventureResult = useAppStore((s) => s.recordAdventureResult);

  const [game, setGame] = useState<AdventureState>(createInitialAdventure);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<AnswerOutcome>('correct');
  const [sheetNote, setSheetNote] = useState<string | undefined>(undefined);
  const [celebrationKey, setCelebrationKey] = useState<number | null>(null);
  const [celebrationIntensity, setCelebrationIntensity] = useState<'crown' | 'victory'>('crown');

  // Timer & TTS state
  const timeLimitSec = getProfileQuestionTimeLimit(activeProfile);
  const [timeRemainingSec, setTimeRemainingSec] = useState<number | null>(timeLimitSec);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [pauseFromTts, setPauseFromTts] = useState(false);

  const lastTickRef = useRef<number>(0);
  const pendingAdvanceRef = useRef<{
    outcome: AnswerOutcome;
    awardedCrown: boolean;
    won: boolean;
    lost: boolean;
    needsCrownPick: boolean;
  } | null>(null);

  const currentQuestion = game.currentQuestionId ? getQuestionById(game.currentQuestionId) ?? null : null;
  const options = useMemo(
    () => (currentQuestion ? buildShuffledOptions(currentQuestion) : []),
    [currentQuestion],
  );

  useEffect(() => {
    return () => tts.stop();
  }, []);

  const finishQuestion = useCallback(
    (ansOutcome: AnswerOutcome, selectedOption?: ShuffledOption) => {
      if (!currentQuestion || game.phase !== 'question') return;
      tts.stop();
      setIsSpeaking(false);
      setPauseFromTts(false);

      const isCorrect = ansOutcome === 'correct';
      if (selectedOption) setSelectedOptId(selectedOption.id);
      recordAnswer(currentQuestion.id, isCorrect);

      let awardedCrown = false;
      let nextCrowns = game.crowns;
      let nextLives = game.lives;
      let nextStreak = game.streak;
      let needsCrownPick = false;
      const nextFailed = isCorrect
        ? game.sessionFailedIds
        : game.sessionFailedIds.includes(currentQuestion.id)
          ? game.sessionFailedIds
          : [...game.sessionFailedIds, currentQuestion.id];

      if (isCorrect) {
        if (game.isCrownChallenge && game.targetCharacter && !game.crowns.includes(game.targetCharacter)) {
          awardedCrown = true;
          nextCrowns = [...game.crowns, game.targetCharacter];
          nextStreak = 0;
          sfx.playCrown();
          setCelebrationIntensity(nextCrowns.length >= 6 ? 'victory' : 'crown');
          setCelebrationKey(Date.now());
          setSheetNote(
            `¡Conquistaste la corona de ${CHARACTER_MAP[game.targetCharacter].shortName}!`,
          );
        } else {
          sfx.playCorrect();
          nextStreak = game.streak + 1;
          if (nextStreak >= 3 && game.crowns.length < 6) {
            needsCrownPick = true;
            nextStreak = 0;
            setSheetNote('¡Racha de 3/3! Elige qué corona conquistar.');
          } else {
            setSheetNote(`Racha: ${nextStreak}/3`);
          }
        }
      } else {
        sfx.playWrong();
        nextLives = Math.max(0, game.lives - 1);
        nextStreak = 0;
        setSheetNote(
          ansOutcome === 'timeout'
            ? `Perdiste 1 vida por tiempo. Vidas restantes: ${nextLives}.`
            : `Perdiste 1 vida. Vidas restantes: ${nextLives}.`,
        );
      }

      const won = nextCrowns.length >= 6;
      const lost = nextLives <= 0;

      pendingAdvanceRef.current = {
        outcome: ansOutcome,
        awardedCrown,
        won,
        lost,
        needsCrownPick,
      };

      setOutcome(ansOutcome);
      setGame((prev) => ({
        ...prev,
        phase: 'answer',
        crowns: nextCrowns,
        lives: nextLives,
        streak: nextStreak,
        sessionFailedIds: nextFailed,
        sessionCorrectCount: prev.sessionCorrectCount + (isCorrect ? 1 : 0),
        sessionWrongCount: prev.sessionWrongCount + (isCorrect ? 0 : 1),
      }));
    },
    [currentQuestion, game, recordAnswer],
  );

  // Delta-based question timer (respects TTS pause rule & AnswerSheet pause)
  useEffect(() => {
    if (game.phase !== 'question' || timeLimitSec === null) return;
    if (pauseFromTts) return;

    lastTickRef.current = performance.now();
    const interval = window.setInterval(() => {
      if (document.hidden) {
        lastTickRef.current = performance.now();
        return;
      }
      const now = performance.now();
      const dtSec = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;

      setTimeRemainingSec((prev) => {
        if (prev === null) return null;
        const next = Math.max(0, prev - dtSec);
        if (next === 0) {
          window.clearInterval(interval);
          window.setTimeout(() => finishQuestion('timeout'), 0);
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [game.phase, pauseFromTts, timeLimitSec, finishQuestion]);

  if (!activeProfile) {
    return <Navigate to="/perfiles" replace />;
  }

  const startQuestionFor = (characterId: CharacterId, isCrownChallenge: boolean) => {
    const q = pickPrioritizedQuestion(characterId, game.usedQuestionIds, activeProfile);
    if (!q) return;
    tts.stop();
    setIsSpeaking(false);
    setTtsError(null);
    setPauseFromTts(false);
    setSelectedOptId(null);
    setTimeRemainingSec(timeLimitSec);

    setGame((prev) => ({
      ...prev,
      phase: 'question',
      targetCharacter: characterId,
      isCrownChallenge,
      currentQuestionId: q.id,
      usedQuestionIds: prev.usedQuestionIds.includes(q.id)
        ? prev.usedQuestionIds
        : [...prev.usedQuestionIds, q.id],
      eliminatedOptionIds: [],
      hintRevealed: false,
      ttsPauseUsedForQuestion: false,
    }));
  };

  const handleWheelResult = (slot: WheelSlot) => {
    if (slot === 'crown') {
      const missing = getMissingCrowns(game.crowns);
      if (missing.length > 0) {
        setGame((prev) => ({ ...prev, phase: 'crown-pick', isCrownChallenge: true }));
      } else {
        startQuestionFor('jose', false);
      }
      return;
    }
    startQuestionFor(slot, false);
  };

  const handleToggleSpeak = () => {
    if (!currentQuestion) return;
    if (isSpeaking) {
      tts.stop();
      setIsSpeaking(false);
      setPauseFromTts(false);
      return;
    }

    const alwaysPause = shouldTtsAlwaysPause(activeProfile.paceMode);
    const shouldPauseNow = alwaysPause || !game.ttsPauseUsedForQuestion;

    setTtsError(null);
    const chunks = tts.buildQuestionSpeechChunks(currentQuestion.question, options);
    tts.speakChunks(chunks, {
      onStart: () => {
        setIsSpeaking(true);
        if (shouldPauseNow && timeLimitSec !== null) {
          setPauseFromTts(true);
          if (!alwaysPause) {
            setGame((prev) => ({ ...prev, ttsPauseUsedForQuestion: true }));
          }
        }
      },
      onEnd: () => {
        setIsSpeaking(false);
        setPauseFromTts(false);
      },
      onError: (msg) => {
        setIsSpeaking(false);
        setPauseFromTts(false);
        setTtsError(msg ?? 'No se pudo iniciar la lectura.');
      },
    });
  };

  const handleUseFiftyFifty = () => {
    if (!game.lifelines.fiftyFifty || game.phase !== 'question') return;
    const wrongIds = options.filter((o) => !o.isCorrect).map((o) => o.id);
    const toEliminate = shuffleArray(wrongIds).slice(0, 2);
    setGame((prev) => ({
      ...prev,
      lifelines: { ...prev.lifelines, fiftyFifty: false },
      eliminatedOptionIds: toEliminate,
    }));
  };

  const handleUseBibleHint = () => {
    if (!game.lifelines.bibleHint || game.phase !== 'question') return;
    setGame((prev) => ({
      ...prev,
      lifelines: { ...prev.lifelines, bibleHint: false },
      hintRevealed: true,
    }));
  };

  const handleNextAfterAnswer = () => {
    const info = pendingAdvanceRef.current;
    pendingAdvanceRef.current = null;
    setSelectedOptId(null);

    if (!info) {
      setGame((prev) => ({ ...prev, phase: 'spinning', isCrownChallenge: false, currentQuestionId: null }));
      return;
    }

    if (info.won) {
      sfx.playVictory();
      recordAdventureResult(true);
      setCelebrationIntensity('victory');
      setCelebrationKey(Date.now() + 1);
      setGame((prev) => ({ ...prev, phase: 'victory', currentQuestionId: null }));
      return;
    }

    if (info.lost) {
      recordAdventureResult(false);
      setGame((prev) => ({ ...prev, phase: 'defeat', currentQuestionId: null }));
      return;
    }

    if (info.needsCrownPick) {
      setGame((prev) => ({ ...prev, phase: 'crown-pick', isCrownChallenge: true, currentQuestionId: null }));
      return;
    }

    setGame((prev) => ({
      ...prev,
      phase: 'spinning',
      isCrownChallenge: false,
      targetCharacter: null,
      currentQuestionId: null,
    }));
  };

  const restartGame = () => {
    tts.stop();
    setGame(createInitialAdventure());
    setSelectedOptId(null);
    setTimeRemainingSec(timeLimitSec);
    setIsSpeaking(false);
    setPauseFromTts(false);
    setCelebrationKey(null);
  };

  const failedIdsQuery = game.sessionFailedIds.join(',');

  return (
    <AppShell
      title="Aventura de Coronas"
      backTo="/"
      showProfile={false}
      maxWidthClass="max-w-2xl"
    >
      <CelebrationBurst triggerKey={celebrationKey} intensity={celebrationIntensity} />

      <div className="space-y-4 pb-8">
        {/* Game HUD */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <LivesHearts lives={game.lives} maxLives={3} />
          <StreakBar streak={game.streak} target={3} />
          <div className="clay-pill inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1.5 border border-[#F59E0B]/40">
            <img src={crownImg} alt="" decoding="async" className="h-5 w-5 object-contain" />
            <span className="tabular-nums text-xs font-extrabold text-[#78350F]">
              {game.crowns.length}/6
            </span>
          </div>
        </div>

        {/* Owned Crowns Strip */}
        <ClayCard soft className="p-3">
          <div className="grid grid-cols-6 gap-2">
            {CHARACTERS.map((char) => {
              const owned = game.crowns.includes(char.id);
              return (
                <div
                  key={char.id}
                  className="flex flex-col items-center gap-1"
                  title={owned ? `${char.shortName}: conquistada` : `${char.shortName}: pendiente`}
                >
                  <div
                    className="relative flex h-11 w-11 items-center justify-center rounded-full border-2"
                    style={{
                      backgroundColor: owned ? char.colors.soft : '#F1F5F9',
                      borderColor: owned ? char.colors.primary : '#CBD5E1',
                      opacity: owned ? 1 : 0.42,
                    }}
                  >
                    <img
                      src={char.imageSrc}
                      alt={char.shortName}
                      decoding="async"
                      className="h-8 w-8 object-contain"
                    />
                    {owned && (
                      <Crown className="absolute -right-1 -top-1 h-4 w-4 text-[#D97706] fill-[#F59E0B]" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </ClayCard>

        {/* Phases */}
        {game.phase === 'spinning' && (
          <ClayCard className="p-5 sm:p-7 flex flex-col items-center gap-4 text-center">
            <h2 className="font-display text-2xl font-bold text-[#1E293B]">
              Gira para elegir tu desafío
            </h2>
            <Wheel3D onResult={handleWheelResult} />
          </ClayCard>
        )}

        {(game.phase === 'question' || game.phase === 'answer') && currentQuestion && (
          <QuestionCard
            question={currentQuestion}
            options={options}
            isCrownChallenge={game.isCrownChallenge}
            disabled={game.phase === 'answer'}
            selectedOptionId={selectedOptId}
            eliminatedOptionIds={game.eliminatedOptionIds}
            hintRevealed={game.hintRevealed}
            lifelines={game.lifelines}
            onUseFiftyFifty={handleUseFiftyFifty}
            onUseBibleHint={handleUseBibleHint}
            onAnswer={(opt) => finishQuestion(opt.isCorrect ? 'correct' : 'wrong', opt)}
            timeRemainingSec={timeRemainingSec}
            timeLimitSec={timeLimitSec}
            timerPaused={pauseFromTts || game.phase === 'answer'}
            isSpeaking={isSpeaking}
            ttsError={ttsError}
            onToggleSpeak={handleToggleSpeak}
          />
        )}

        {/* Victory / Defeat Summary */}
        {(game.phase === 'victory' || game.phase === 'defeat') && (
          <ClayCard className="p-6 sm:p-8 text-center space-y-5">
            <img
              src={game.phase === 'victory' ? trophyImg : crownImg}
              alt={game.phase === 'victory' ? 'Trofeo de victoria' : 'Corona'}
              decoding="async"
              className="mx-auto h-28 w-28 object-contain"
            />
            <div className="space-y-1">
              <h2 className="font-display text-3xl font-bold text-[#1E293B]">
                {game.phase === 'victory'
                  ? '¡Conquistaste las 6 coronas!'
                  : '¡Buen intento, guerrero!'}
              </h2>
              <p className="text-base font-semibold text-[#475569]">
                Lograste <strong>{game.crowns.length}/6 coronas</strong>,{' '}
                <strong>{game.sessionCorrectCount} aciertos</strong> y{' '}
                <strong>{game.sessionWrongCount} errores</strong>.
              </p>
            </div>

            <div className="space-y-2.5">
              {game.sessionFailedIds.length > 0 && (
                <ClayButton
                  variant="danger"
                  size="lg"
                  fullWidth
                  onClick={() => navigate(`/estudio/fallos?ids=${encodeURIComponent(failedIdsQuery)}`)}
                >
                  <BookOpen className="h-5 w-5" />
                  Repasar fallos de esta partida ({game.sessionFailedIds.length})
                </ClayButton>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <ClayButton variant="gold" size="lg" fullWidth onClick={restartGame}>
                  <RotateCcw className="h-5 w-5" />
                  Jugar de nuevo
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

      <CrownPickerModal
        open={game.phase === 'crown-pick'}
        ownedCrowns={game.crowns}
        onSelect={(charId) => startQuestionFor(charId, true)}
      />

      <AnswerSheet
        open={game.phase === 'answer'}
        question={currentQuestion}
        outcome={outcome}
        extraNote={sheetNote}
        nextLabel={
          pendingAdvanceRef.current?.won || pendingAdvanceRef.current?.lost
            ? 'Ver resumen'
            : pendingAdvanceRef.current?.needsCrownPick
              ? 'Elegir corona'
              : 'Siguiente'
        }
        onNext={handleNextAfterAnswer}
      />
    </AppShell>
  );
}
