import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { JlptLevel, KanjiEntry } from '../types/chirami';

interface KanjiJarProps {
  learnedKanji: KanjiEntry[];
  dueIds: Set<string>;
  highlightedLevel?: JlptLevel | null;
  onSelectKanji: (k: KanjiEntry) => void;
}

interface PlacedBall {
  kanji: KanjiEntry;
  x: number;
  y: number;
  r: number;
  rotate: number;
}

function getBallRadius(count: number): { r: number; textClass: string } {
  if (count <= 20) return { r: 23, textClass: 'text-xl' };
  if (count <= 36) return { r: 18, textClass: 'text-base' };
  if (count <= 60) return { r: 15, textClass: 'text-sm' };
  return { r: 12, textClass: 'text-xs' };
}

function packPile(kanjiList: KanjiEntry[], width: number, height: number): PlacedBall[] {
  const count = kanjiList.length;
  const { r } = getBallRadius(count);
  const placed: PlacedBall[] = [];

  const spacingX = r * 2 + 1;
  const spacingY = r * Math.sqrt(3) + 1;
  const bottomY = height - r - 8;
  const colsPerRow = Math.max(1, Math.floor((width - 6) / spacingX));

  let cursor = 0;
  let row = 0;
  while (cursor < count) {
    const isOddRow = row % 2 === 1;
    const cap = isOddRow ? Math.max(1, colsPerRow - 1) : colsPerRow;
    const rowItems = kanjiList.slice(cursor, cursor + cap);
    const rowWidth = (cap - 1) * spacingX;
    const startX = width / 2 - rowWidth / 2;
    const y = bottomY - row * spacingY;

    rowItems.forEach((k, colIdx) => {
      placed.push({
        kanji: k,
        x: startX + colIdx * spacingX,
        y: Math.max(r + 4, y),
        r,
        rotate: 0,
      });
    });

    cursor += cap;
    row++;
  }

  return placed;
}

export function KanjiJar({
  learnedKanji,
  dueIds,
  highlightedLevel = null,
  onSelectKanji,
}: KanjiJarProps) {
  const totalCount = learnedKanji.length;
  const { textClass } = getBallRadius(totalCount);

  const innerW = 196;
  const innerH = 248;
  const pileRef = useRef<HTMLDivElement | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);

  const balls = useMemo(
    () => packPile(learnedKanji, innerW, innerH),
    [learnedKanji],
  );

  return (
    <div className="relative flex flex-col items-center select-none py-2">
      {/* Decorative floating accent dots */}
      <motion.span
        animate={{ y: [0, -4, 0] }}
        transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
        className="absolute -left-5 top-20 w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-[var(--ink)]/75"
      />
      <motion.span
        animate={{ y: [0, 4, 0] }}
        transition={{ repeat: Infinity, duration: 4.1, ease: 'easeInOut' }}
        className="absolute -left-2 bottom-20 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[var(--ink)]/75"
      />
      <motion.span
        animate={{ y: [0, -3, 0] }}
        transition={{ repeat: Infinity, duration: 3.8, ease: 'easeInOut' }}
        className="absolute -right-4 top-32 w-3 h-3 rounded-full bg-pink-400 border-2 border-[var(--ink)]/75"
      />

      <div className="relative w-[300px] sm:w-[330px] h-[390px]">
        {/* Hanging Count Tag */}
        <div className="absolute right-2 top-12 z-30 rotate-6 rounded-xl border-2 border-[var(--ink)]/85 bg-[var(--surface)] px-3 py-1.5 shadow-md flex items-center gap-2">
          <span className="w-2 h-2 rounded-full border border-[var(--ink)]/75 bg-[var(--bg)]" />
          <div className="text-center leading-tight">
            <div className="font-display text-base font-extrabold">
              {totalCount}
            </div>
            <div className="text-[9px] font-bold tracking-widest uppercase text-[var(--muted)]">
              KANJI
            </div>
          </div>
        </div>

        {/* SVG Jar Silhouette */}
        <svg
          viewBox="0 0 320 390"
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        >
          <ellipse
            cx="160"
            cy="374"
            rx="116"
            ry="10"
            fill="currentColor"
            fillOpacity="0.1"
          />

          <path
            d="M104,54 L216,54 L216,66 C216,84 284,96 286,154 L286,312 C286,352 256,370 214,370 L106,370 C64,370 34,352 34,312 L34,154 C36,96 104,84 104,66 Z"
            fill="var(--surface)"
            fillOpacity="0.72"
            stroke="var(--ink)"
            strokeOpacity="0.82"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          <path
            d="M54,156 C54,126 76,112 96,102"
            fill="none"
            stroke="white"
            strokeOpacity="0.35"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1="52"
            y1="176"
            x2="52"
            y2="318"
            stroke="white"
            strokeOpacity="0.28"
            strokeWidth="5"
            strokeLinecap="round"
          />

          <rect
            x="98"
            y="44"
            width="124"
            height="13"
            rx="6"
            fill="var(--surface)"
            stroke="var(--ink)"
            strokeOpacity="0.82"
            strokeWidth="3"
          />

          <rect
            x="90"
            y="12"
            width="140"
            height="34"
            rx="11"
            fill="var(--vermilion)"
            stroke="var(--ink)"
            strokeOpacity="0.88"
            strokeWidth="3.5"
          />
          {[112, 132, 152, 172, 192, 210].map((x) => (
            <line
              key={x}
              x1={x}
              y1="16"
              x2={x}
              y2="42"
              stroke="black"
              strokeOpacity="0.22"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          ))}
        </svg>

        {/* Gravity-settled Interactive Kanji Pile */}
        <div
          ref={pileRef}
          onPointerMove={(e) => {
            const rect = pileRef.current?.getBoundingClientRect();
            if (!rect) return;
            setPointer({
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
            });
          }}
          onPointerLeave={() => setPointer(null)}
          className="relative z-20 mx-auto overflow-hidden rounded-b-[44px]"
          style={{
            width: innerW,
            height: innerH,
            marginTop: 102,
          }}
        >
          {totalCount === 0 ? (
            <div className="h-full flex items-center justify-center font-klee text-sm text-[var(--muted)]">
              Practice kanji to fill your jar
            </div>
          ) : (
            balls.map((b, idx) => {
              const isDue = dueIds.has(b.kanji.c);
              const isMatch =
                !highlightedLevel || b.kanji.level === highlightedLevel;
              const isHighlighted = Boolean(
                highlightedLevel && b.kanji.level === highlightedLevel,
              );

              // Interactive pointer repulsion so balls shift & wobble when touched
              let pushX = 0;
              let pushY = 0;
              let pushRotate = 0;
              if (pointer) {
                const dx = b.x - pointer.x;
                const dy = b.y - pointer.y;
                const dist = Math.hypot(dx, dy);
                const radius = b.r * 2.5;
                if (dist > 0.5 && dist < radius) {
                  const strength = (1 - dist / radius) * 14;
                  pushX = (dx / dist) * strength;
                  pushY = (dy / dist) * strength * 0.7;
                  pushRotate = (dx / dist) * strength * 1.1;
                }
              }
              pushX = Math.max(b.r + 2 - b.x, Math.min(innerW - b.r - 2 - b.x, pushX));
              pushY = Math.max(b.r + 2 - b.y, Math.min(innerH - b.r - 2 - b.y, pushY));

              return (
                <motion.button
                  key={b.kanji.c}
                  type="button"
                  initial={{ y: -80, opacity: 0, scale: 0.85 }}
                  animate={{
                    x: pushX,
                    y: pushY,
                    opacity: isMatch ? 1 : 0.25,
                    scale: isHighlighted ? 1.1 : 1,
                    rotate: b.rotate + pushRotate,
                  }}
                  whileHover={{ scale: 1.14 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 16,
                    delay: pointer ? 0 : Math.min(0.45, idx * 0.02),
                  }}
                  onClick={() => onSelectKanji(b.kanji)}
                  title={`${b.kanji.c} (${b.kanji.level}) — ${b.kanji.meanings.en?.[0] ?? ''}`}
                  style={{
                    position: 'absolute',
                    left: b.x - b.r,
                    top: b.y - b.r,
                    width: b.r * 2,
                    height: b.r * 2,
                  }}
                  className={`${textClass} rounded-full border-2 font-mincho font-bold text-white flex items-center justify-center shadow-md hover:z-30 hover:scale-110 transition-transform cursor-pointer ${
                    isHighlighted
                      ? 'border-[var(--vermilion)] ring-2 ring-[var(--vermilion)]/80 z-20'
                      : 'border-[var(--ink)]/85'
                  } ${isDue ? 'bg-[var(--vermilion)]' : 'bg-[var(--matcha)]'}`}
                >
                  <span className="pointer-events-none absolute top-1 left-2 w-2.5 h-1.5 rounded-full bg-white/35 -rotate-25" />
                  <span className="relative z-10 leading-none">{b.kanji.c}</span>
                </motion.button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
