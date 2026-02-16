export interface ReviewResult {
  nextReview: Date;
  interval: number;
  repetitions: number;
  easeFactor: number;
}

/**
 * Calculates the next review schedule using the SM-2 algorithm.
 * @param quality 0-5 rating (0=Blackout, 1=Wrong, 2=Hard/Wrong, 3=Hard/Pass, 4=Good, 5=Easy)
 * @param repetitions Number of successful repetitions in a row
 * @param easeFactor Easiness factor (minimum 1.3)
 * @param interval Current interval in days
 */
export function calculateNextReview(
  quality: number,
  repetitions: number,
  easeFactor: number,
  interval: number
): ReviewResult {
  let nextRepetitions = repetitions;
  let nextEaseFactor = easeFactor;
  let nextInterval = interval;

  if (quality >= 3) {
    // Correct response
    if (repetitions === 0) {
      nextInterval = 1;
    } else if (repetitions === 1) {
      nextInterval = 6;
    } else {
      nextInterval = Math.round(interval * easeFactor);
    }
    nextRepetitions += 1;
  } else {
    // Incorrect response
    nextRepetitions = 0;
    nextInterval = 1;
  }

  // Update Ease Factor
  nextEaseFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (nextEaseFactor < 1.3) nextEaseFactor = 1.3;

  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + nextInterval);
  nextReview.setHours(0, 0, 0, 0); // Normalize to midnight

  return {
    nextReview,
    interval: nextInterval,
    repetitions: nextRepetitions,
    easeFactor: nextEaseFactor,
  };
}
