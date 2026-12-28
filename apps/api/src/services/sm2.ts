import type { FlashcardRating } from '@studyos/shared';

export interface Sm2State {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
}

export interface Sm2Result extends Sm2State {
  nextReviewAt: Date;
}

/**
 * SM-2 inspired spaced repetition scheduler.
 * rating: 1 = Again, 2 = Hard, 3 = Good, 4 = Easy
 */
export function calculateNextReview(state: Sm2State, rating: FlashcardRating): Sm2Result {
  let { easeFactor, intervalDays, repetitions } = state;

  if (rating === 1) {
    repetitions = 0;
    intervalDays = 1;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
  } else {
    if (repetitions === 0) {
      intervalDays = rating === 4 ? 4 : 1;
    } else if (repetitions === 1) {
      intervalDays = rating === 4 ? 8 : 6;
    } else {
      const multiplier = rating === 2 ? 1.2 : rating === 4 ? easeFactor * 1.3 : easeFactor;
      intervalDays = Math.max(1, Math.round(intervalDays * multiplier));
    }
    repetitions += 1;
    const delta = 0.1 - (4 - rating) * (0.08 + (4 - rating) * 0.02);
    easeFactor = Math.max(1.3, Number((easeFactor + delta).toFixed(2)));
  }

  const nextReviewAt = new Date(Date.now() + intervalDays * 24 * 60 * 60 * 1000);
  return { easeFactor, intervalDays, repetitions, nextReviewAt };
}
