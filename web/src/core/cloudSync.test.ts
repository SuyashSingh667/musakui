import { describe, it, expect } from 'vitest';
import { mergeProgress } from './cloudSync';
import { createCard, createInitialProgress } from './srs';

describe('mergeProgress', () => {
  it('merges local and remote cards keeping higher reps and latest stats', () => {
    const local = {
      ...createInitialProgress(),
      streakDays: 3,
      lastStudyDay: '2026-12-29',
      totalStrokesDrawn: 40,
      cards: {
        日: { ...createCard('日'), reps: 2, lastReviewedAt: 200 },
        一: { ...createCard('一'), reps: 1, lastReviewedAt: 100 },
      },
    };
    const remote = {
      ...createInitialProgress(),
      streakDays: 5,
      lastStudyDay: '2026-12-30',
      totalStrokesDrawn: 25,
      cards: {
        日: { ...createCard('日'), reps: 4, lastReviewedAt: 300 },
        木: { ...createCard('木'), reps: 1, lastReviewedAt: 150 },
      },
    };

    const merged = mergeProgress(local, remote);
    expect(merged.cards['日'].reps).toBe(4);
    expect(merged.cards['一'].reps).toBe(1);
    expect(merged.cards['木'].reps).toBe(1);
    expect(merged.streakDays).toBe(5);
    expect(merged.lastStudyDay).toBe('2026-12-30');
    expect(merged.totalStrokesDrawn).toBe(40);
  });
});
