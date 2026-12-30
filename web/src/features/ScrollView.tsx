import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Download } from 'lucide-react';
import type { JlptLevel, KanjiEntry, UserProgress } from '../types/chirami';
import type { LoadedDatasets } from '../data/stores';
import { soundEngine } from '../core/soundEngine';

interface ScrollViewProps {
  data: LoadedDatasets;
  progress: UserProgress;
  onOpenKanji: (k: KanjiEntry) => void;
}

const LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

export function ScrollView({ data, progress, onOpenKanji }: ScrollViewProps) {
  const [level, setLevel] = useState<JlptLevel>('N5');

  const levelKanji = data.kanjiByLevel[level];

  const learnedInLevel = useMemo(
    () =>
      levelKanji.filter((k) => (progress.cards[k.c]?.reps ?? 0) >= 1),
    [levelKanji, progress.cards],
  );

  const downloadScrollPng = () => {
    const cols = 4;
    const rows = Math.max(1, Math.ceil(learnedInLevel.length / cols));
    const padX = 48;
    const headerH = 90;
    const cellSize = 84;
    const gap = 16;
    const width = padX * 2 + cols * cellSize + (cols - 1) * gap;
    const height = headerH + rows * (cellSize + gap) + 64;

    const canvas = document.createElement('canvas');
    canvas.width = width * 2;
    canvas.height = height * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(2, 2);
    ctx.fillStyle = '#fbf6ea';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#1a1630';
    ctx.fillRect(16, 12, width - 32, 12);
    ctx.fillRect(16, height - 24, width - 32, 12);

    ctx.fillStyle = '#1a1630';
    ctx.font = 'bold 22px "IM Fell English", Georgia, serif';
    ctx.fillText(`My ${level} scroll`, padX, 62);

    ctx.fillStyle = '#6a6d5a';
    ctx.font = '14px system-ui, sans-serif';
    const countText = `${learnedInLevel.length} of ${levelKanji.length}`;
    ctx.fillText(countText, width - padX - ctx.measureText(countText).width, 62);

    learnedInLevel.forEach((k, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = padX + col * (cellSize + gap);
      const y = headerH + row * (cellSize + gap);

      ctx.strokeStyle = '#1a1630';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(x, y, cellSize, cellSize, 16);
      ctx.stroke();

      ctx.fillStyle = '#1a1630';
      ctx.font = '42px "Shippori Mincho", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(k.c, x + cellSize / 2, y + cellSize / 2 + 2);
    });

    const link = document.createElement('a');
    link.download = `musakui-${level.toLowerCase()}-scroll.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    void soundEngine.playPaper();
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 pb-10">
      {/* Level Pills + Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`px-4 py-2 rounded-2xl border-2 text-xs font-extrabold transition cursor-pointer ${
                level === lvl
                  ? 'border-[var(--ink)] bg-[var(--gold)] text-[#2b2920] shadow-xs'
                  : 'border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--elevated)]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        {learnedInLevel.length > 0 && (
          <button
            type="button"
            onClick={downloadScrollPng}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] hover:bg-[var(--elevated)] text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Save Scroll
          </button>
        )}
      </div>

      {/* Classic Hanging Scroll */}
      <div className="relative mx-auto w-full max-w-[340px] sm:max-w-[460px] md:max-w-[520px] flex flex-col items-center">
        {/* Top Wooden Dowel */}
        <div className="w-full h-3 sm:h-3.5 rounded-full bg-[var(--ink)] border border-[var(--ink)]/40 shadow-sm z-10" />

        {/* Scroll Sheet */}
        <motion.div
          key={level}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-[92%] bg-[var(--surface)] border-x border-[var(--hairline)] px-5 py-6 sm:px-8 sm:py-8 shadow-lg space-y-5 sm:space-y-6"
        >
          <div className="flex items-baseline justify-between gap-3">
            <h1 className="font-display italic text-xl sm:text-2xl font-bold">
              My {level} scroll
            </h1>
            <span className="text-xs sm:text-sm font-semibold text-[var(--muted)]">
              {learnedInLevel.length} of {levelKanji.length}
            </span>
          </div>

          {learnedInLevel.length === 0 ? (
            <div className="py-14 text-center space-y-2">
              <div className="font-mincho text-3xl text-[var(--muted)]">書</div>
              <p className="text-xs text-[var(--muted)]">
                No {level} kanji completed yet. Practice in Path or Studio to add them to your scroll.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
              {learnedInLevel.map((k) => (
                <button
                  key={k.c}
                  type="button"
                  onClick={() => onOpenKanji(k)}
                  title={`${k.c} — ${k.meanings.en?.[0] ?? ''}`}
                  className="aspect-square rounded-xl border-2 border-[var(--ink)]/75 bg-[var(--bg)]/50 hover:bg-[var(--elevated)] hover:scale-105 transition flex items-center justify-center font-mincho text-2xl sm:text-3xl cursor-pointer shadow-xs"
                >
                  {k.c}
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Bottom Wooden Roller */}
        <div className="w-full h-3.5 rounded-full bg-[var(--ink)] border border-[var(--ink)]/40 shadow-md z-10" />
      </div>
    </div>
  );
}
