import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, ChevronLeft, ChevronRight, CheckCircle2, Eye, Brain } from 'lucide-react';
import type { GradeRating, JlptLevel, KanaEntry, KanjiEntry, UserProgress } from '../types/chirami';
import type { LoadedDatasets } from '../data/stores';
import { BrushCanvas, COMPONENT_COLORS, getStrokeColor } from '../engines/BrushCanvas';
import { soundEngine } from '../core/soundEngine';

interface StudioViewProps {
  data: LoadedDatasets;
  progress: UserProgress;
  activeKanji: KanjiEntry;
  onSelectKanji: (k: KanjiEntry) => void;
  onGradeCard: (char: string, rating: GradeRating) => void;
  onStrokeDrawn: () => void;
}

type StudioMode = 'kanji' | 'hiragana' | 'katakana';
const LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

export function StudioView({
  data,
  progress,
  activeKanji,
  onSelectKanji,
  onGradeCard,
  onStrokeDrawn,
}: StudioViewProps) {
  const [mode, setMode] = useState<StudioMode>('kanji');
  const [level, setLevel] = useState<JlptLevel>(activeKanji.level);
  const [kanaIdx, setKanaIdx] = useState(0);
  const [recallMode, setRecallMode] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const [activeStroke1Based, setActiveStroke1Based] = useState<number | null>(1);

  useEffect(() => {
    setLevel(activeKanji.level);
  }, [activeKanji.level]);

  const levelKanji = data.kanjiByLevel[level];

  const hiragana = useMemo(
    () => data.kana.filter((k) => k.set === 'hiragana'),
    [data.kana],
  );
  const katakana = useMemo(
    () => data.kana.filter((k) => k.set === 'katakana'),
    [data.kana],
  );

  const activeKana: KanaEntry | undefined =
    mode === 'hiragana'
      ? hiragana[kanaIdx % hiragana.length]
      : mode === 'katakana'
        ? katakana[kanaIdx % katakana.length]
        : undefined;

  const currentIndex = useMemo(() => {
    const idx = levelKanji.findIndex((k) => k.c === activeKanji.c);
    return idx === -1 ? 0 : idx;
  }, [levelKanji, activeKanji.c]);

  useEffect(() => {
    setRevealed(false);
    setJustCompleted(false);
    setActiveStroke1Based(1);
  }, [activeKanji.c, mode, kanaIdx]);

  const stepKanji = (delta: number) => {
    const next = (currentIndex + delta + levelKanji.length) % levelKanji.length;
    onSelectKanji(levelKanji[next]);
    void soundEngine.playPaper();
  };

  const stepKana = (delta: number) => {
    setKanaIdx((i) => (i + delta + 46) % 46);
    void soundEngine.playPaper();
  };

  const cardState = progress.cards[activeKanji.c];
  const kanaCardState = activeKana ? progress.cards[`kana:${activeKana.c}`] : undefined;
  const isPromptHidden = recallMode && !revealed;
  const storySteps = activeKanji.story?.steps ?? [];
  const isStudyColorMode = !recallMode && storySteps.length >= 2;

  const activeStepIndex = useMemo(() => {
    if (!activeStroke1Based || storySteps.length === 0) return -1;
    return storySteps.findIndex((s) => s.strokes.includes(activeStroke1Based));
  }, [activeStroke1Based, storySteps]);

  const speakCurrentStory = () => {
    const line = activeKanji.story?.line?.en;
    if (line) {
      soundEngine.speakStory(line);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode & Recall Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-[var(--hairline)] bg-[var(--surface)] p-1">
            {(['kanji', 'hiragana', 'katakana'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setKanaIdx(0);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition cursor-pointer ${
                  mode === m
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setRecallMode((v) => !v);
              setRevealed(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              recallMode
                ? 'border-[var(--vermilion)] bg-[var(--vermilion)]/12 text-[var(--vermilion)]'
                : 'border-[var(--matcha)] bg-[var(--matcha)]/12 text-[var(--matcha)]'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            {recallMode ? 'Recall Quiz: ON' : 'Study Mode (Color Story)'}
          </button>
        </div>

        {mode === 'kanji' ? (
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full border border-[var(--hairline)] bg-[var(--surface)] p-1">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setLevel(lvl);
                    const list = data.kanjiByLevel[lvl];
                    const nextUndone =
                      list.find((k) => (progress.cards[k.c]?.reps ?? 0) < 1) ??
                      list[0];
                    if (nextUndone) onSelectKanji(nextUndone);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                    level === lvl
                      ? 'bg-[var(--matcha)] text-white'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => stepKanji(-1)}
              className="p-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] hover:bg-[var(--elevated)] cursor-pointer"
              aria-label="Previous kanji"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium text-[var(--muted)] px-1">
              #{currentIndex + 1} / {levelKanji.length}
            </span>
            <button
              type="button"
              disabled={!justCompleted}
              onClick={() => justCompleted && stepKanji(1)}
              className={`p-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] transition ${
                justCompleted
                  ? 'hover:bg-[var(--elevated)] cursor-pointer'
                  : 'opacity-40 cursor-not-allowed'
              }`}
              aria-label="Next kanji"
              title={
                justCompleted
                  ? 'Next kanji'
                  : 'Complete all strokes in order first'
              }
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepKana(-1)}
              className="p-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] hover:bg-[var(--elevated)] cursor-pointer"
              aria-label="Previous kana"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium text-[var(--muted)] px-2">
              {kanaIdx + 1} / 46
            </span>
            <button
              type="button"
              disabled={!justCompleted}
              onClick={() => justCompleted && stepKana(1)}
              className={`p-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] transition ${
                justCompleted
                  ? 'hover:bg-[var(--elevated)] cursor-pointer'
                  : 'opacity-40 cursor-not-allowed'
              }`}
              aria-label="Next kana"
              title={
                justCompleted
                  ? 'Next kana'
                  : 'Complete all strokes in order first'
              }
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Main Split Studio */}
      {mode === 'kanji' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Character Info & Synchronized Story */}
          <motion.div
            key={activeKanji.c}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-6 rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] p-6 space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl border border-[var(--hairline)] bg-[var(--bg)]/60 flex items-center justify-center p-2">
                  {isPromptHidden ? (
                    <span className="font-mincho text-5xl leading-none">?</span>
                  ) : isStudyColorMode ? (
                    <svg viewBox="0 0 109 109" className="w-full h-full">
                      {activeKanji.paths.map((d, idx) => (
                        <path
                          key={idx}
                          d={d}
                          fill="none"
                          stroke={getStrokeColor(idx, storySteps)}
                          strokeWidth={
                            activeStroke1Based === idx + 1 ? 8 : 6
                          }
                          strokeOpacity={
                            activeStroke1Based === null || activeStroke1Based === idx + 1
                              ? 1
                              : 0.55
                          }
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ))}
                    </svg>
                  ) : (
                    <span className="font-mincho text-5xl sm:text-6xl leading-none select-all">
                      {activeKanji.c}
                    </span>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-[var(--vermilion)]/15 text-[var(--vermilion)]">
                      {activeKanji.level}
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      {activeKanji.strokeCount} strokes
                    </span>
                    {cardState && cardState.reps > 0 && (
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--matcha)] font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {cardState.intervalDays}d
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1.5 font-display text-xl font-bold capitalize">
                    {activeKanji.meanings.en?.slice(0, 3).join(', ')}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  soundEngine.speakJapanese(
                    activeKanji.word?.kana || activeKanji.kun[0] || activeKanji.on[0] || activeKanji.c,
                  )
                }
                className="p-2.5 rounded-full border border-[var(--hairline)] bg-[var(--elevated)] hover:opacity-85 cursor-pointer"
                aria-label="Pronounce kanji"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {isPromptHidden ? (
              <div className="rounded-2xl border border-dashed border-[var(--hairline)] bg-[var(--bg)]/50 p-6 text-center space-y-3">
                <p className="text-sm text-[var(--muted)]">
                  Recall the kanji &amp; readings from memory, draw it on the canvas, then reveal to check.
                </p>
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--ink)] text-[var(--bg)] text-xs font-semibold cursor-pointer hover:opacity-90"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Reveal Answer
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-2xl bg-[var(--bg)]/70 p-3 border border-[var(--hairline)]">
                    <div className="text-xs text-[var(--muted)] mb-1">On&apos;yomi</div>
                    <div className="font-medium">
                      {activeKanji.on.length ? activeKanji.on.join(' · ') : '—'}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[var(--bg)]/70 p-3 border border-[var(--hairline)]">
                    <div className="text-xs text-[var(--muted)] mb-1">Kun&apos;yomi</div>
                    <div className="font-medium">
                      {activeKanji.kun.length ? activeKanji.kun.join(' · ') : '—'}
                    </div>
                  </div>
                </div>

                {/* Color-coded Story & Component Breakdown */}
                {(activeKanji.story?.line?.en || storySteps.length > 0) && (
                  <div className="rounded-2xl bg-[var(--indigo)]/8 border border-[var(--indigo)]/20 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--indigo)]">
                        Origin / Story
                      </div>
                      {activeKanji.story?.line?.en && (
                        <button
                          type="button"
                          onClick={speakCurrentStory}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--indigo)] hover:underline cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          Tell Story
                        </button>
                      )}
                    </div>

                    {storySteps.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {storySteps.map((step, sIdx) => {
                          const color = COMPONENT_COLORS[sIdx % COMPONENT_COLORS.length];
                          const isActive = sIdx === activeStepIndex;
                          return (
                            <div
                              key={sIdx}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium border transition-all"
                              style={{
                                borderColor: color,
                                backgroundColor: isActive ? `${color}22` : 'transparent',
                                boxShadow: isActive ? `0 0 0 1px ${color}` : 'none',
                              }}
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: color }}
                              />
                              <span className="font-mincho text-sm font-bold">
                                {step.part}
                              </span>
                              <span className="text-[var(--muted)]">{step.en}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {activeKanji.story?.line?.en && (
                      <p className="text-sm leading-relaxed">{activeKanji.story.line.en}</p>
                    )}
                  </div>
                )}

                {activeKanji.parts.length > 0 && (
                  <div>
                    <div className="text-xs text-[var(--muted)] mb-1.5">Components</div>
                    <div className="flex flex-wrap gap-2">
                      {activeKanji.parts.map((part) => (
                        <button
                          key={part}
                          type="button"
                          onClick={() => {
                            const found = data.kanjiByChar.get(part);
                            if (found) onSelectKanji(found);
                          }}
                          className="font-mincho text-base px-3 py-1 rounded-xl border border-[var(--hairline)] bg-[var(--bg)]/70 hover:bg-[var(--elevated)] cursor-pointer"
                        >
                          {part}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeKanji.word && (
                  <div className="flex items-center justify-between rounded-2xl border border-[var(--hairline)] bg-[var(--bg)]/60 p-3.5">
                    <div>
                      <div className="text-xs text-[var(--muted)]">Example Word</div>
                      <div className="font-mincho text-lg font-bold">
                        {activeKanji.word.w}{' '}
                        <span className="font-sans text-sm font-normal text-[var(--muted)]">
                          ({activeKanji.word.kana}) — {activeKanji.word.en?.join(', ')}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => soundEngine.speakJapanese(activeKanji.word!.w)}
                      className="p-2 rounded-full hover:bg-[var(--elevated)] cursor-pointer"
                      aria-label="Pronounce example word"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </motion.div>

          {/* Right: Sumi Brush Canvas & SRS Grading */}
          <div className="lg:col-span-6 rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] p-4 sm:p-6 flex flex-col items-center gap-5">
            <BrushCanvas
              paths={activeKanji.paths}
              starts={activeKanji.starts}
              size={320}
              initialShowGuide={!recallMode}
              colorCoded={isStudyColorMode}
              storySteps={storySteps}
              onActiveStrokeChange={setActiveStroke1Based}
              onPlayWithStory={isStudyColorMode ? speakCurrentStory : undefined}
              onStrokeSuccess={onStrokeDrawn}
              onComplete={() => {
                setJustCompleted(true);
                setRevealed(true);
              }}
            />

            <div className="text-xs font-semibold">
              {justCompleted ? (
                <span className="text-[var(--matcha)]">
                  Strokes complete! Rate your recall below:
                </span>
              ) : (
                <span className="text-[var(--muted)]">
                  Complete all {activeKanji.paths.length} strokes in order to continue
                </span>
              )}
            </div>

            <div className="w-full grid grid-cols-4 gap-2">
              {(
                [
                  { id: 'again', label: 'Again', sub: '10m', cls: 'border-[var(--vermilion)]/40 text-[var(--vermilion)]' },
                  { id: 'hard', label: 'Hard', sub: '1d', cls: 'border-[var(--hairline)]' },
                  { id: 'good', label: 'Good', sub: '1–6d', cls: 'border-[var(--matcha)]/50 text-[var(--matcha)]' },
                  { id: 'easy', label: 'Easy', sub: '3–8d', cls: 'border-[var(--indigo)]/50 text-[var(--indigo)]' },
                ] as const
              ).map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  disabled={!justCompleted}
                  onClick={() => {
                    if (!justCompleted) return;
                    onGradeCard(activeKanji.c, btn.id);
                    stepKanji(1);
                  }}
                  className={`rounded-2xl border bg-[var(--bg)]/60 py-2.5 px-2 text-center transition ${btn.cls} ${
                    justCompleted
                      ? 'hover:bg-[var(--elevated)] cursor-pointer'
                      : 'opacity-45 cursor-not-allowed'
                  }`}
                >
                  <div className="text-xs font-bold">{btn.label}</div>
                  <div className="text-[11px] opacity-75">{btn.sub}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        activeKana && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mincho text-7xl leading-none">
                      {isPromptHidden ? '?' : activeKana.c}
                    </span>
                    {kanaCardState && kanaCardState.reps > 0 && (
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--matcha)] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {kanaCardState.intervalDays}d
                      </span>
                    )}
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold uppercase tracking-wide">
                    {activeKana.romaji}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isPromptHidden && (
                    <button
                      type="button"
                      onClick={() => setRevealed(true)}
                      className="px-3 py-1.5 rounded-full bg-[var(--ink)] text-[var(--bg)] text-xs font-semibold cursor-pointer"
                    >
                      Reveal
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => soundEngine.speakJapanese(activeKana.c)}
                    className="p-3 rounded-full border border-[var(--hairline)] bg-[var(--elevated)] cursor-pointer"
                    aria-label="Pronounce kana"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              {!isPromptHidden && activeKana.story?.en && (
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {activeKana.story.en}
                </p>
              )}
              <div className="grid grid-cols-6 gap-1.5 pt-2">
                {(mode === 'hiragana' ? hiragana : katakana).slice(0, 46).map((k, idx) => {
                  const learned = (progress.cards[`kana:${k.c}`]?.reps ?? 0) >= 1;
                  return (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => setKanaIdx(idx)}
                      className={`py-1.5 rounded-xl font-klee text-base border transition cursor-pointer ${
                        idx === kanaIdx
                          ? 'border-[var(--vermilion)] bg-[var(--vermilion)]/12 font-bold'
                          : learned
                            ? 'border-[var(--matcha)]/50 bg-[var(--matcha)]/10'
                            : 'border-[var(--hairline)] bg-[var(--bg)]/50 hover:bg-[var(--elevated)]'
                      }`}
                    >
                      {k.c}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] p-4 sm:p-6 flex flex-col items-center gap-5">
              <BrushCanvas
                paths={activeKana.paths}
                starts={activeKana.starts}
                size={320}
                initialShowGuide={!recallMode}
                colorCoded={isStudyColorMode}
                onStrokeSuccess={onStrokeDrawn}
                onComplete={() => {
                  setJustCompleted(true);
                  setRevealed(true);
                }}
              />

              <div className="text-xs font-semibold">
                {justCompleted ? (
                  <span className="text-[var(--matcha)]">
                    Strokes complete! Rate your recall below:
                  </span>
                ) : (
                  <span className="text-[var(--muted)]">
                    Complete all {activeKana.paths.length} strokes in order to continue
                  </span>
                )}
              </div>

              <div className="w-full grid grid-cols-4 gap-2">
                {(
                  [
                    { id: 'again', label: 'Again', sub: '10m', cls: 'border-[var(--vermilion)]/40 text-[var(--vermilion)]' },
                    { id: 'hard', label: 'Hard', sub: '1d', cls: 'border-[var(--hairline)]' },
                    { id: 'good', label: 'Good', sub: '1–6d', cls: 'border-[var(--matcha)]/50 text-[var(--matcha)]' },
                    { id: 'easy', label: 'Easy', sub: '3–8d', cls: 'border-[var(--indigo)]/50 text-[var(--indigo)]' },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    disabled={!justCompleted}
                    onClick={() => {
                      if (!justCompleted) return;
                      onGradeCard(`kana:${activeKana.c}`, btn.id);
                      stepKana(1);
                    }}
                    className={`rounded-2xl border bg-[var(--bg)]/60 py-2.5 px-2 text-center transition ${btn.cls} ${
                      justCompleted
                        ? 'hover:bg-[var(--elevated)] cursor-pointer'
                        : 'opacity-45 cursor-not-allowed'
                    }`}
                  >
                    <div className="text-xs font-bold">{btn.label}</div>
                    <div className="text-[11px] opacity-75">{btn.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
