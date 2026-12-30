import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Sparkles, Brush, ArrowRight } from 'lucide-react';
import type { JlptLevel, KanjiEntry, UserProgress } from '../types/chirami';
import { getEligibleReviewKanji, getLearnedCount } from '../core/srs';
import type { LoadedDatasets } from '../data/stores';
import { KanjiJar } from './KanjiJar';
import Dock, { type DockItemData } from '../ui/Dock';
import {
  ClassicalColumn,
  DebossedSeal,
  VictorianDivider,
} from '../ui/VictorianFlourish';

interface TodayViewProps {
  data: LoadedDatasets;
  progress: UserProgress;
  onStartReview: (kanji?: KanjiEntry) => void;
  onOpenReviewQuiz: () => void;
}

const LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

export function TodayView({
  data,
  progress,
  onStartReview,
  onOpenReviewQuiz,
}: TodayViewProps) {
  const [highlightedLevel, setHighlightedLevel] = useState<JlptLevel | null>(null);
  const [isDark, setIsDark] = useState(() => {
    if (typeof document === 'undefined') return false;
    const scheme = document
      .querySelector('meta[name="color-scheme"]')
      ?.getAttribute('content');
    return (
      scheme === 'dark' ||
      (scheme !== 'light' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches)
    );
  });

  useEffect(() => {
    const update = () => {
      const scheme = document
        .querySelector('meta[name="color-scheme"]')
        ?.getAttribute('content');
      setIsDark(
        scheme === 'dark' ||
          (scheme !== 'light' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches),
      );
    };
    const meta = document.querySelector('meta[name="color-scheme"]');
    const observer = meta ? new MutationObserver(update) : null;
    if (meta && observer) {
      observer.observe(meta, { attributes: true, attributeFilter: ['content'] });
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', update);
    return () => {
      observer?.disconnect();
      mq.removeEventListener('change', update);
    };
  }, []);
  const learnedCount = getLearnedCount(progress);
  const hour = new Date().getHours();
  const isMorning = hour >= 4 && hour < 12;
  const isAfternoon = hour >= 12 && hour < 17;
  const greeting = isMorning
    ? 'おはようございます'
    : isAfternoon
      ? 'こんにちは'
      : 'こんばんは';
  const greetingEn = isMorning
    ? 'Good morning'
    : isAfternoon
      ? 'Good afternoon'
      : 'Good evening';

  const now = Date.now();
  const eligibleReview = getEligibleReviewKanji(progress, data.kanji, now);
  const reviewBatchCount = Math.min(8, eligibleReview.length);
  const dueIds = new Set(
    Object.values(progress.cards)
      .filter((c) => c.dueAt <= now)
      .map((c) => c.id),
  );

  const learnedKanji = Object.values(progress.cards)
    .filter((c) => c.reps >= 1 && !c.id.startsWith('kana:'))
    .sort((a, b) => a.lastReviewedAt - b.lastReviewedAt)
    .map((c) => data.kanjiByChar.get(c.id))
    .filter((k): k is KanjiEntry => Boolean(k));

  return (
    <div
      className="flex-1 min-h-0 flex flex-col justify-between sm:block space-y-0 sm:space-y-6"
      onClick={() => {
        if (highlightedLevel) setHighlightedLevel(null);
      }}
    >
      {/* Classical Framed Greeting & Jar */}
      <div className="flex-1 min-h-0 flex items-stretch justify-center gap-0 lg:gap-8">
        <ClassicalColumn side="left" />

        <div className="flex-1 min-h-0 max-w-2xl flex flex-col justify-between sm:block space-y-0 sm:space-y-5">
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-1.5 sm:space-y-2.5 pt-2.5 sm:pt-3"
          >
            <div className="hidden sm:block">
              <DebossedSeal />
            </div>

            <div className="hidden sm:inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--vermilion)] pt-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{greetingEn}</span>
              <span className="font-klee text-sm normal-case text-[var(--muted)]">
                · {greeting}
              </span>
            </div>

            <h1 className="font-display italic text-2xl sm:text-5xl font-bold tracking-tight">
              Your Dailoqa Journey Guide
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-5 pt-0.5 sm:pt-1 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Flame className="w-4 h-4 text-[var(--vermilion)]" />
                {progress.streakDays} day streak
              </span>
              <span className="text-[var(--muted)]">✦</span>
              <span className="font-semibold">
                {learnedCount} / {data.kanji.length} kanji
              </span>
              <span className="text-[var(--muted)]">✦</span>
              <span className="font-semibold">
                {progress.totalStrokesDrawn} strokes
              </span>
            </div>

            {reviewBatchCount > 0 ? (
              <div className="pt-1 sm:pt-2">
                <button
                  type="button"
                  onClick={onOpenReviewQuiz}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-1.5 sm:py-2.5 rounded-full border-2 border-[var(--ink)]/40 bg-[var(--vermilion)] text-white font-display text-sm sm:text-base shadow-sm hover:opacity-95 active:scale-[0.99] transition cursor-pointer"
                >
                  <Brush className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  Review Kanjis ({reviewBatchCount})
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            ) : (
              <div className="pt-1 sm:hidden">
                <button
                  type="button"
                  onClick={() => onStartReview(data.kanjiByLevel.N5[0])}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--indigo)] text-white text-xs font-semibold cursor-pointer hover:opacity-90"
                >
                  Begin N5 Path
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </motion.section>

          <div className="hidden sm:block">
            <VictorianDivider />
          </div>

          {/* Centered Kanji Jar */}
          <section className="flex-1 min-h-0 flex items-center justify-center py-0 sm:py-3">
            <div className="h-[348px] sm:h-auto flex items-center justify-center">
              <div className="scale-[0.88] sm:scale-105 origin-center">
                <KanjiJar
                  learnedKanji={learnedKanji}
                  dueIds={dueIds}
                  highlightedLevel={highlightedLevel}
                  onSelectKanji={(k) => onStartReview(k)}
                />
              </div>
            </div>
          </section>
        </div>

        <ClassicalColumn side="right" />
      </div>

      {/* Beginner Starter Strip when no cards learned yet (desktop) */}
      {learnedCount === 0 && (
        <section className="hidden sm:flex rounded-3xl border border-[var(--indigo)]/25 bg-[var(--indigo)]/8 p-5 flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--indigo)]">
              First time here?
            </div>
            <div className="text-sm font-medium mt-0.5">
              Start with JLPT N5 Kanji (日) or switch to Hiragana inside the Studio to build your foundation.
            </div>
          </div>
          <button
            type="button"
            onClick={() => onStartReview(data.kanjiByLevel.N5[0])}
            className="px-4 py-2 rounded-full bg-[var(--indigo)] text-white text-xs font-semibold cursor-pointer hover:opacity-90"
          >
            Begin N5 Path
          </button>
        </section>
      )}

      {/* JLPT Level Dock Below the Jar */}
      <div className="hidden sm:block">
        <VictorianDivider />
      </div>
      <section
        className="relative shrink-0 h-[84px] sm:h-[110px] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <Dock
          theme={isDark ? 'dark' : 'light'}
          baseItemSize={54}
          magnification={74}
          panelHeight={72}
          gap={12}
          roundness={0.55}
          badgeColor="#f55028"
          accentColor="#1c4ed8"
          items={LEVELS.map((lvl): DockItemData => {
            const total = data.kanjiByLevel[lvl].length;
            const learned = data.kanjiByLevel[lvl].filter(
              (k) => (progress.cards[k.c]?.reps ?? 0) >= 1,
            ).length;
            const pct = total > 0 ? Math.round((learned / total) * 100) : 0;
            const isSelected = highlightedLevel === lvl;

            return {
              label: `${lvl} · ${learned} / ${total} (${pct}%)`,
              active: isSelected,
              badge: learned > 0 ? learned : undefined,
              className: isSelected
                ? '[&_.dock-face]:ring-2 [&_.dock-face]:ring-[var(--vermilion)]'
                : undefined,
              onClick: () =>
                setHighlightedLevel((prev) => (prev === lvl ? null : lvl)),
              icon: (
                <div className="flex flex-col items-center justify-center leading-none gap-1">
                  <span
                    className={`font-display text-sm font-extrabold ${
                      isSelected ? 'text-[var(--vermilion)]' : ''
                    }`}
                  >
                    {lvl}
                  </span>
                  <span className="text-[9px] font-semibold opacity-65">
                    {pct}%
                  </span>
                </div>
              ),
            };
          })}
        />
      </section>
    </div>
  );
}
