import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Eye, EyeOff, Play } from 'lucide-react';
import { soundEngine } from '../core/soundEngine';
import type { KanjiStoryStep } from '../types/chirami';

export const COMPONENT_COLORS = [
  '#c83e2b', // Vermilion (朱)
  '#2a4768', // Indigo (藍)
  '#3b6e52', // Matcha (抹茶)
  '#b57c24', // Ochre (黄土)
  '#7a4468', // Plum (梅)
];

interface Point {
  x: number; // normalized 0..109
  y: number;
  t: number;
  p: number;
}

interface TargetStrokeMetrics {
  start: [number, number];
  end: [number, number];
  length: number;
}

interface BrushCanvasProps {
  paths: string[];
  starts: [number, number][];
  size?: number;
  initialShowGuide?: boolean;
  colorCoded?: boolean;
  storySteps?: KanjiStoryStep[];
  onActiveStrokeChange?: (strokeIndex1Based: number | null) => void;
  onPlayWithStory?: () => void;
  onComplete?: () => void;
  onStrokeSuccess?: () => void;
}

const VIEWBOX = 109;

function sampleSvgPath(d: string, fallbackStart?: [number, number]): TargetStrokeMetrics | null {
  if (typeof document === 'undefined') return null;
  try {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
    const total = path.getTotalLength();
    if (!Number.isFinite(total) || total <= 0) return null;
    const p0 = path.getPointAtLength(0);
    const p1 = path.getPointAtLength(total);
    return {
      start: fallbackStart ?? [p0.x, p0.y],
      end: [p1.x, p1.y],
      length: total,
    };
  } catch {
    return fallbackStart
      ? { start: fallbackStart, end: fallbackStart, length: 20 }
      : null;
  }
}

export function getStrokeColor(
  strokeIdx0: number,
  storySteps?: KanjiStoryStep[],
  defaultColor = 'currentColor',
): string {
  if (storySteps && storySteps.length >= 2) {
    const oneBased = strokeIdx0 + 1;
    const stepIdx = storySteps.findIndex((s) => s.strokes.includes(oneBased));
    if (stepIdx !== -1) {
      return COMPONENT_COLORS[stepIdx % COMPONENT_COLORS.length];
    }
  }
  return defaultColor;
}

export function BrushCanvas({
  paths,
  starts,
  size = 320,
  initialShowGuide = true,
  colorCoded = false,
  storySteps,
  onActiveStrokeChange,
  onPlayWithStory,
  onComplete,
  onStrokeSuccess,
}: BrushCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [completedStrokes, setCompletedStrokes] = useState<Point[][]>([]);
  const [activePoints, setActivePoints] = useState<Point[]>([]);
  const [showGuide, setShowGuide] = useState(initialShowGuide);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [demoStrokeIdx, setDemoStrokeIdx] = useState<number | null>(null);
  const [feedbackPulse, setFeedbackPulse] = useState<'ok' | 'retry' | null>(null);
  const [retryHint, setRetryHint] = useState<string | null>(null);
  const isDrawingRef = useRef(false);
  const demoTimersRef = useRef<number[]>([]);

  const nextStrokeIdx = completedStrokes.length;
  const isFinished = paths.length > 0 && nextStrokeIdx >= paths.length;

  const hasMultiPartStory = Boolean(storySteps && storySteps.length >= 2);
  const effectiveColorCoded = colorCoded && hasMultiPartStory;

  const strokeColors = useMemo(
    () => paths.map((_, idx) => getStrokeColor(idx, storySteps)),
    [paths, storySteps],
  );

  const clearDemoTimers = () => {
    for (const id of demoTimersRef.current) window.clearTimeout(id);
    demoTimersRef.current = [];
  };

  useEffect(() => {
    clearDemoTimers();
    setCompletedStrokes([]);
    setActivePoints([]);
    setIsPlayingDemo(false);
    setDemoStrokeIdx(null);
    setFeedbackPulse(null);
    setRetryHint(null);
  }, [paths]);

  useEffect(() => {
    setShowGuide(initialShowGuide);
  }, [initialShowGuide]);

  useEffect(() => {
    if (isPlayingDemo && demoStrokeIdx !== null) {
      onActiveStrokeChange?.(demoStrokeIdx + 1);
    } else if (!isFinished) {
      onActiveStrokeChange?.(nextStrokeIdx + 1);
    } else {
      onActiveStrokeChange?.(null);
    }
  }, [isPlayingDemo, demoStrokeIdx, nextStrokeIdx, isFinished, onActiveStrokeChange]);

  const toNormalized = useCallback(
    (clientX: number, clientY: number, pressure: number): Point => {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * VIEWBOX,
        y: ((clientY - rect.top) / rect.height) * VIEWBOX,
        t: performance.now(),
        p: pressure > 0 ? pressure : 0.5,
      };
    },
    [],
  );

  const [themeTick, setThemeTick] = useState(0);
  const [canvasSize, setCanvasSize] = useState(() =>
    typeof window !== 'undefined'
      ? Math.min(size, Math.max(230, window.innerWidth - 72))
      : size,
  );

  useEffect(() => {
    const updateSize = () => {
      setCanvasSize(Math.min(size, Math.max(230, window.innerWidth - 72)));
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [size]);

  useEffect(() => {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const bump = () => setThemeTick((t) => t + 1);
    const observer = meta ? new MutationObserver(bump) : null;
    if (meta && observer) observer.observe(meta, { attributes: true, attributeFilter: ['content'] });
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', bump);
    return () => {
      observer?.disconnect();
      mq.removeEventListener('change', bump);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvasSize * dpr;
    canvas.height = canvasSize * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, canvasSize, canvasSize);

    const scale = canvasSize / VIEWBOX;
    const scheme = document.querySelector('meta[name="color-scheme"]')?.getAttribute('content');
    const isDark =
      scheme === 'dark' ||
      (scheme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const defaultInk = isDark ? '#f2ece1' : '#1a1816';

    const drawBrushStroke = (pts: Point[], color: string) => {
      if (pts.length < 2) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = color;
      ctx.shadowColor = isDark ? 'rgba(242,236,225,0.18)' : 'rgba(26,24,22,0.22)';
      ctx.shadowBlur = 2.5;

      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dt = Math.max(1, b.t - a.t);
        const vel = Math.hypot(dx, dy) / dt;
        const baseWidth = 6.2 * scale;
        const velFactor = Math.max(0.42, Math.min(1.25, 1.15 - vel * 0.65));
        const pressureFactor = 0.75 + b.p * 0.5;
        ctx.lineWidth = baseWidth * velFactor * pressureFactor;

        ctx.beginPath();
        ctx.moveTo(a.x * scale, a.y * scale);
        ctx.lineTo(b.x * scale, b.y * scale);
        ctx.stroke();
      }
      ctx.restore();
    };

    completedStrokes.forEach((stroke, idx) => {
      const col = effectiveColorCoded
        ? getStrokeColor(idx, storySteps, defaultInk)
        : defaultInk;
      drawBrushStroke(stroke, col);
    });
    if (activePoints.length > 1) {
      const activeCol = effectiveColorCoded
        ? getStrokeColor(nextStrokeIdx, storySteps, defaultInk)
        : defaultInk;
      drawBrushStroke(activePoints, activeCol);
    }
  }, [completedStrokes, activePoints, canvasSize, effectiveColorCoded, storySteps, nextStrokeIdx, themeTick]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isFinished || isPlayingDemo) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    setRetryHint(null);
    soundEngine.preload();
    void soundEngine.playBrush();
    const pt = toNormalized(e.clientX, e.clientY, e.pressure);
    setActivePoints([pt]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const pt = toNormalized(e.clientX, e.clientY, e.pressure);
    setActivePoints((prev) => [...prev, pt]);
  };

  const finishStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    if (activePoints.length < 2) {
      setActivePoints([]);
      return;
    }

    const firstPt = activePoints[0];
    const lastPt = activePoints[activePoints.length - 1];
    let totalLen = 0;
    for (let i = 1; i < activePoints.length; i++) {
      totalLen += Math.hypot(
        activePoints[i].x - activePoints[i - 1].x,
        activePoints[i].y - activePoints[i - 1].y,
      );
    }

    const targetPath = paths[nextStrokeIdx];
    const metrics = targetPath
      ? sampleSvgPath(targetPath, starts[nextStrokeIdx])
      : null;

    let isValid = true;
    let hint: string | null = null;

    if (metrics) {
      const distStart = Math.hypot(
        firstPt.x - metrics.start[0],
        firstPt.y - metrics.start[1],
      );
      const distEnd = Math.hypot(
        lastPt.x - metrics.end[0],
        lastPt.y - metrics.end[1],
      );
      const minLen = Math.max(5, metrics.length * 0.42);

      if (distStart > 19) {
        isValid = false;
        hint = 'Start closer to the dot';
      } else if (totalLen < minLen) {
        isValid = false;
        hint = 'Stroke too short — follow through';
      } else if (distEnd > 26 && metrics.length > 12) {
        isValid = false;
        hint = 'Check stroke direction & end point';
      }
    }

    if (isValid) {
      const updated = [...completedStrokes, activePoints];
      setCompletedStrokes(updated);
      setActivePoints([]);
      setFeedbackPulse('ok');
      setRetryHint(null);
      onStrokeSuccess?.();
      if (updated.length >= paths.length) {
        onComplete?.();
      }
      setTimeout(() => setFeedbackPulse(null), 350);
    } else {
      setActivePoints([]);
      setFeedbackPulse('retry');
      setRetryHint(hint);
      setTimeout(() => setFeedbackPulse(null), 450);
    }
  };

  const handleReset = () => {
    clearDemoTimers();
    setCompletedStrokes([]);
    setActivePoints([]);
    setIsPlayingDemo(false);
    setDemoStrokeIdx(null);
    setRetryHint(null);
    void soundEngine.playPaper();
  };

  const handleDemo = () => {
    clearDemoTimers();
    setIsPlayingDemo(true);
    setRetryHint(null);
    onPlayWithStory?.();

    paths.forEach((_, idx) => {
      const t = window.setTimeout(() => {
        setDemoStrokeIdx(idx);
        void soundEngine.playBrush();
      }, idx * 450);
      demoTimersRef.current.push(t);
    });

    const endT = window.setTimeout(() => {
      setIsPlayingDemo(false);
      setDemoStrokeIdx(null);
    }, Math.max(900, paths.length * 450 + 250));
    demoTimersRef.current.push(endT);
  };

  const activeColor = effectiveColorCoded
    ? strokeColors[nextStrokeIdx] ?? 'var(--vermilion)'
    : 'var(--vermilion)';

  return (
    <div className="flex flex-col items-center gap-3">
      <motion.div
        animate={
          feedbackPulse === 'retry'
            ? { x: [-5, 5, -4, 4, 0] }
            : feedbackPulse === 'ok'
              ? { scale: [1, 1.015, 1] }
              : {}
        }
        transition={{ duration: 0.28 }}
        className="relative rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] shadow-sm overflow-hidden select-none"
        style={{ width: canvasSize, height: canvasSize }}
      >
        <svg
          viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <line
            x1={VIEWBOX / 2}
            y1={0}
            x2={VIEWBOX / 2}
            y2={VIEWBOX}
            stroke="currentColor"
            strokeOpacity={0.1}
            strokeDasharray="2 2"
            strokeWidth={0.6}
          />
          <line
            x1={0}
            y1={VIEWBOX / 2}
            x2={VIEWBOX}
            y2={VIEWBOX / 2}
            stroke="currentColor"
            strokeOpacity={0.1}
            strokeDasharray="2 2"
            strokeWidth={0.6}
          />

          {showGuide &&
            paths.map((d, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke={effectiveColorCoded ? strokeColors[i] : 'currentColor'}
                strokeOpacity={
                  effectiveColorCoded
                    ? i === nextStrokeIdx
                      ? 0.55
                      : 0.28
                    : i === nextStrokeIdx
                      ? 0.24
                      : 0.09
                }
                strokeWidth={5.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}

          {isPlayingDemo &&
            paths.map((d, i) => (
              <motion.path
                key={`demo-${i}`}
                d={d}
                fill="none"
                stroke={effectiveColorCoded ? strokeColors[i] : 'var(--vermilion)'}
                strokeWidth={5.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.95 }}
                animate={{ pathLength: 1, opacity: 0.95 }}
                transition={{
                  delay: i * 0.45,
                  duration: 0.38,
                  ease: 'easeInOut',
                }}
              />
            ))}

          {showGuide && !isFinished && !isPlayingDemo && starts[nextStrokeIdx] && (
            <g>
              <circle
                cx={starts[nextStrokeIdx][0]}
                cy={starts[nextStrokeIdx][1]}
                r={5.2}
                fill={activeColor}
                fillOpacity={0.22}
              />
              <circle
                cx={starts[nextStrokeIdx][0]}
                cy={starts[nextStrokeIdx][1]}
                r={2.5}
                fill={activeColor}
              />
            </g>
          )}
        </svg>

        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="relative z-10 w-full h-full touch-none cursor-crosshair"
        />

        {retryHint && (
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-full bg-[var(--vermilion)] text-white text-[11px] font-semibold shadow-sm whitespace-nowrap pointer-events-none">
            {retryHint}
          </div>
        )}

        <div className="absolute bottom-2.5 right-3 z-20 text-xs font-medium px-2 py-0.5 rounded-full bg-[var(--elevated)]/90 text-[var(--muted)] pointer-events-none">
          {Math.min(nextStrokeIdx, paths.length)} / {paths.length}
        </div>
      </motion.div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setShowGuide((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[var(--hairline)] bg-[var(--surface)] hover:bg-[var(--elevated)] transition-colors cursor-pointer"
        >
          {showGuide ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showGuide ? 'Hide Guide' : 'Show Guide'}
        </button>
        <button
          type="button"
          onClick={handleDemo}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[var(--hairline)] bg-[var(--surface)] hover:bg-[var(--elevated)] transition-colors cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" />
          {colorCoded ? 'Animate & Tell Story' : 'Animate'}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[var(--hairline)] bg-[var(--surface)] hover:bg-[var(--elevated)] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Clear
        </button>
      </div>
    </div>
  );
}
