import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { SrsCard, UserProgress } from '../types/chirami';
import { db } from './firebase';

export function mergeProgress(
  local: UserProgress,
  remote: UserProgress,
): UserProgress {
  const mergedCards: Record<string, SrsCard> = { ...remote.cards };

  for (const [id, localCard] of Object.entries(local.cards)) {
    const remoteCard = mergedCards[id];
    if (!remoteCard) {
      mergedCards[id] = localCard;
      continue;
    }
    if (
      localCard.reps > remoteCard.reps ||
      (localCard.reps === remoteCard.reps &&
        localCard.lastReviewedAt > remoteCard.lastReviewedAt)
    ) {
      mergedCards[id] = localCard;
    }
  }

  let lastStudyDay = remote.lastStudyDay;
  if (local.lastStudyDay && (!lastStudyDay || local.lastStudyDay > lastStudyDay)) {
    lastStudyDay = local.lastStudyDay;
  }

  return {
    version: 1,
    cards: mergedCards,
    streakDays: Math.max(local.streakDays, remote.streakDays),
    lastStudyDay: lastStudyDay ?? null,
    totalStrokesDrawn: Math.max(local.totalStrokesDrawn, remote.totalStrokesDrawn),
  };
}

export async function loadCloudProgress(
  uid: string,
): Promise<UserProgress | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const data = snap.data() as Partial<UserProgress>;
  if (!data || !data.cards) return null;
  return {
    version: 1,
    cards: data.cards,
    streakDays: typeof data.streakDays === 'number' ? data.streakDays : 0,
    lastStudyDay: typeof data.lastStudyDay === 'string' ? data.lastStudyDay : null,
    totalStrokesDrawn:
      typeof data.totalStrokesDrawn === 'number' ? data.totalStrokesDrawn : 0,
  };
}

export async function saveCloudProgress(
  uid: string,
  progress: UserProgress,
): Promise<void> {
  await setDoc(doc(db, 'users', uid), {
    version: 1,
    cards: progress.cards,
    streakDays: progress.streakDays,
    lastStudyDay: progress.lastStudyDay ?? null,
    totalStrokesDrawn: progress.totalStrokesDrawn,
    updatedAt: Date.now(),
  });
}
