// ============================================================
// TRAINING TYPES
// ============================================================

export type MasteryLevel = 0 | 1 | 2 | 3 | 4 | 5;
export type TrainingMode = 'learn' | 'practice' | 'drill';

// ─── Theory Cards ────────────────────────────────────────────

export interface TheoryCard {
  card_id: string;
  front: string;
  back: string;
  key_point: string;
}

export interface TopicCards {
  topic_id: string;
  topic_title: string;
  module_id: string;
  cards: TheoryCard[];
}

export interface CardSession {
  topic_id: string;
  cards: TheoryCard[];
  current_index: number;
  responses: Record<string, 'got_it' | 'review'>;
}

export interface LearnResult {
  total_cards: number;
  got_it_count: number;
  review_count: number;
  xp_earned: number;
  completion_rate: number;
}

// ─── Practice Quiz ───────────────────────────────────────────

export interface PracticeQuestion {
  question_number: number;
  question: string;
  options: string[];
  correct_option: string;
  correct_answer: string;
  explanation: string;
  difficulty: string;
  bank_id: number;
}

export interface PracticeSession {
  session_id: string;
  topic_id: string;
  module_id: string;
  questions: PracticeQuestion[];
  time_limit_seconds: number;
}

export interface PracticeQuestionResult {
  question_number: number;
  question: string;
  user_answer: string;
  correct_option: string;
  correct_answer: string;
  is_correct: boolean;
  explanation: string;
}

export interface PracticeResult {
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  xp_earned: number;
  results: PracticeQuestionResult[];
}

// ─── Drill ───────────────────────────────────────────────────

export interface DrillQuestion {
  question_number: number;
  question: string;
  options: string[];
  correct_option: string;
  correct_answer: string;
  bank_id: number;
}

export interface DrillSession {
  session_id: string;
  topic_id: string;
  module_id: string;
  questions: DrillQuestion[];
  time_per_question_seconds: number;
}

export interface DrillAnswer {
  question_number: number;
  answer: string;
  time_ms: number;
}

export interface DrillQuestionResult {
  question_number: number;
  is_correct: boolean;
  time_ms: number;
  timed_out: boolean;
}

export interface DrillResult {
  score: number;
  total: number;
  percentage: number;
  xp_earned: number;
  best_streak: number;
  avg_time_seconds: number;
  results: DrillQuestionResult[];
}

// ─── Mastery & Progress ──────────────────────────────────────

export interface TopicMastery {
  topic_id: string;
  module_id: string;
  xp: number;
  mastery_level: MasteryLevel;
  best_practice_score: number;
  best_drill_score: number;
  cards_completed: number;
  cards_total: number;
  practice_attempts: number;
  drill_attempts: number;
  last_practiced: string | null;
}

export interface TopicDefinition {
  id: string;
  title: string;
  cards: number;
  questions: number;
}

export interface ModuleDefinition {
  id: string;
  label: string;
  description: string;
  cmt_weight: number;
  icon: string;
  topics: TopicDefinition[];
}

export interface ModuleWithProgress extends ModuleDefinition {
  topics: (TopicDefinition & Partial<TopicMastery>)[];
}

export interface ReadinessResult {
  overall: number;
  per_section: Record<string, number>;
  recommendation: string;
  ready_for_mini: boolean;
  ready_for_full: boolean;
  weak_topics: string[];
}

// ─── Training Session (DB) ───────────────────────────────────

export interface TrainingSession {
  id: string;
  user_id: string;
  type: TrainingMode;
  topic_id: string;
  module_id: string;
  answer_key?: any;
  status: 'in_progress' | 'completed' | 'abandoned';
  score?: number;
  percentage?: number;
  xp_earned?: number;
  started_at: string;
  completed_at?: string;
}
