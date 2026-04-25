export const XP_RULES = {
  // LEARN mode
  CARD_MARKED_GOT_IT: 5,
  CARD_MARKED_REVIEW: 0,
  ALL_CARDS_COMPLETED: 15,

  // PRACTICE mode (10-question quiz)
  PRACTICE_CORRECT: 10,
  PRACTICE_WRONG: 0,
  PRACTICE_PERFECT_SCORE: 30,
  PRACTICE_PASS_BONUS: 15,

  // DRILL mode (rapid-fire 20 questions)
  DRILL_CORRECT: 5,
  DRILL_WRONG: 0,
  DRILL_STREAK_3: 3,
  DRILL_STREAK_5: 8,
  DRILL_STREAK_10: 20,
  DRILL_SPEED_BONUS: 2,
  DRILL_SPEED_THRESHOLD_MS: 5000,

  // Limits
  MAX_XP_PER_DAY_PER_TOPIC: 100,
} as const;

// ─── Mastery Thresholds ──────────────────────────────────────

export const MASTERY_THRESHOLDS = [
  { level: 0, xp: 0,   label: 'Not started', color: 'gray' },
  { level: 1, xp: 25,  label: 'Beginner',    color: 'red' },
  { level: 2, xp: 75,  label: 'Familiar',    color: 'orange' },
  { level: 3, xp: 150, label: 'Competent',   color: 'yellow' },
  { level: 4, xp: 300, label: 'Proficient',  color: 'green' },
  { level: 5, xp: 500, label: 'Mastered',    color: 'blue' },
] as const;

export function getMasteryLevel(xp: number): 0 | 1 | 2 | 3 | 4 | 5 {
  if (xp >= 500) return 5;
  if (xp >= 300) return 4;
  if (xp >= 150) return 3;
  if (xp >= 75)  return 2;
  if (xp >= 25)  return 1;
  return 0;
}

export function getMasteryInfo(xp: number) {
  const level = getMasteryLevel(xp);
  const current = MASTERY_THRESHOLDS[level];
  const next = level < 5 ? MASTERY_THRESHOLDS[level + 1] : null;
  const xpToNext = next ? next.xp - xp : 0;
  const progressToNext = next
    ? ((xp - current.xp) / (next.xp - current.xp)) * 100
    : 100;

  return {
    level,
    label: current.label,
    color: current.color,
    xp,
    xp_to_next: xpToNext,
    progress_to_next: Math.min(100, Math.max(0, progressToNext)),
  };
}
