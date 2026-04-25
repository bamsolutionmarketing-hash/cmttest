import type { ExamConfig, ExamMode } from '@/types/exam';

// ─── MINI CMT TEST ───────────────────────────────────────────
export const MINI_CONFIG: ExamConfig = {
  mode: 'mini',
  total_questions: 60,
  scored_questions: 60,
  pilot_questions: 0,
  time_limit_minutes: 90,
  pass_percentage: 70,
  group_by: 'CMT_Section',
  sections: [
    { id: 'S1', label: 'Market Knowledge & Behavior',      question_count: 12, pilot_count: 0 },
    { id: 'S2', label: 'Charts, Trends & Patterns',        question_count: 18, pilot_count: 0 },
    { id: 'S3', label: 'Indicators & Quant Methods',       question_count: 10, pilot_count: 0 },
    { id: 'S4', label: 'Risk, Position Sizing & Portfolio', question_count: 8,  pilot_count: 0 },
    { id: 'S5', label: 'Global Market Structure',           question_count: 6,  pilot_count: 0 },
    { id: 'S6', label: 'Ethics & Professional Standards',   question_count: 6,  pilot_count: 0 },
  ],
};

// ─── FULL CMT SIMULATION ─────────────────────────────────────
export const FULL_CONFIG: ExamConfig = {
  mode: 'full',
  total_questions: 132,
  scored_questions: 120,
  pilot_questions: 12,
  time_limit_minutes: 120,
  pass_percentage: 70,
  group_by: 'Domain',
  sections: [
    { id: 'A', label: 'Market Mechanics',     question_count: 30, pilot_count: 3 },
    { id: 'B', label: 'Technical Literacy',   question_count: 40, pilot_count: 3 },
    { id: 'C', label: 'Risk Mathematics',     question_count: 46, pilot_count: 3 },
    { id: 'D', label: 'Professional Conduct', question_count: 16, pilot_count: 3 },
  ],
};

export function getConfig(mode: ExamMode): ExamConfig {
  return mode === 'mini' ? MINI_CONFIG : FULL_CONFIG;
}

// ─── SECTION LABELS ──────────────────────────────────────────
export const SECTION_LABELS: Record<string, string> = {
  // Mini sections
  S1: 'Market Knowledge & Behavior',
  S2: 'Charts, Trends & Patterns',
  S3: 'Indicators & Quant Methods',
  S4: 'Risk, Position Sizing & Portfolio',
  S5: 'Global Market Structure',
  S6: 'Ethics & Professional Standards',
  // Full domains
  A: 'Market Mechanics',
  B: 'Technical Literacy',
  C: 'Risk Mathematics',
  D: 'Professional Conduct',
};
