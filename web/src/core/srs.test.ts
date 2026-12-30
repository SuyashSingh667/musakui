import { describe, expect, it } from 'vitest';
import {
  createCard,
  createInitialProgress,
  getDueQueue,
  getEligibleReviewKanji,
  getLearnedCount,
  markQuizReviewed,
  pickReviewQuizBatch,
  scheduleCard,
  updateStreak,
} from './srs';
import type { KanjiEntry } from '../types/chirami';

const mockKanji = (c: string): KanjiEntry => ({
  c,
  level: 'N5',
  on: [],
  kun: [],
  meanings: { en: [c] },
  strokeCount: 4,
  paths: [],
  starts: [],
  parts: [],
});

describe('SRS scheduler', () => {
  it('advances intervals on good/easy and resets on again', () => {
    const t0 = 1_700_000_000_000;
    let card = createCard('日', t0);

    card = scheduleCard(card, 'good', t0);
    expect(card.reps).toBe(1);
    expect(card.intervalDays).toBe(1);

    card = scheduleCard(card, 'good', t0);
    expect(card.reps).toBe(2);
    expect(card.intervalDays).toBe(6);

    card = scheduleCard(card, 'again', t0);
    expect(card.reps).toBe(0);
    expect(card.lapses).toBe(1);
    expect(card.dueAt).toBe(t0 + 10 * 60 * 1000);
  });

  it('increments streak on consecutive days and resets after gap', () => {
    const day1 = new Date(2026, 11, 28, 10, 0, 0);
    const day2 = new Date(2026, 11, 29, 12, 0, 0);
    const day4 = new Date(2026, 11, 31, 9, 0, 0);

    let p = createInitialProgress();
    p = updateStreak(p, day1);
    expect(p.streakDays).toBe(1);

    p = updateStreak(p, day2);
    expect(p.streakDays).toBe(2);

    // Same day does not double-increment
    p = updateStreak(p, day2);
    expect(p.streakDays).toBe(2);

    // Gap resets to 1
    p = updateStreak(p, day4);
    expect(p.streakDays).toBe(1);
  });

  it('builds due queue prioritizing due cards before introducing new ones', () => {
    const t0 = 1_700_000_000_000;
    const p = createInitialProgress();
    p.cards['本'] = { ...createCard('本', t0), reps: 1, dueAt: t0 - 1000 };

    const list = [mockKanji('日'), mockKanji('一'), mockKanji('本'), mockKanji('人')];
    const queue = getDueQueue(p, list, t0, 3);

    expect(queue.map((k) => k.c)).toEqual(['本', '日', '一']);
    expect(getLearnedCount(p)).toBe(1);
  });

  it('hides newly learned and reviewed kanji for 1 day and caps random quiz batch at 10', () => {
    const t0 = 1_700_000_000_000;
    const dayMs = 24 * 60 * 60 * 1000;
    const chars = ['日', '一', '国', '人', '年', '大', '十', '二', '本', '中', '長', '出'];
    const list = chars.map(mockKanji);
    const p = createInitialProgress();
    for (const c of chars) {
      p.cards[c] = scheduleCard(createCard(c, t0), 'good', t0);
    }

    // Newly learned cards should not appear immediately
    expect(getEligibleReviewKanji(p, list, t0 + 1000)).toHaveLength(0);

    // After 1 day, all 12 become eligible, and random batch caps at 10
    const eligible = getEligibleReviewKanji(p, list, t0 + dayMs + 1);
    expect(eligible).toHaveLength(12);

    const batch = pickReviewQuizBatch(eligible, 10);
    expect(batch).toHaveLength(10);

    // If fewer than 10 eligible, returns all of them
    expect(pickReviewQuizBatch(eligible.slice(0, 6), 10)).toHaveLength(6);

    // Mark reviewed at t1: hidden again for 1 day
    const t1 = t0 + dayMs + 1;
    for (const c of chars) {
      p.cards[c] = markQuizReviewed(p.cards[c], 'good', t1);
    }
    expect(getEligibleReviewKanji(p, list, t1 + 1000)).toHaveLength(0);
    expect(getEligibleReviewKanji(p, list, t1 + dayMs + 1)).toHaveLength(12);
  });
});
