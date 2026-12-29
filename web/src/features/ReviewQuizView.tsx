import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, CheckCircle2, Sparkles } from 'lucide-react';
import type { GradeRating, KanjiEntry } from '../types/chirami';
import { soundEngine } from '../core/soundEngine';

interface ReviewQuizViewProps {
  kanjiList: KanjiEntry[];
  onGradeCard: (char: string, rating: GradeRating) => void;
  onClose: () => void;
}

export function ReviewQuizView({
  kanjiList,
  onGradeCard,
  onClose,
}: ReviewQuizViewProps) {
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [savedChars, setSavedChars] = useState<string[]>([]);

  const queue = useMemo(() => kanjiList, [kanjiList]);
  const current = queue[index];
  const isDone = index >= queue.length;

  const handleGrade = (rating: GradeRating) => {
    if (!current) return;
    onGradeCard(current.c, rating);
    if (rating !== 'again' && !savedChars.includes(current.c)) {
      setSavedChars((prev) => [...prev, current.c]);
    }
    void soundEngine.playPaper();
    setShowAnswer(false);
    setIndex((i) => i + 1);
  };

  if (queue.length === 0) {
    return (
      <div className="max-w-lg mx-auto rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] p-8 text-center space-y-4">
        <div className="font-mincho text-5xl">空</div>
        <h2 className="font-display text-xl font-extrabold">
          No practiced kanji to review yet
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Practice a few kanji in the Path or Studio first, then come back here to review them.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 rounded-full bg-[var(--vermilion)] text-white text-sm font-semibold cursor-pointer"
        >
          Back to Today
        </button>
      </div>
    );
  }

  if (isDone) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-lg mx-auto rounded-3xl border border-[var(--hairline)] bg-[var(--surface)] p-8 text-center space-y-5"
      >
        <div className="w-14 h-14 mx-auto rounded-full bg-[var(--matcha)]/15 text-[var(--matcha)] flex items-center justify-center">
          <Sparkles className="w-7 h-7" />
        </div>
        <h2 className="font-display text-2xl font-extrabold">
          Review Complete!
        </h2>
        <p className="text-sm text-[var(--muted)]">
          {savedChars.length} of {queue.length} kanji saved back into your jar.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="px-6 py-2.5 rounded-full bg-[var(--vermilion)] text-white text-sm font-semibold cursor-pointer"
        >
          Back to Jar
        </button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Top Progress Bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 rounded-full border-2 border-[var(--ink)]/70 bg-[var(--surface)] flex items-center justify-center hover:bg-[var(--elevated)] cursor-pointer shrink-0"
          aria-label="Close review"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex-1 flex items-center gap-1.5 overflow-x-auto py-1">
          {queue.map((k, i) => (
            <span
              key={k.c}
              className={`h-2.5 flex-1 min-w-[14px] max-w-[32px] rounded-full border transition ${
                i < index
                  ? 'bg-[var(--matcha)] border-[var(--matcha)]'
                  : i === index
                    ? 'bg-amber-400 border-[var(--ink)]'
                    : 'bg-[var(--surface)] border-[var(--ink)]/40'
              }`}
            />
          ))}
        </div>

        <span className="text-xs font-extrabold text-[var(--muted)] shrink-0">
          {index + 1}/{queue.length}
        </span>
      </div>

      <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
        What does this mean?
      </h1>

      {/* Flashcard */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.c}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="rounded-3xl border-2 border-[var(--ink)]/80 bg-[var(--surface)] p-6 sm:p-8 shadow-md space-y-6"
        >
          <div className="flex items-center justify-between">
            <span className="px-3 py-0.5 rounded-full border border-[var(--ink)]/60 text-xs font-extrabold">
              {current.level}
            </span>
            <span className="px-3 py-0.5 rounded-full border border-dashed border-[var(--ink)]/40 text-xs font-semibold text-[var(--muted)]">
              practiced
            </span>
          </div>

          <div className="py-6 text-center">
            <div className="font-mincho text-8xl sm:text-9xl leading-none select-all">
              {current.c}
            </div>
          </div>

          {showAnswer && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="border-t border-[var(--hairline)] pt-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-display text-2xl font-extrabold capitalize">
                    {current.meanings.en?.slice(0, 4).join(', ')}
                  </div>
                  <div className="text-sm text-[var(--muted)] mt-1">
                    {current.kun.length > 0 && (
                      <span className="mr-3">Kun: {current.kun.join(' · ')}</span>
                    )}
                    {current.on.length > 0 && (
                      <span>On: {current.on.join(' · ')}</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    soundEngine.speakJapanese(
                      current.word?.kana || current.kun[0] || current.on[0] || current.c,
                    )
                  }
                  className="p-2.5 rounded-full border border-[var(--hairline)] bg-[var(--elevated)] cursor-pointer shrink-0"
                  aria-label="Pronounce kanji"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {current.word && (
                <div className="rounded-2xl bg-[var(--bg)]/70 border border-[var(--hairline)] px-4 py-2.5 text-sm">
                  <span className="font-mincho font-bold mr-2">{current.word.w}</span>
                  <span className="text-[var(--muted)]">
                    ({current.word.kana}) — {current.word.en?.join(', ')}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Show Answer or Grade Buttons */}
      {!showAnswer ? (
        <button
          type="button"
          onClick={() => {
            setShowAnswer(true);
            void soundEngine.playPaper();
          }}
          className="w-full py-3.5 rounded-2xl border-2 border-[var(--ink)] bg-[var(--vermilion)] text-white font-display text-base font-extrabold shadow-sm hover:opacity-95 transition cursor-pointer"
        >
          Show answer
        </button>
      ) : (
        <div className="grid grid-cols-4 gap-2">
          {(
            [
              { id: 'again', label: 'Again', sub: '10m', cls: 'border-[var(--vermilion)]/60 text-[var(--vermilion)]' },
              { id: 'hard', label: 'Hard', sub: '1d', cls: 'border-[var(--hairline)]' },
              { id: 'good', label: 'Good', sub: '1–6d', cls: 'border-[var(--matcha)]/60 text-[var(--matcha)]' },
              { id: 'easy', label: 'Easy', sub: '3–8d', cls: 'border-[var(--indigo)]/60 text-[var(--indigo)]' },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => handleGrade(btn.id)}
              className={`rounded-2xl border-2 bg-[var(--surface)] hover:bg-[var(--elevated)] py-3 px-2 text-center transition cursor-pointer ${btn.cls}`}
            >
              <div className="text-xs font-extrabold">{btn.label}</div>
              <div className="text-[11px] opacity-75">{btn.sub}</div>
            </button>
          ))}
        </div>
      )}

      {/* Back in the Jar Footer */}
      <div className="rounded-2xl border-2 border-[var(--ink)]/70 bg-[var(--surface)] px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
            BACK IN THE JAR
          </div>
          <div className="text-xs font-extrabold">
            {savedChars.length} of {queue.length} saved
          </div>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {queue.slice(0, 7).map((k) => {
            const isSaved = savedChars.includes(k.c);
            return (
              <span
                key={k.c}
                className={`w-8 h-8 rounded-full font-mincho text-sm font-bold flex items-center justify-center shrink-0 ${
                  isSaved
                    ? 'bg-[var(--matcha)] text-white border-2 border-[var(--ink)]'
                    : 'border-2 border-dashed border-[var(--ink)]/40 text-[var(--muted)]'
                }`}
              >
                {isSaved ? <CheckCircle2 className="w-4 h-4" /> : k.c}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
