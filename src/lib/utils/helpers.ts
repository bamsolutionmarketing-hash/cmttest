/**
 * Fisher-Yates shuffle — returns a new shuffled array, does not mutate input.
 */
export function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Takes a correct answer + up to 3 distractors, shuffles them into A/B/C/D options.
 * Returns the shuffled options array and which letter (A–D) is correct.
 */
export function buildOptions(
  correct: string,
  distractors: string[]
): { options: string[]; correct_option: string } {
  const validDistractors = distractors.filter(d => d && d.trim() !== '');

  // Ensure we have exactly 3 distractors (pad with fallback if needed)
  while (validDistractors.length < 3) {
    validDistractors.push(`Option ${validDistractors.length + 2}`);
  }

  const allOptions = shuffle([correct, ...validDistractors.slice(0, 3)]);
  const labels = ['A', 'B', 'C', 'D'];
  const correctIndex = allOptions.indexOf(correct);

  return {
    options: allOptions,
    correct_option: labels[correctIndex],
  };
}

/**
 * Generate a unique exam/session ID.
 */
export function generateId(prefix: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * Format seconds into HH:MM:SS string.
 */
export function formatTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map(v => String(v).padStart(2, '0'))
    .join(':');
}
