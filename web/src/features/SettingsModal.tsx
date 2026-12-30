import { useEffect, useRef } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { JlptLevel } from '../types/chirami';
import {
  N3_GRAMMAR_PATTERNS,
  N4_GRAMMAR_PATTERNS,
  N5_GRAMMAR_PATTERNS,
} from '../data/grammarPatterns';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  grammarWidgetLevel: JlptLevel;
  onChangeGrammarWidgetLevel: (lvl: JlptLevel) => void;
}

const LEVELS: { id: JlptLevel; count: number }[] = [
  { id: 'N5', count: N5_GRAMMAR_PATTERNS.length },
  { id: 'N4', count: N4_GRAMMAR_PATTERNS.length },
  { id: 'N3', count: N3_GRAMMAR_PATTERNS.length },
  { id: 'N2', count: 0 },
  { id: 'N1', count: 0 },
];

export function SettingsModal({
  open,
  onClose,
  grammarWidgetLevel,
  onChangeGrammarWidgetLevel,
}: SettingsModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[min(92vw,440px)] rounded-3xl border-2 border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] p-0 shadow-2xl"
    >
      <div className="p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[var(--matcha)]/15 text-[var(--matcha)] flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold leading-tight">
                Settings
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Customize your iOS widgets and study preferences.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[var(--elevated)] cursor-pointer"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--bg)]/55 p-4 space-y-3">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--vermilion)]">
              Widgets
            </div>
            <div className="text-sm font-bold mt-0.5">
              Grammar Patterns Widget Level
            </div>
            <p className="text-xs text-[var(--muted)] mt-0.5">
              Choose which JLPT level the Grammar Patterns widget quizzes you on.
            </p>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {LEVELS.map((lvl) => {
              const active = grammarWidgetLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onChangeGrammarWidgetLevel(lvl.id)}
                  className={`rounded-2xl border-2 py-2.5 px-1 text-center transition cursor-pointer ${
                    active
                      ? 'border-[var(--matcha)] bg-[var(--matcha)] text-white shadow-xs'
                      : 'border-[var(--hairline)] bg-[var(--surface)] hover:bg-[var(--elevated)]'
                  }`}
                >
                  <div className="font-display text-sm font-extrabold">
                    {lvl.id}
                  </div>
                  <div
                    className={`text-[10px] font-medium ${
                      active ? 'text-white/85' : 'text-[var(--muted)]'
                    }`}
                  >
                    {lvl.count > 0 ? `${lvl.count}` : 'Soon'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </dialog>
  );
}
