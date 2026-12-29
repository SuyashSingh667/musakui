import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { JlptLevel, KanjiEntry, UserProgress } from '../types/chirami';
import { searchKanji } from '../data/stores';

interface SearchViewProps {
  kanji: KanjiEntry[];
  progress: UserProgress;
  onSelectKanji: (k: KanjiEntry) => void;
}

const LEVELS: JlptLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

export function SearchView({ kanji, progress, onSelectKanji }: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<JlptLevel>('N5');

  const results = useMemo(
    () => searchKanji(kanji, query, level),
    [kanji, query, level],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 2,136 kanji by meaning, reading, or character..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--vermilion)]/40"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                level === lvl
                  ? 'bg-[var(--ink)] text-[var(--bg)] border-transparent'
                  : 'border-[var(--hairline)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="text-xs font-medium text-[var(--muted)]">
        Showing {results.length} kanji in {level}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
        {results.map((k, idx) => {
          const learned = (progress.cards[k.c]?.reps ?? 0) >= 1;
          return (
            <button
              key={k.c}
              type="button"
              onClick={() => onSelectKanji(k)}
              className="group rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-4 text-left hover:border-[var(--vermilion)]/50 transition cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mincho text-4xl leading-none group-hover:scale-105 transition-transform">
                  {k.c}
                </span>
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-medium text-[var(--muted)]">
                    #{idx + 1}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      learned
                        ? 'bg-[var(--matcha)]/15 text-[var(--matcha)]'
                        : 'bg-[var(--elevated)] text-[var(--muted)]'
                    }`}
                  >
                    {k.level}
                  </span>
                </div>
              </div>
              <div className="mt-3 text-sm font-semibold truncate">
                {k.meanings.en?.[0] ?? ''}
              </div>
              <div className="text-xs text-[var(--muted)] truncate">
                {k.kun[0] || k.on[0] || ''}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
