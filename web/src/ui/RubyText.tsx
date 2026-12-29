import { useState } from 'react';
import type { SentencePiece } from '../types/chirami';

interface RubyTextProps {
  pieces: SentencePiece[];
  showFurigana?: boolean;
  showGloss?: boolean;
  tapToPeek?: boolean;
}

function renderToken(raw: string, showFurigana: boolean) {
  const regex = /([^[\]\s]+)\[([^\]]+)\]/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={`t-${lastIndex}`}>{raw.slice(lastIndex, match.index)}</span>);
    }
    const [, base, reading] = match;
    if (showFurigana) {
      parts.push(
        <ruby key={`r-${match.index}`} className="ruby-align">
          {base}
          <rt className="text-[11px] text-[var(--muted)] font-sans font-normal select-none">
            {reading}
          </rt>
        </ruby>,
      );
    } else {
      parts.push(<span key={`b-${match.index}`}>{base}</span>);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < raw.length) {
    parts.push(<span key={`e-${lastIndex}`}>{raw.slice(lastIndex)}</span>);
  }

  return parts.length > 0 ? <>{parts}</> : <span>{raw}</span>;
}

export function RubyText({
  pieces,
  showFurigana = true,
  showGloss = false,
  tapToPeek = false,
}: RubyTextProps) {
  const [peeked, setPeeked] = useState<Record<number, boolean>>({});

  return (
    <div className="flex flex-wrap items-end gap-x-1.5 gap-y-2 font-mincho text-2xl sm:text-3xl leading-relaxed">
      {pieces.map((piece, idx) => {
        if (piece.p) {
          return (
            <span
              key={idx}
              className="inline-flex flex-col items-center mx-0.5"
            >
              <span className="px-2 py-0.5 rounded-lg bg-[var(--vermilion)]/12 text-[var(--vermilion)] font-klee text-xl sm:text-2xl border border-[var(--vermilion)]/25">
                {piece.p}
              </span>
              {showGloss && (
                <span className="text-[10px] font-sans text-[var(--vermilion)]/80 mt-0.5">
                  particle
                </span>
              )}
            </span>
          );
        }

        if (piece.x) {
          return (
            <span key={idx} className="text-[var(--muted)]">
              {piece.x}
            </span>
          );
        }

        const isPeeked = Boolean(peeked[idx]);
        const effectiveFurigana = showFurigana || isPeeked;
        const effectiveGloss = showGloss || isPeeked;

        return (
          <button
            key={idx}
            type="button"
            disabled={!tapToPeek}
            onClick={() =>
              tapToPeek && setPeeked((prev) => ({ ...prev, [idx]: !prev[idx] }))
            }
            className={`inline-flex flex-col items-center rounded-lg px-0.5 transition ${
              tapToPeek
                ? 'hover:bg-[var(--elevated)]/80 cursor-pointer'
                : 'cursor-default'
            }`}
            title={tapToPeek ? 'Tap to peek reading & meaning' : undefined}
          >
            <span>
              {piece.w ? renderToken(piece.w, effectiveFurigana) : null}
              {piece.end && (
                <span className="text-[var(--indigo)] font-klee">
                  {piece.end}
                </span>
              )}
              {piece.tail && (
                <span className="text-[var(--indigo)] font-klee">
                  {piece.tail}
                </span>
              )}
            </span>
            {effectiveGloss && piece.gloss?.en && (
              <span className="text-[11px] font-sans text-[var(--muted)] mt-0.5">
                {piece.gloss.en}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
