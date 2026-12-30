import type { GradeRating, KanjiEntry, SrsCard, UserProgress } from '../types/chirami';

const STORAGE_KEY = 'chirami_progress_v1';
const DAY_MS = 24 * 60 * 60 * 1000;

export function localDayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createInitialProgress(): UserProgress {
  return {
    version: 1,
    cards: {},
    streakDays: 0,
    lastStudyDay: null,
    totalStrokesDrawn: 0,
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    if (parsed.version !== 1 || !parsed.cards) return createInitialProgress();
    return {
      version: 1,
      cards: parsed.cards,
      streakDays: parsed.streakDays ?? 0,
      lastStudyDay: parsed.lastStudyDay ?? null,
      totalStrokesDrawn: parsed.totalStrokesDrawn ?? 0,
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota/storage errors in restricted contexts
  }
}

export function createCard(id: string, now = Date.now()): SrsCard {
  return {
    id,
    reps: 0,
    intervalDays: 0,
    ease: 2.5,
    dueAt: now,
    lastReviewedAt: 0,
    lapses: 0,
  };
}

export function scheduleCard(
  card: SrsCard,
  rating: GradeRating,
  now = Date.now(),
): SrsCard {
  let { reps, intervalDays, ease, lapses } = card;

  if (rating === 'again') {
    reps = 0;
    intervalDays = 0;
    ease = Math.max(1.3, ease - 0.2);
    lapses += 1;
    return {
      ...card,
      reps,
      intervalDays,
      ease,
      lapses,
      lastReviewedAt: now,
      dueAt: now + 10 * 60 * 1000, // 10 minutes
    };
  }

  if (reps === 0) {
    intervalDays = rating === 'hard' ? 1 : rating === 'good' ? 1 : 3;
  } else if (reps === 1) {
    intervalDays = rating === 'hard' ? 2 : rating === 'good' ? 6 : 8;
  } else {
    const mult = rating === 'hard' ? 1.2 : rating === 'good' ? ease : ease * 1.3;
    intervalDays = Math.max(1, Math.round(intervalDays * mult));
  }

  if (rating === 'hard') ease = Math.max(1.3, ease - 0.15);
  if (rating === 'easy') ease = Math.min(3.0, ease + 0.15);

  return {
    ...card,
    reps: reps + 1,
    intervalDays,
    ease,
    lapses,
    lastReviewedAt: now,
    dueAt: now + intervalDays * DAY_MS,
    nextQuizAt: card.nextQuizAt ?? now + DAY_MS,
  };
}

export function updateStreak(progress: UserProgress, now = new Date()): UserProgress {
  const today = localDayKey(now);
  if (progress.lastStudyDay === today) {
    return progress;
  }

  const yesterday = new Date(now.getTime() - DAY_MS);
  const yesterdayKey = localDayKey(yesterday);

  const streakDays =
    progress.lastStudyDay === yesterdayKey ? progress.streakDays + 1 : 1;

  return {
    ...progress,
    streakDays,
    lastStudyDay: today,
  };
}

export function getDueQueue(
  progress: UserProgress,
  allKanji: KanjiEntry[],
  now = Date.now(),
  newBatchSize = 5,
): KanjiEntry[] {
  const dueChars = new Set(
    Object.values(progress.cards)
      .filter((c) => c.dueAt <= now)
      .sort((a, b) => a.dueAt - b.dueAt)
      .map((c) => c.id),
  );

  const byChar = new Map(allKanji.map((k) => [k.c, k]));
  const dueItems: KanjiEntry[] = [];
  for (const ch of dueChars) {
    const entry = byChar.get(ch);
    if (entry) dueItems.push(entry);
  }

  if (dueItems.length >= newBatchSize) {
    return dueItems;
  }

  const newItems: KanjiEntry[] = [];
  for (const entry of allKanji) {
    if (!progress.cards[entry.c]) {
      newItems.push(entry);
      if (dueItems.length + newItems.length >= newBatchSize) break;
    }
  }

  return [...dueItems, ...newItems];
}

export function getLearnedCount(progress: UserProgress): number {
  return Object.values(progress.cards).filter((c) => c.reps >= 1).length;
}

export function getEligibleReviewKanji(
  progress: UserProgress,
  allKanji: KanjiEntry[],
  now = Date.now(),
): KanjiEntry[] {
  const byChar = new Map(allKanji.map((k) => [k.c, k]));
  const eligible: KanjiEntry[] = [];
  for (const card of Object.values(progress.cards)) {
    if (card.reps < 1 || card.id.startsWith('kana:')) continue;
    const readyAt = card.nextQuizAt ?? card.lastReviewedAt + DAY_MS;
    if (readyAt > now) continue;
    const entry = byChar.get(card.id);
    if (entry) eligible.push(entry);
  }
  return eligible;
}

export function pickReviewQuizBatch(
  eligible: KanjiEntry[],
  maxCount = 10,
  rng: () => number = Math.random,
): KanjiEntry[] {
  if (eligible.length <= maxCount) return [...eligible];
  const copy = [...eligible];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, maxCount);
}

export function markQuizReviewed(
  card: SrsCard,
  rating: GradeRating,
  now = Date.now(),
): SrsCard {
  const updated = scheduleCard(card, rating, now);
  return {
    ...updated,
    nextQuizAt: now + DAY_MS,
  };
}
