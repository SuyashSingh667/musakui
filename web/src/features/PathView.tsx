import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, ChevronRight, Lock, Volume2, X } from 'lucide-react';
import type { JlptLevel, KanjiEntry, ReadItStop, UserProgress } from '../types/chirami';
import type { LoadedDatasets } from '../data/stores';
import { RubyText } from '../ui/RubyText';
import { soundEngine } from '../core/soundEngine';

interface PathViewProps {
  data: LoadedDatasets;
  progress: UserProgress;
  onOpenKanji: (k: KanjiEntry) => void;
}

const LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

const TILE_ACCENTS = [
  'bg-[#cfe4ff] text-[#17365d] border-[#2a4768]/40',
  'bg-[#ffd9e4] text-[#5e1d33] border-[#7a4468]/40',
  'bg-[#d3f3e2] text-[#174a31] border-[#3b6e52]/40',
];

type PathNode =
  | {
      kind: 'kanji';
      stopNumber: number;
      kanji: KanjiEntry[];
    }
  | {
      kind: 'readit';
      stop: ReadItStop;
    };

const PATH_LEVEL_KEY = 'chirami_path_level_v1';

export function PathView({ data, progress, onOpenKanji }: PathViewProps) {
  const [level, setLevel] = useState<JlptLevel>(() => {
    try {
      const saved = localStorage.getItem(PATH_LEVEL_KEY) as JlptLevel | null;
      if (saved && LEVELS.includes(saved)) return saved;
    } catch {}
    return 'N5';
  });
  const [activeReadStop, setActiveReadStop] = useState<ReadItStop | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const currentStopRef = useRef<HTMLDivElement | null>(null);
  const trackContainerRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [trackMetrics, setTrackMetrics] = useState<{
    width: number;
    height: number;
    rowYs: number[];
  }>({ width: 0, height: 0, rowYs: [] });

  useEffect(() => {
    try {
      localStorage.setItem(PATH_LEVEL_KEY, level);
    } catch {}
  }, [level]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      currentStopRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 60);
    return () => window.clearTimeout(t);
  }, [level]);

  const levelKanji = data.kanjiByLevel[level];

  const sentenceById = useMemo(
    () => new Map(data.readit.sentences.map((s) => [s.id, s])),
    [data.readit.sentences],
  );

  const { nodes, totalKanjiStops, currentStopIdx, learnedInLevel } = useMemo(() => {
    const chunks: KanjiEntry[][] = [];
    for (let i = 0; i < levelKanji.length; i += 3) {
      chunks.push(levelKanji.slice(i, i + 3));
    }

    const levelReadStops = data.readit.stops.filter((s) => s.level === level);
    const builtNodes: PathNode[] = [];
    let readCursor = 0;

    chunks.forEach((group, idx) => {
      builtNodes.push({
        kind: 'kanji',
        stopNumber: idx + 1,
        kanji: group,
      });

      // Interleave a Read It checkpoint every 4 kanji stops when available
      if ((idx + 1) % 4 === 0 && readCursor < levelReadStops.length) {
        builtNodes.push({
          kind: 'readit',
          stop: levelReadStops[readCursor],
        });
        readCursor++;
      }
    });

    while (readCursor < levelReadStops.length) {
      builtNodes.push({ kind: 'readit', stop: levelReadStops[readCursor] });
      readCursor++;
    }

    const learned = levelKanji.filter(
      (k) => (progress.cards[k.c]?.reps ?? 0) >= 1,
    ).length;

    const firstUnfinished = chunks.findIndex((group) =>
      group.some((k) => (progress.cards[k.c]?.reps ?? 0) < 1),
    );

    const activeIdx =
      firstUnfinished === -1 ? Math.max(0, chunks.length - 1) : firstUnfinished;

    return {
      nodes: builtNodes,
      totalKanjiStops: chunks.length,
      currentStopIdx: activeIdx,
      learnedInLevel: learned,
    };
  }, [levelKanji, data.readit.stops, level, progress.cards]);

  // Group nodes into rows of 3 for the winding serpentine track
  const rows = useMemo(() => {
    const result: { rowIdx: number; items: PathNode[]; reversed: boolean }[] = [];
    for (let i = 0; i < nodes.length; i += 3) {
      const rowIdx = Math.floor(i / 3);
      const slice = nodes.slice(i, i + 3);
      result.push({
        rowIdx,
        items: slice,
        reversed: rowIdx % 2 === 1,
      });
    }
    return result;
  }, [nodes]);

  const nextKanjiStop = useMemo(() => {
    const kanjiNodes = nodes.filter(
      (n): n is Extract<PathNode, { kind: 'kanji' }> => n.kind === 'kanji',
    );
    const current = kanjiNodes[currentStopIdx];
    if (
      current &&
      current.kanji.some((k) => (progress.cards[k.c]?.reps ?? 0) < 1)
    ) {
      return current;
    }
    return kanjiNodes[currentStopIdx + 1] ?? current;
  }, [nodes, currentStopIdx, progress.cards]);

  useEffect(() => {
    const measure = () => {
      const container = trackContainerRef.current;
      if (!container) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      const isMobile = width < 640;
      const circleHalf = isMobile ? 14 : 16;
      const rowYs = rowRefs.current
        .slice(0, rows.length)
        .map((el) => (el ? el.offsetTop + circleHalf : 0));
      setTrackMetrics({ width, height, rowYs });
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (trackContainerRef.current) ro.observe(trackContainerRef.current);
    return () => ro.disconnect();
  }, [rows.length, level]);

  const { fullTrackD, progressTrackD, isMobileTrack } = useMemo(() => {
    const { width, rowYs } = trackMetrics;
    if (width < 200 || rowYs.length === 0) {
      return { fullTrackD: '', progressTrackD: '', isMobileTrack: false };
    }

    const isMobile = width < 640;
    const padX = isMobile ? 24 : 56;
    const gap = isMobile ? 8 : 16;
    const usableW = width - padX * 2;
    const colW = (usableW - gap * 2) / 3;
    const colCenters = [
      padX + colW * 0.5,
      padX + colW * 1.5 + gap,
      padX + colW * 2.5 + gap * 2,
    ];
    const leftTurnX = isMobile
      ? 9
      : Math.max(24, colCenters[0] - 48);
    const rightTurnX = isMobile
      ? width - 9
      : Math.min(width - 24, colCenters[2] + 48);

    const buildPath = (maxRowIdx: number, endColX?: number) => {
      let d = `M ${colCenters[0]} ${rowYs[0]}`;
      for (let r = 0; r <= maxRowIdx; r++) {
        const y = rowYs[r];
        const reversed = r % 2 === 1;
        const isTargetRow = r === maxRowIdx && endColX !== undefined;

        if (isTargetRow) {
          d += ` L ${endColX} ${y}`;
          break;
        }

        const endX = reversed ? leftTurnX : rightTurnX;

        if (r < maxRowIdx) {
          const nextY = rowYs[r + 1];
          if (isMobile) {
            const dy = Math.max(20, nextY - y);
            const cornerR = Math.min(22, dy / 2);
            const approachX = reversed ? endX + cornerR : endX - cornerR;
            d += ` L ${approachX} ${y}`;
            d += ` Q ${endX} ${y}, ${endX} ${y + cornerR}`;
            d += ` L ${endX} ${nextY - cornerR}`;
            d += ` Q ${endX} ${nextY}, ${approachX} ${nextY}`;
          } else {
            const radius = Math.max(10, (nextY - y) / 2);
            const sweep = reversed ? 0 : 1;
            d += ` L ${endX} ${y}`;
            d += ` A ${radius} ${radius} 0 0 ${sweep} ${endX} ${nextY}`;
          }
        } else {
          d += ` L ${endX} ${y}`;
        }
      }
      return d;
    };

    const fullD = buildPath(rowYs.length - 1);

    const currentNodeGlobalIdx = nodes.findIndex(
      (n) => n.kind === 'kanji' && n.stopNumber - 1 === currentStopIdx,
    );
    let progD = '';
    if (currentNodeGlobalIdx >= 0) {
      const targetRow = Math.floor(currentNodeGlobalIdx / 3);
      const posInRow = currentNodeGlobalIdx % 3;
      const reversed = targetRow % 2 === 1;
      const colIdx = reversed ? 2 - posInRow : posInRow;
      progD = buildPath(Math.min(targetRow, rowYs.length - 1), colCenters[colIdx]);
    }

    return { fullTrackD: fullD, progressTrackD: progD, isMobileTrack: isMobile };
  }, [trackMetrics, nodes, currentStopIdx]);

  const openReadIt = (stop: ReadItStop) => {
    setActiveReadStop(stop);
    void soundEngine.playPaper();
    dialogRef.current?.showModal();
  };

  const closeReadIt = () => {
    dialogRef.current?.close();
    setActiveReadStop(null);
  };

  const activeSentences = useMemo(
    () =>
      (activeReadStop?.sentences ?? [])
        .map((id) => sentenceById.get(id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s)),
    [activeReadStop, sentenceById],
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">
      {/* Top Level Header & Switcher */}
      <div className="rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[var(--matcha)] text-white font-display text-lg font-extrabold flex items-center justify-center shadow-xs border border-[var(--ink)]/25">
              {level}
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold leading-tight">
                {level} Line
              </h1>
              <p className="text-xs sm:text-sm text-[var(--muted)]">
                {learnedInLevel} of {levelKanji.length} kanji · stop {currentStopIdx + 1} of{' '}
                {totalKanjiStops}
              </p>
            </div>
          </div>

          {/* N5..N1 Switcher Pills */}
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((lvl) => {
              const lvlList = data.kanjiByLevel[lvl];
              const lvlDone =
                lvlList.length > 0 &&
                lvlList.every((k) => (progress.cards[k.c]?.reps ?? 0) >= 1);
              const isSelected = level === lvl;

              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 sm:px-4 sm:py-2 rounded-2xl border-2 text-xs font-extrabold transition cursor-pointer ${
                    isSelected
                      ? 'border-[var(--matcha)] bg-[var(--matcha)] text-white shadow-xs'
                      : lvlDone
                        ? 'border-[var(--vermilion)] bg-[var(--vermilion)]/15 text-[var(--vermilion)]'
                        : 'border-[var(--hairline)] bg-[var(--bg)]/70 text-[var(--ink)] hover:bg-[var(--elevated)]'
                  }`}
                >
                  <span>{lvl}</span>
                  {lvlDone && <Check className="w-3.5 h-3.5" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Serpentine Metro-Line Path */}
      <div
        ref={trackContainerRef}
        className="relative px-6 sm:px-14 py-4 space-y-12 sm:space-y-14"
      >
        {/* Single Continuous Curved SVG Metro Track */}
        {fullTrackD && (
          <svg
            width={trackMetrics.width}
            height={trackMetrics.height}
            className="absolute inset-0 pointer-events-none z-0 overflow-visible"
          >
            {/* Outer dark outline */}
            <path
              d={fullTrackD}
              fill="none"
              stroke="var(--ink)"
              strokeOpacity={0.75}
              strokeWidth={isMobileTrack ? 8 : 13}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Inner Victorian celadon rail */}
            <path
              d={fullTrackD}
              fill="none"
              stroke="#dbe4cf"
              strokeWidth={isMobileTrack ? 5 : 8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Active Victorian green progress fill */}
            {progressTrackD && (
              <path
                d={progressTrackD}
                fill="none"
                stroke="#6c7f5e"
                strokeWidth={isMobileTrack ? 5 : 8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>
        )}

        {rows.map((row, rIdx) => {
          const ordered = row.reversed ? [...row.items].reverse() : row.items;
          const allKanjiDone = learnedInLevel >= levelKanji.length;

          return (
            <div
              key={row.rowIdx}
              ref={(el) => {
                rowRefs.current[rIdx] = el;
              }}
              className="relative"
            >
              <div className="relative z-10 grid grid-cols-3 gap-2 sm:gap-4">
                {ordered.map((node, nIdx) => {
                  if (node.kind === 'readit') {
                    const globalIdx = nodes.indexOf(node);
                    const currentGlobalIdx = nodes.findIndex(
                      (n) => n.kind === 'kanji' && n.stopNumber - 1 === currentStopIdx,
                    );
                    const isReadLocked =
                      !allKanjiDone &&
                      currentGlobalIdx !== -1 &&
                      globalIdx > currentGlobalIdx;

                    return (
                      <div
                        key={`read-${node.stop.id}`}
                        className="flex flex-col items-center text-center gap-2"
                      >
                        <button
                          type="button"
                          disabled={isReadLocked}
                          onClick={() => !isReadLocked && openReadIt(node.stop)}
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-dashed flex items-center justify-center shadow-xs transition-transform ${
                            isReadLocked
                              ? 'border-[var(--ink)]/30 bg-[var(--bg)] text-[var(--muted)] cursor-not-allowed'
                              : 'border-[var(--indigo)] bg-[var(--surface)] text-[var(--indigo)] hover:scale-110 cursor-pointer'
                          }`}
                          title={
                            isReadLocked
                              ? 'Finish previous stops to unlock'
                              : `Open Read It Stop ${node.stop.number}`
                          }
                        >
                          {isReadLocked ? (
                            <Lock className="w-3.5 h-3.5" />
                          ) : (
                            <BookOpen className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={isReadLocked}
                          onClick={() => !isReadLocked && openReadIt(node.stop)}
                          className={`rounded-xl border border-dashed border-[var(--hairline)] bg-[var(--surface)]/75 px-1.5 py-1.5 sm:px-3 sm:py-2 transition ${
                            isReadLocked
                              ? 'opacity-55 cursor-not-allowed'
                              : 'hover:border-[var(--indigo)] cursor-pointer'
                          }`}
                        >
                          <div className="text-[10px] sm:text-[11px] font-bold text-[var(--indigo)] leading-tight">
                            Read It · {node.stop.number}
                          </div>
                          <div className="text-[9px] sm:text-[10px] text-[var(--muted)]">
                            {isReadLocked
                              ? 'Locked'
                              : `${node.stop.sentences.length} lines`}
                          </div>
                        </button>
                      </div>
                    );
                  }

                  const stopIdx0 = node.stopNumber - 1;
                  const isCurrent = stopIdx0 === currentStopIdx;
                  const isStopDone = node.kanji.every(
                    (k) => (progress.cards[k.c]?.reps ?? 0) >= 1,
                  );
                  const isLocked = !allKanjiDone && stopIdx0 > currentStopIdx;

                  return (
                    <div
                      key={`stop-${node.stopNumber}-${nIdx}`}
                      ref={isCurrent ? currentStopRef : undefined}
                      className="flex flex-col items-center text-center gap-2"
                    >
                      {/* Node Circle */}
                      <div className="relative">
                        <div
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center text-[11px] font-extrabold transition ${
                            isCurrent
                              ? 'border-[var(--vermilion)] bg-[var(--vermilion)] text-white ring-4 ring-[var(--vermilion)]/25'
                              : isStopDone
                                ? 'border-[var(--matcha)] bg-[var(--matcha)] text-white'
                                : 'border-[var(--ink)]/40 bg-[var(--bg)] text-[var(--muted)]'
                          }`}
                        >
                          {isStopDone ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : isLocked ? (
                            <Lock className="w-3.5 h-3.5" />
                          ) : (
                            node.stopNumber
                          )}
                        </div>
                        {isCurrent && (
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-[var(--vermilion)] text-white text-[9px] font-bold shadow-xs">
                            You&apos;re here
                          </span>
                        )}
                      </div>

                      {/* Stop Tiles */}
                      <div
                        className={`w-full max-w-[172px] rounded-xl sm:rounded-2xl px-1 sm:px-2.5 py-1.5 sm:py-2 transition ${
                          isCurrent
                            ? 'border-2 border-[var(--ink)] bg-[var(--surface)] shadow-md mt-1'
                            : isLocked
                              ? 'bg-transparent opacity-55'
                              : 'bg-transparent'
                        }`}
                      >
                        <div className="flex justify-center gap-1 sm:gap-1.5">
                          {node.kanji.map((k, kIdx) => {
                            const kLearned = (progress.cards[k.c]?.reps ?? 0) >= 1;
                            return (
                              <button
                                key={k.c}
                                type="button"
                                disabled={isLocked}
                                onClick={() => !isLocked && onOpenKanji(k)}
                                className={`w-[26px] h-[26px] sm:w-9 sm:h-9 rounded-md sm:rounded-lg font-mincho text-xs sm:text-lg font-bold flex items-center justify-center transition ${
                                  isLocked
                                    ? 'border border-dashed border-[var(--ink)]/30 bg-[var(--surface)]/40 text-[var(--muted)] cursor-not-allowed'
                                    : kLearned
                                      ? `border-2 hover:scale-105 cursor-pointer ${TILE_ACCENTS[kIdx % TILE_ACCENTS.length]}`
                                      : 'border border-dashed border-[var(--ink)]/30 bg-[var(--surface)]/60 text-[var(--ink)]/80 hover:scale-105 cursor-pointer'
                                }`}
                                title={
                                  isLocked
                                    ? 'Finish the previous stop first'
                                    : `${k.c} — ${k.meanings.en?.[0] ?? ''}`
                                }
                              >
                                {k.c}
                              </button>
                            );
                          })}
                        </div>
                        <div className="mt-1.5 text-[9.5px] sm:text-[11px] leading-snug font-medium text-[var(--muted)] line-clamp-2">
                          {node.kanji.map((k) => k.meanings.en?.[0] ?? '').join(' · ')}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Compact Next Stop Banner */}
      {nextKanjiStop && (
        <div className="sticky bottom-20 sm:bottom-4 z-20 flex justify-center">
          <button
            type="button"
            onClick={() => {
              const target =
                nextKanjiStop.kanji.find(
                  (k) => (progress.cards[k.c]?.reps ?? 0) < 1,
                ) ?? nextKanjiStop.kanji[0];
              onOpenKanji(target);
            }}
            className="w-full max-w-md rounded-2xl border-2 border-[var(--ink)] bg-[#ffd94a] text-[#1a1816] px-5 py-3 shadow-lg flex items-center justify-between hover:brightness-95 transition cursor-pointer"
          >
            <div className="text-left">
              <div className="text-[10px] font-extrabold uppercase tracking-widest opacity-70">
                NEXT STOP
              </div>
              <div className="font-display text-base font-extrabold">
                Stop {nextKanjiStop.stopNumber} ·{' '}
                <span className="font-mincho">
                  {nextKanjiStop.kanji.map((k) => k.c).join(' ')}
                </span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold">
              Practice
              <ChevronRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

      {/* Read It Checkpoint Dialog */}
      <dialog
        ref={dialogRef}
        aria-labelledby="readit-dialog-title"
        onClose={() => setActiveReadStop(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeReadIt();
        }}
        className="m-auto w-[min(94vw,640px)] max-h-[85vh] rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] p-6 shadow-2xl overflow-y-auto"
      >
        {activeReadStop && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--indigo)]">
                  Read It Checkpoint · {activeReadStop.level}
                </div>
                <h1 id="readit-dialog-title" className="font-display text-2xl font-extrabold mt-0.5">
                  Stop {activeReadStop.number} Reading
                </h1>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Tap any word to peek its furigana and meaning.
                </p>
              </div>
              <button
                type="button"
                onClick={closeReadIt}
                className="p-2 rounded-full border border-[var(--hairline)] hover:bg-[var(--elevated)] cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {activeSentences.map((s) => {
                const revealed = revealedIds[s.id] ?? false;
                return (
                  <div
                    key={s.id}
                    className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg)]/60 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <RubyText
                        pieces={s.pieces}
                        showFurigana={false}
                        showGloss={false}
                        tapToPeek
                      />
                      <button
                        type="button"
                        onClick={() => soundEngine.speakJapanese(s.text)}
                        className="p-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] shrink-0 cursor-pointer"
                        aria-label="Speak sentence"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--hairline)]">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedIds((prev) => ({ ...prev, [s.id]: !revealed }))
                        }
                        className="text-xs font-semibold text-[var(--indigo)] hover:underline cursor-pointer"
                      >
                        {revealed ? 'Hide Translation' : 'Reveal Translation'}
                      </button>
                      {revealed && (
                        <span className="text-sm font-medium">{s.meaning.en}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
