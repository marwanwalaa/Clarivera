// SM-2 spaced repetition algorithm
export interface SM2Card {
  easinessFactor: number; // default 2.5
  interval: number;       // days until next review
  repetitions: number;
}

// quality: 0-5 (0-2 = fail, 3-5 = pass)
export function sm2Update(card: SM2Card, quality: number): SM2Card & { reviewBy: Date } {
  let { easinessFactor, interval, repetitions } = card;

  if (quality >= 3) {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 6;
    else interval = Math.round(interval * easinessFactor);

    repetitions += 1;
  } else {
    interval = 1;
    repetitions = 0;
  }

  easinessFactor = Math.max(
    1.3,
    easinessFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
  );

  const reviewBy = new Date();
  reviewBy.setDate(reviewBy.getDate() + interval);

  return { easinessFactor, interval, repetitions, reviewBy };
}

export function extractConceptsFromSummary(_summary: string, keyConcepts: string[]): string[] {
  return keyConcepts.slice(0, 5);
}

export function isDueForReview(reviewBy: string): boolean {
  return new Date(reviewBy) <= new Date();
}
