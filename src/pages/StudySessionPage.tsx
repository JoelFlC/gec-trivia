import {
  BookMarked,
  Check,
  CheckCircle2,
  Eye,
  ListChecks,
  RotateCcw,
  Square,
  Volume2,
  WalletCards,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { sfx } from '../audio/sfx';
import { tts } from '../audio/tts';
import { AnswerSheet, type AnswerOutcome } from '../components/game/AnswerSheet';
import { QuestionCard } from '../components/game/QuestionCard';
import { AppShell } from '../components/layout/AppShell';
import { ClayButton } from '../components/ui/ClayButton';
import { ClayCard } from '../components/ui/ClayCard';
import { ProgressBar } from '../components/ui/ProgressBar';
import { CHARACTER_MAP } from '../data/characters';
import { getQuestionsByCharacter, getQuestionsByIds } from '../data/questionRepository';
import { getFailedQuestionIds } from '../engine/progression';
import { buildShuffledOptions } from '../engine/shuffle';
import { selectActiveProfile, useAppStore } from '../store/useAppStore';
import type { CharacterId, Question, ShuffledOption } from '../types/quiz';

type StudyMode = 'mc' | 'flashcard';

function isValidCharacterId(id: string | undefined): id is CharacterId {
  return (
    id === 'jose' ||
    id === 'moises' ||
    id === 'josue' ||
    id === 'elias' ||
    id === 'eliseo' ||
    id === 'jeremias'
  );
}

export function StudySessionPage() {
  const { target } = useParams<{ target: string }>();
  const [searchParams] = useSearchParams();
  const activeProfile = useAppStore(selectActiveProfile);
  const recordAnswer = useAppStore((s) => s.recordAnswer);
  const setStudyCursor = useAppStore((s) => s.setStudyCursor);

  const isFailuresMode = target === 'fallos';
  const idsParam = searchParams.get('ids');

  // Congelamos la cola al montar la sesión para que marcar "La sabía" no salte índices
  const sessionQuestions = useMemo<Question[]>(() => {
    if (!activeProfile) return [];
    if (isFailuresMode) {
      if (idsParam) {
        const parsedIds = idsParam
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        return getQuestionsByIds(parsedIds);
      }
      return getQuestionsByIds(getFailedQuestionIds(activeProfile));
    }
    if (isValidCharacterId(target)) {
      return getQuestionsByCharacter(target);
    }
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, idsParam, activeProfile?.id]);

  const initialIndex = useMemo(() => {
    if (!activeProfile || isFailuresMode || !isValidCharacterId(target)) return 0;
    const savedOrder = activeProfile.studyCursor[target];
    if (!savedOrder) return 0;
    const idx = sessionQuestions.findIndex((q) => q.order >= savedOrder);
    return idx >= 0 ? idx : 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, sessionQuestions.length]);

  const [index, setIndex] = useState(initialIndex);
  const [mode, setMode] = useState<StudyMode>('mc');
  const [revealed, setRevealed] = useState(false);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [sheetOutcome, setSheetOutcome] = useState<AnswerOutcome>('correct');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionWrong, setSessionWrong] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);

  const swipeStartX = useRef<number | null>(null);

  useEffect(() => {
    return () => tts.stop();
  }, []);

  const currentQuestion = sessionQuestions[index] ?? null;

  const shuffledOptions = useMemo(
    () => (currentQuestion ? buildShuffledOptions(currentQuestion) : []),
    [currentQuestion],
  );

  // Stop TTS whenever question or mode changes
  useEffect(() => {
    tts.stop();
    setIsSpeaking(false);
    setTtsError(null);
  }, [index, mode]);

  if (!activeProfile) {
    return <Navigate to="/perfiles" replace />;
  }

  if (!isFailuresMode && !isValidCharacterId(target)) {
    return <Navigate to="/estudio" replace />;
  }

  const pageTitle = isFailuresMode
    ? idsParam
      ? 'Fallos de partida'
      : 'Mis fallos'
    : CHARACTER_MAP[target].shortName;

  const handleToggleSpeak = (includeOptions: boolean) => {
    if (!currentQuestion) return;
    if (isSpeaking) {
      tts.stop();
      setIsSpeaking(false);
      return;
    }
    setTtsError(null);
    const chunks = tts.buildQuestionSpeechChunks(
      currentQuestion.question,
      includeOptions ? shuffledOptions : undefined,
    );
    tts.speakChunks(chunks, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setIsSpeaking(false);
        setTtsError(msg ?? 'No se pudo iniciar la lectura.');
      },
    });
  };

  const advance = () => {
    tts.stop();
    setSheetOpen(false);
    setSelectedOptId(null);
    setRevealed(false);

    if (index + 1 >= sessionQuestions.length) {
      setCompleted(true);
      if (!isFailuresMode && isValidCharacterId(target)) {
        setStudyCursor(target, 1);
      }
      return;
    }
    const nextIdx = index + 1;
    setIndex(nextIdx);
    const nextQ = sessionQuestions[nextIdx];
    if (nextQ && !isFailuresMode && isValidCharacterId(target)) {
      setStudyCursor(target, nextQ.order);
    }
  };

  const handleMcAnswer = (option: ShuffledOption) => {
    if (!currentQuestion || sheetOpen) return;
    tts.stop();
    setSelectedOptId(option.id);
    recordAnswer(currentQuestion.id, option.isCorrect);
    if (option.isCorrect) {
      sfx.playCorrect();
      setSessionCorrect((c) => c + 1);
      setSheetOutcome('correct');
    } else {
      sfx.playWrong();
      setSessionWrong((w) => w + 1);
      setSheetOutcome('wrong');
    }
    setSheetOpen(true);
  };

  const handleFlashcardEval = (knewIt: boolean) => {
    if (!currentQuestion) return;
    tts.stop();
    recordAnswer(currentQuestion.id, knewIt);
    if (knewIt) {
      sfx.playCorrect();
      setSessionCorrect((c) => c + 1);
    } else {
      sfx.playWrong();
      setSessionWrong((w) => w + 1);
    }
    advance();
  };

  // Empty state (e.g. 0 fallos)
  if (sessionQuestions.length === 0) {
    return (
      <AppShell title={pageTitle} backTo="/estudio">
        <ClayCard className="p-8 text-center space-y-4">
          <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#D1FAE5] text-[#059669]">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h2 className="font-display text-2xl font-bold text-[#1E293B]">
            ¡No tienes fallos pendientes!
          </h2>
          <p className="text-sm sm:text-base font-semibold text-[#475569]">
            Todas las preguntas que has intentado están dominadas. Sigue practicando con cualquier personaje.
          </p>
          <Link to="/estudio" className="block">
            <ClayButton variant="primary" fullWidth>
              Elegir un personaje
            </ClayButton>
          </Link>
        </ClayCard>
      </AppShell>
    );
  }

  // Completed summary
  if (completed) {
    return (
      <AppShell title={pageTitle} backTo="/estudio">
        <ClayCard className="p-6 sm:p-8 text-center space-y-4">
          <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#DBEAFE] text-[#2563EB]">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h2 className="font-display text-3xl font-bold text-[#1E293B]">
            ¡Sesión completada!
          </h2>
          <p className="text-base font-semibold text-[#475569]">
            Repasaste {sessionQuestions.length} preguntas: <strong>{sessionCorrect} acertadas</strong> y{' '}
            <strong>{sessionWrong} por reforzar</strong>.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <ClayButton
              variant="secondary"
              fullWidth
              onClick={() => {
                setIndex(0);
                setSessionCorrect(0);
                setSessionWrong(0);
                setCompleted(false);
                setRevealed(false);
                setSelectedOptId(null);
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Repasar desde la #1
            </ClayButton>
            <Link to="/estudio" className="block">
              <ClayButton variant="primary" fullWidth>
                Volver a Estudio
              </ClayButton>
            </Link>
          </div>
        </ClayCard>
      </AppShell>
    );
  }

  const charMeta = currentQuestion ? CHARACTER_MAP[currentQuestion.characterId] : null;
  const answerLines = currentQuestion
    ? currentQuestion.officialAnswer.split('\n').filter((l) => l.trim().length > 0)
    : [];

  return (
    <AppShell title={pageTitle} backTo="/estudio" maxWidthClass="max-w-2xl">
      <div className="space-y-4 pb-8">
        {/* Progress + Mode switcher */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#475569]">
            <span className="tabular-nums">
              Pregunta {index + 1} de {sessionQuestions.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setIndex(0);
                setRevealed(false);
                setSelectedOptId(null);
              }}
              className="text-[#2563EB] underline underline-offset-2 cursor-pointer"
            >
              Reiniciar #1
            </button>
          </div>
          <ProgressBar
            value={index + 1}
            max={sessionQuestions.length}
            color={charMeta?.colors.primary ?? '#2563EB'}
            heightClass="h-3"
          />

          <div className="grid grid-cols-2 gap-2 rounded-[20px] bg-[#F4E9D8] p-1.5">
            <button
              type="button"
              onClick={() => {
                setMode('mc');
                setRevealed(false);
              }}
              className={[
                'clay-interactive inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[16px] text-sm font-bold cursor-pointer',
                mode === 'mc' ? 'bg-white text-[#1E3A8A] shadow-sm' : 'text-[#475569]',
              ].join(' ')}
            >
              <ListChecks className="h-4 w-4" />
              Opción múltiple
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('flashcard');
                setSheetOpen(false);
                setSelectedOptId(null);
              }}
              className={[
                'clay-interactive inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[16px] text-sm font-bold cursor-pointer',
                mode === 'flashcard' ? 'bg-white text-[#1E3A8A] shadow-sm' : 'text-[#475569]',
              ].join(' ')}
            >
              <WalletCards className="h-4 w-4" />
              Flashcards
            </button>
          </div>
        </div>

        {/* Active Study Mode */}
        {currentQuestion && mode === 'mc' && (
          <QuestionCard
            question={currentQuestion}
            options={shuffledOptions}
            disabled={sheetOpen}
            selectedOptionId={selectedOptId}
            onAnswer={handleMcAnswer}
            isSpeaking={isSpeaking}
            ttsError={ttsError}
            onToggleSpeak={() => handleToggleSpeak(true)}
          />
        )}

        {currentQuestion && mode === 'flashcard' && charMeta && (
          <div className="space-y-4">
            <div
              className="touch-pan-y"
              onPointerDown={(e) => {
                swipeStartX.current = e.clientX;
              }}
              onPointerUp={(e) => {
                const startX = swipeStartX.current;
                swipeStartX.current = null;
                if (startX === null || !revealed) return;
                const dx = e.clientX - startX;
                if (dx > 75) handleFlashcardEval(true);
                else if (dx < -75) handleFlashcardEval(false);
              }}
            >
              <ClayCard className="p-5 sm:p-7 space-y-5 min-h-[260px] flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <img src={charMeta.imageSrc} alt="" decoding="async" className="h-10 w-10 object-contain" />
                    <span
                      className="font-display text-base font-bold"
                      style={{ color: charMeta.colors.textOnSoft }}
                    >
                      {charMeta.shortName} · #{currentQuestion.order}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSpeak(false)}
                    aria-label={isSpeaking ? 'Detener lectura' : 'Escuchar pregunta'}
                    className="clay-interactive inline-flex h-11 items-center gap-2 rounded-full bg-[#FFF8EE] px-3.5 text-sm font-bold text-[#1E293B] border-2 border-[#E7D8C3] cursor-pointer"
                  >
                    {isSpeaking ? (
                      <Square className="h-4 w-4 fill-current text-[#2563EB]" />
                    ) : (
                      <Volume2 className="h-4 w-4 text-[#2563EB]" />
                    )}
                    {isSpeaking ? 'Detener' : 'Escuchar'}
                  </button>
                </div>

                <h2 className="scalable-question font-display font-semibold text-[#1E293B] text-balance">
                  {currentQuestion.question}
                </h2>

                {ttsError && (
                  <p className="rounded-xl bg-[#FEF3C7] px-3 py-2 text-xs font-semibold text-[#78350F]">
                    {ttsError}
                  </p>
                )}

                {revealed ? (
                  <div className="animate-modal-in rounded-[20px] bg-[#FFF8EE] p-4 border-2 border-[#F59E0B]/45 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#B45309]">
                        Respuesta oficial
                      </span>
                      {currentQuestion.citation && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#475569]">
                          <BookMarked className="h-3.5 w-3.5" />
                          {currentQuestion.citation}
                        </span>
                      )}
                    </div>
                    {answerLines.length > 1 ? (
                      <ul className="scalable-body space-y-1 font-semibold text-[#1E293B]">
                        {answerLines.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="scalable-body font-bold text-[#1E293B]">
                        {currentQuestion.officialAnswer}
                      </p>
                    )}
                  </div>
                ) : (
                  <ClayButton
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={() => setRevealed(true)}
                  >
                    <Eye className="h-5 w-5" />
                    Ver respuesta
                  </ClayButton>
                )}
              </ClayCard>
            </div>

            {revealed && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <ClayButton
                  variant="danger"
                  size="lg"
                  fullWidth
                  onClick={() => handleFlashcardEval(false)}
                >
                  <RotateCcw className="h-5 w-5" />
                  Volver a repasar
                </ClayButton>
                <ClayButton
                  variant="success"
                  size="lg"
                  fullWidth
                  onClick={() => handleFlashcardEval(true)}
                >
                  <Check className="h-5 w-5" />
                  La sabía
                </ClayButton>
              </div>
            )}
          </div>
        )}
      </div>

      <AnswerSheet
        open={sheetOpen}
        question={currentQuestion}
        outcome={sheetOutcome}
        nextLabel={index + 1 >= sessionQuestions.length ? 'Ver resumen' : 'Siguiente'}
        onNext={advance}
      />
    </AppShell>
  );
}
