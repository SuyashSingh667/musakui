export function VictorianDivider() {
  return (
    <div className="flex items-center justify-center gap-3 text-[var(--muted)]/70 my-1 select-none">
      <span className="h-px w-16 sm:w-28 bg-[var(--hairline)]" />
      <span className="font-display italic text-sm tracking-widest text-[var(--matcha)]">
        ❦ ✦ ❦
      </span>
      <span className="h-px w-16 sm:w-28 bg-[var(--hairline)]" />
    </div>
  );
}

export function VictorianCorner({
  position,
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const rotate =
    position === 'tl'
      ? '0'
      : position === 'tr'
        ? '90'
        : position === 'br'
          ? '180'
          : '270';

  const posClass =
    position === 'tl'
      ? 'top-1.5 left-1.5'
      : position === 'tr'
        ? 'top-1.5 right-1.5'
        : position === 'br'
          ? 'bottom-1.5 right-1.5'
          : 'bottom-1.5 left-1.5';

  return (
    <svg
      viewBox="0 0 32 32"
      className={`pointer-events-none absolute w-5 h-5 text-[var(--matcha)]/65 ${posClass}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <path
        d="M3,26 C3,14 6,6 20,4 C14,8 10,13 9,21 C12,16 16,13 24,12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="6" cy="6" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function DebossedSeal() {
  return (
    <div className="mx-auto w-16 h-11 rounded-full border border-[var(--ink)]/20 bg-[var(--elevated)] shadow-[inset_0_2px_4px_rgba(52,56,43,0.18),0_1px_0_rgba(255,255,255,0.6)] flex items-center justify-center select-none">
      <div className="w-13 h-8 rounded-full border border-dashed border-[var(--ink)]/20 flex items-center justify-center">
        <span className="font-mincho text-sm font-bold text-[var(--ink)]/65">
          真
        </span>
      </div>
    </div>
  );
}

export function ClassicalColumn({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      className={`hidden lg:flex flex-col items-center pointer-events-none w-14 self-stretch text-[var(--ink)]/45 shrink-0 select-none ${
        side === 'right' ? '-scale-x-100' : ''
      }`}
    >
      {/* Ionic scroll capital */}
      <svg viewBox="0 0 64 30" className="w-14 h-[30px] shrink-0">
        <path
          d="M8,16 C8,8 18,6 22,12 C24,16 20,22 15,20 C12,18 14,13 17,14 M56,16 C56,8 46,6 42,12 C40,16 44,22 49,20 C52,18 50,13 47,14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M12,10 L52,10 M14,22 L50,22 M16,28 L48,28"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Stretchable fluted shaft */}
      <svg
        viewBox="0 0 64 100"
        preserveAspectRatio="none"
        className="w-14 flex-1 min-h-[200px]"
      >
        {[18, 24, 30, 34, 40, 46].map((x) => (
          <line
            key={x}
            x1={x}
            y1="0"
            x2={x}
            y2="100"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeOpacity={x === 18 || x === 46 ? 0.9 : 0.45}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>

      {/* Classical base */}
      <svg viewBox="0 0 64 24" className="w-14 h-[24px] shrink-0">
        <path
          d="M12,4 L52,4 M8,12 L56,12 M6,20 L58,20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
