import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { sfx } from '../audio/sfx';
import { tts } from '../audio/tts';
import { AnswerSheet, type AnswerOutcome } from '../components/game/AnswerSheet';
import { CelebrationBurst } from '../components/game/CelebrationBurst';
import { CrownPickerModal } from '../components/game/CrownPickerModal';
import { QuestionCard } from '../components/game/QuestionCard';
import { StreakBar } from '../components/game/StreakBar';
import { TurnHandoffScreen } from '../components/game/TurnHandoffScreen';
import { VersusPodium } from '../components/game/VersusPodium';
import { VersusScoreboard } from '../components/game/VersusScoreboard';
import { Wheel3D } from '../components/game/Wheel3D';
import { AppShell } from '../components/layout/AppShell';
import { ClayCard } from '../components/ui/ClayCard';
import { CHARACTER_MAP } from '../data/characters';
import { getQuestionById } from '../data/questionRepository';
import { getMissingCrowns } from '../engine/gameRules';
import { pickPrioritizedQuestion } from '../engine/progression';
import { buildShuffledOptions } from '../engine/shuffle';
import { useVersusStore } from '../store/useVersusStore';
import type { WheelSlot } from '../types/game';
import type { CharacterId, ShuffledOption } from '../types/quiz';

/**
 * Pantalla del Modo Versus Local ("Pasa el Celular").
 * AISLAMIENTO TOTAL:
 * - Solo interactúa con `useVersusStore` (en memoria).
 * - Jamás lee ni escribe perfiles personales ni `localStorage`.
 */
export function VersusGamePage() {
  const navigate = useNavigate();
  const session = useVersusStore((s) => s.session);
  const beginSpin = useVersusStore((s) => s.beginSpin);
  const startCrownPick = useVersusStore((s) => s.startCrownPick);
  const startQuestion = useVersusStore((s) => s.startQuestion);
  const setAnswerPhase = useVersusStore((s) => s.setAnswerPhase);
  const advanceAfterCorrect = useVersusStore((s) => s.advanceAfterCorrect);
  const advanceAfterWrong = useVersusStore((s) => s.advanceAfterWrong);
  const rematch = useVersusStore((s) => s.rematch);
  const endMatch = useVersusStore((s) => s.endMatch);

  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<AnswerOutcome>('correct');
  const [sheetNote, setSheetNote] = useState<string | undefined>(undefined);
  const [lastWasCorrect, setLastWasCorrect] = useState(false);
  const [lastAwardedCrown, setLastAwardedCrown] = useState<CharacterId | null>(null);
  const [celebrationKey, setCelebrationKey] = useState<number | null>(null);
  const [celebrationIntensity, setCelebrationIntensity] = useState<'crown' | 'victory'>('crown');

  const timeLimitSec = session?.timeLimit === 'none' ? null : (session?.timeLimit ?? null);
  const [timeRemainingSec, setTimeRemainingSec] = useState<number | null>(timeLimitSec);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const lastTickRef = useRef(0);

  const currentQuestion = session?.currentQuestionId
    ? getQuestionById(session.currentQuestionId) ?? null
    : null;
  const options = useMemo(
    () => (currentQuestion ? buildShuffledOptions(currentQuestion) : []),
    [currentQuestion],
  );

  useEffect(() => {
    return () => tts.stop();
  }, []);

  const handleFinishAnswer = useCallback(
    (ansOutcome: AnswerOutcome, option?: ShuffledOption) => {
      if (!session || session.phase !== 'question' || !currentQuestion) return;
      tts.stop();
      setIsSpeaking(false);

      const isCorrect = ansOutcome === 'correct';
      if (option) setSelectedOptId(option.id);
      setLastWasCorrect(isCorrect);
      setOutcome(ansOutcome);

      const activePlayer = session.players[session.currentPlayerIndex];
      if (!activePlayer) return;

      if (isCorrect) {
        if (
          session.isCrownChallenge &&
          session.targetCharacter &&
          !activePlayer.crowns.includes(session.targetCharacter)
        ) {
          sfx.playCrown();
          setLastAwardedCrown(session.targetCharacter);
          const willWin = activePlayer.crowns.length + 1 >= session.targetCrowns;
          setCelebrationIntensity(willWin ? 'victory' : 'crown');
          setCelebrationKey(Date.now());
          setSheetNote(
            `¡${activePlayer.name} conquista la corona de ${CHARACTER_MAP[session.targetCharacter].shortName}!`,
          );
        } else {
          sfx.playCorrect();
          setLastAwardedCrown(null);
          const nextStreak = activePlayer.streak + 1;
          setSheetNote(
            nextStreak >= 3
              ? `¡${activePlayer.name} completa 3/3! Reto de Corona.`
              : `${activePlayer.name} conserva el turno (${nextStreak}/3).`,
          );
        }
      } else {
        sfx.playWrong();
        setLastAwardedCrown(null);
        const nextPlayer = session.players[(session.currentPlayerIndex + 1) % session.players.length];
        setSheetNote(`Pasa el turno a ${nextPlayer?.name ?? 'el siguiente jugador'}.`);
      }

      setAnswerPhase();
    },
    [session, currentQuestion, setAnswerPhase],
  );

  // Question timer (paused while TTS speaking or AnswerSheet open)
  useEffect(() => {
    if (!session || session.phase !== 'question' || timeLimitSec === null || isSpeaking) return;
    lastTickRef.current = performance.now();
    const id = window.setInterval(() => {
      if (document.hidden) {
        lastTickRef.current = performance.now();
        return;
      }
      const now = performance.now();
      const dt = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;
      setTimeRemainingSec((prev) => {
        if (prev === null) return null;
        const next = Math.max(0, prev - dt);
        if (next === 0) {
          window.clearInterval(id);
          window.setTimeout(() => handleFinishAnswer('timeout'), 0);
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [session, timeLimitSec, isSpeaking, handleFinishAnswer]);

  if (!session) {
    return <Navigate to="/versus" replace />;
  }

  const activePlayer = session.players[session.currentPlayerIndex]!;

  const launchQuestion = (characterId: CharacterId, isCrownChallenge: boolean) => {
    const q = pickPrioritizedQuestion(characterId, session.usedQuestionIds, null);
    if (!q) return;
    tts.stop();
    setIsSpeaking(false);
    setTtsError(null);
    setSelectedOptId(null);
    setTimeRemainingSec(timeLimitSec);
    startQuestion(characterId, q.id, isCrownChallenge);
  };

  const handleWheelResult = (slot: WheelSlot) => {
    if (slot === 'crown') {
      const missing = getMissingCrowns(activePlayer.crowns);
      if (missing.length > 0) {
        startCrownPick();
      } else {
        launchQuestion('jose', false);
      }
      return;
    }
    launchQuestion(slot, false);
  };

  const handleToggleSpeak = () => {
    if (!currentQuestion) return;
    if (isSpeaking) {
      tts.stop();
      setIsSpeaking(false);
      return;
    }
    setTtsError(null);
    tts.speakChunks(tts.buildQuestionSpeechChunks(currentQuestion.question, options), {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setIsSpeaking(false);
        setTtsError(msg ?? 'No se pudo iniciar la lectura.');
      },
    });
  };

  const handleNext = () => {
    setSelectedOptId(null);
    if (lastWasCorrect) {
      const res = advanceAfterCorrect(lastAwardedCrown);
      if (res.won) {
        sfx.playVictory();
        setCelebrationIntensity('victory');
        setCelebrationKey(Date.now() + 1);
      }
    } else {
      advanceAfterWrong();
    }
    setLastAwardedCrown(null);
  };

  return (
    <AppShell title="Versus Local" backTo="/versus" showProfile={false} maxWidthClass="max-w-2xl">
      <CelebrationBurst triggerKey={celebrationKey} intensity={celebrationIntensity} />

      <div className="space-y-4 pb-8">
        {session.phase !== 'handoff' && session.phase !== 'finished' && (
          <div className="space-y-2.5">
            <VersusScoreboard
              players={session.players}
              activePlayerId={activePlayer.id}
              targetCrowns={session.targetCrowns}
            />
            <div className="flex items-center justify-between gap-2 px-1">
              <span
                className="font-display text-base font-bold"
                style={{ color: activePlayer.colorHex }}
              >
                Turno: {activePlayer.name}
              </span>
              <StreakBar streak={activePlayer.streak} target={3} />
            </div>
          </div>
        )}

        {session.phase === 'handoff' && (
          <TurnHandoffScreen
            player={activePlayer}
            allPlayers={session.players}
            targetCrowns={session.targetCrowns}
            onReady={() => {
              setSelectedOptId(null);
              beginSpin();
            }}
          />
        )}

        {session.phase === 'spinning' && (
          <ClayCard className="p-5 sm:p-7 flex flex-col items-center gap-4 text-center">
            <h2 className="font-display text-2xl font-bold text-[#1E293B]">
              ¡Gira, {activePlayer.name}!
            </h2>
            <Wheel3D onResult={handleWheelResult} />
          </ClayCard>
        )}

        {(session.phase === 'question' || session.phase === 'answer') && currentQuestion && (
          <QuestionCard
            question={currentQuestion}
            options={options}
            isCrownChallenge={session.isCrownChallenge}
            disabled={session.phase === 'answer'}
            selectedOptionId={selectedOptId}
            onAnswer={(opt) => handleFinishAnswer(opt.isCorrect ? 'correct' : 'wrong', opt)}
            timeRemainingSec={timeRemainingSec}
            timeLimitSec={timeLimitSec}
            timerPaused={isSpeaking || session.phase === 'answer'}
            isSpeaking={isSpeaking}
            ttsError={ttsError}
            onToggleSpeak={handleToggleSpeak}
          />
        )}

        {session.phase === 'finished' && (
          <VersusPodium
            players={session.players}
            targetCrowns={session.targetCrowns}
            onRematch={rematch}
            onChangePlayers={() => {
              endMatch();
              navigate('/versus');
            }}
          />
        )}
      </div>

      <CrownPickerModal
        open={session.phase === 'crown-pick'}
        ownedCrowns={activePlayer.crowns}
        title={`¡${activePlayer.name}, elige una corona!`}
        onSelect={(charId) => launchQuestion(charId, true)}
      />

      <AnswerSheet
        open={session.phase === 'answer'}
        question={currentQuestion}
        outcome={outcome}
        extraNote={sheetNote}
        nextLabel={lastWasCorrect ? 'Continuar turno' : 'Siguiente jugador'}
        onNext={handleNext}
      />
    </AppShell>
  );
}
