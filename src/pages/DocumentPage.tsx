import { BookMarked, Search, X } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { ClayCard } from '../components/ui/ClayCard';
import { HighlightText } from '../components/ui/HighlightText';
import { CHARACTERS, CHARACTER_MAP } from '../data/characters';
import { DOCUMENT_INTRO, getAllQuestions, getQuestionsByCharacter } from '../data/questionRepository';
import { selectActiveProfile, useAppStore } from '../store/useAppStore';
import type { TextScale } from '../types/profile';
import type { CharacterId } from '../types/quiz';
import { normalizeText } from '../utils/textNormalize';

const SCALES: readonly TextScale[] = ['sm', 'md', 'lg', 'xl'];

export function DocumentPage() {
  const activeProfile = useAppStore(selectActiveProfile);
  const setActiveTextScale = useAppStore((s) => s.setActiveTextScale);

  const [localScale, setLocalScale] = useState<TextScale>(activeProfile?.textScale ?? 'md');
  const [selectedTab, setSelectedTab] = useState<CharacterId | 'all'>('jose');
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  const currentScale = activeProfile?.textScale ?? localScale;
  const scaleIdx = SCALES.indexOf(currentScale);

  const changeScale = (delta: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(SCALES.length - 1, scaleIdx + delta));
    const next = SCALES[nextIdx] ?? 'md';
    setLocalScale(next);
    if (activeProfile) {
      setActiveTextScale(next);
    } else {
      document.documentElement.setAttribute('data-text-scale', next);
    }
  };

  const trimmedQuery = deferredQuery.trim();
  const isSearching = trimmedQuery.length > 0;

  const filteredQuestions = useMemo(() => {
    const base =
      isSearching || selectedTab === 'all'
        ? getAllQuestions()
        : getQuestionsByCharacter(selectedTab);

    if (!isSearching) return base;
    const norm = normalizeText(trimmedQuery);
    return base.filter((q) => {
      const haystack = normalizeText(
        `${q.question} ${q.officialAnswer} ${q.citation ?? ''} ${CHARACTER_MAP[q.characterId].name}`,
      );
      return haystack.includes(norm);
    });
  }, [isSearching, selectedTab, trimmedQuery]);

  const activeCharMeta = selectedTab !== 'all' ? CHARACTER_MAP[selectedTab] : null;

  const textControls = (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => changeScale(-1)}
        disabled={scaleIdx <= 0}
        aria-label="Reducir tamaño de texto"
        className="clay-interactive inline-flex h-11 min-w-[52px] items-center justify-center rounded-[14px] bg-white px-2 text-base font-extrabold text-[#1E293B] border border-[#E7D8C3] disabled:opacity-40 cursor-pointer"
      >
        A-
      </button>
      <button
        type="button"
        onClick={() => changeScale(1)}
        disabled={scaleIdx >= SCALES.length - 1}
        aria-label="Aumentar tamaño de texto"
        className="clay-interactive inline-flex h-11 min-w-[52px] items-center justify-center rounded-[14px] bg-white px-2 text-base font-extrabold text-[#1E293B] border border-[#E7D8C3] disabled:opacity-40 cursor-pointer"
      >
        A+
      </button>
    </div>
  );

  return (
    <AppShell
      title="Modo Documento"
      backTo={activeProfile ? '/' : '/perfiles'}
      showProfile={false}
    >
      <div className="space-y-4 pb-8">
        {/* Intro card */}
        {!isSearching && (
          <ClayCard soft className="p-4 sm:p-5 space-y-2">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#1E3A8A] leading-snug">
              {DOCUMENT_INTRO.title}
            </h2>
            <p className="text-xs font-extrabold text-[#B45309]">
              Enfoque: {DOCUMENT_INTRO.focus}
            </p>
            <p className="scalable-body text-[#334155]">
              {DOCUMENT_INTRO.paragraphs[0]}
            </p>
          </ClayCard>
        )}

        {/* Search + accessible A-/A+ toolbar */}
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
          <div className="relative flex-1 min-w-0">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar pregunta, respuesta o cita (ej. plagas, Zafnat, Oseas)..."
              aria-label="Buscar en el cuestionario"
              className="clay-surface-flat w-full min-h-[56px] rounded-[20px] pl-12 pr-12 text-base font-semibold text-[#1E293B] placeholder:text-[#64748B] focus:border-[#2563EB] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F4E9D8] text-[#334155] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex shrink-0 items-center justify-between sm:justify-start gap-2 rounded-[20px] bg-[#F4E9D8] px-3 py-1.5 border border-[#E7D8C3]">
            <span className="text-xs font-extrabold text-[#475569] sm:sr-only">
              Tamaño de letra
            </span>
            {textControls}
          </div>
        </div>

        {/* Character Tabs */}
        {!isSearching && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {CHARACTERS.map((char) => {
              const active = selectedTab === char.id;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => setSelectedTab(char.id)}
                  style={{
                    backgroundColor: active ? char.colors.primary : '#FFFDF9',
                    color: active ? char.colors.textOnPrimary : '#334155',
                    borderColor: active ? char.colors.dark : '#E7D8C3',
                  }}
                  className="clay-interactive inline-flex shrink-0 min-h-[48px] items-center gap-2 rounded-full border-2 px-3.5 text-sm font-bold cursor-pointer"
                >
              <img
                src={char.imageSrc}
                alt=""
                decoding="async"
                className="h-7 w-7 object-contain"
              />
                  <span>{char.shortName}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSelectedTab('all')}
              className={[
                'clay-interactive inline-flex shrink-0 min-h-[48px] items-center rounded-full border-2 px-4 text-sm font-bold cursor-pointer',
                selectedTab === 'all'
                  ? 'bg-[#1E293B] text-white border-[#0F172A]'
                  : 'bg-[#FFFDF9] text-[#334155] border-[#E7D8C3]',
              ].join(' ')}
            >
              Todos
            </button>
          </div>
        )}

        {/* Active character heading or search result count */}
        {isSearching ? (
          <p className="text-sm font-bold text-[#475569] px-1">
            {filteredQuestions.length}{' '}
            {filteredQuestions.length === 1 ? 'resultado encontrado' : 'resultados encontrados'} para «{trimmedQuery}».
          </p>
        ) : (
          activeCharMeta && (
            <div
              className="flex items-center gap-3 rounded-[22px] p-4 border-2 border-white"
              style={{ backgroundColor: activeCharMeta.colors.soft }}
            >
              <img
                src={activeCharMeta.imageSrc}
                alt={activeCharMeta.name}
                decoding="async"
                className="h-14 w-14 shrink-0 object-contain"
              />
              <div className="min-w-0">
                <h3
                  className="font-display text-xl font-bold leading-tight"
                  style={{ color: activeCharMeta.colors.textOnSoft }}
                >
                  {activeCharMeta.order}. {activeCharMeta.name}
                </h3>
                <p
                  className="text-sm font-semibold opacity-90"
                  style={{ color: activeCharMeta.colors.textOnSoft }}
                >
                  Lectura bíblica: {activeCharMeta.readingRange}
                </p>
              </div>
            </div>
          )
        )}

        {/* Questions list */}
        {filteredQuestions.length === 0 ? (
          <ClayCard soft className="p-8 text-center space-y-2">
            <p className="font-display text-xl font-bold text-[#334155]">
              Sin coincidencias
            </p>
            <p className="text-sm font-semibold text-[#64748B]">
              Prueba buscar con otra palabra o revisa la ortografía.
            </p>
          </ClayCard>
        ) : (
          <div className="space-y-3">
            {filteredQuestions.map((q) => {
              const meta = CHARACTER_MAP[q.characterId];
              const answerLines = q.officialAnswer.split('\n').filter((l) => l.trim().length > 0);
              return (
                <ClayCard key={q.id} className="scroll-list-item p-4 sm:p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-extrabold"
                      style={{ backgroundColor: meta.colors.soft, color: meta.colors.textOnSoft }}
                    >
                      {meta.shortName} · #{q.order}
                    </span>
                    {q.citation && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#475569]">
                        <BookMarked className="h-3.5 w-3.5" />
                        <HighlightText text={q.citation} query={trimmedQuery} />
                      </span>
                    )}
                  </div>

                  <p className="scalable-doc-text font-display font-semibold text-[#1E293B]">
                    {q.order}. <HighlightText text={q.question} query={trimmedQuery} />
                  </p>

                  <div className="rounded-[16px] bg-[#FFF8EE] p-3.5 border border-[#E7D8C3]">
                    {answerLines.length > 1 ? (
                      <ul className="scalable-doc-text space-y-1 font-semibold text-[#1E293B]">
                        {answerLines.map((line, idx) => (
                          <li key={idx}>
                            <HighlightText text={line} query={trimmedQuery} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="scalable-doc-text font-semibold text-[#1E293B]">
                        <HighlightText text={q.officialAnswer} query={trimmedQuery} />
                      </p>
                    )}
                  </div>
                </ClayCard>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
