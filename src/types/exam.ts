// ============================================================
// EXAM TYPES
// ============================================================

export type ExamMode = 'mini' | 'full';

export interface SectionConfig {
  id: string;
  label: string;
  question_count: number;
  pilot_count: number;
}

export interface ExamConfig {
  mode: ExamMode;
  total_questions: number;
  scored_questions: number;
  pilot_questions: number;
  time_limit_minutes: number;
  pass_percentage: number;
  group_by: 'CMT_Section' | 'Domain';
  sections: SectionConfig[];
}

export interface RawQuestion {
  ID: string;
  Module: string;
  Domain: string;
  Exam_Set: string;
  CMT_Section: string;
  Topic: string;
  Question: string;
  Correct_Answer: string;
  Distractor_1: string;
  Distractor_2: string;
  Distractor_3: string;
  Difficulty: string;
  Is_Math: string;
  Explanation: string;
}

export interface ExamQuestion {
  question_number: number;
  question: string;
  section_id: string;
  section_label: string;
  bank_id: number;
  options: string[];
  is_pilot: boolean;
}

export interface SafeExamQuestion {
  question_number: number;
  question: string;
  section_id: string;
  section_label: string;
  options: string[];
}

export interface AnswerKeyEntry {
  bank_id: number;
  correct_answer: string;
  correct_option: string;
  section_id: string;
  is_pilot: boolean;
}

export interface GeneratedExam {
  exam_id: string;
  mode: ExamMode;
  metadata: ExamMetadata;
  questions: ExamQuestion[];
  answer_key: Record<number, AnswerKeyEntry>;
}

export interface ExamMetadata {
  total_questions: number;
  scored_questions: number;
  pilot_questions: number;
  time_limit_minutes: number;
  pass_percentage: number;
  section_distribution: Record<string, number>;
  generated_at: string;
}

export interface SectionScore {
  label: string;
  correct: number;
  total: number;
  percentage: number;
}

export interface GradeResult {
  score: number;
  total_scored: number;
  percentage: number;
  passed: boolean;
  section_scores: Record<string, SectionScore>;
  missed_questions: number[];
}

export interface ExamSession {
  id: string;
  user_id: string;
  mode: ExamMode;
  answer_key: Record<number, AnswerKeyEntry>;
  metadata: ExamMetadata;
  user_answers?: Record<number, string>;
  status: 'in_progress' | 'completed' | 'expired' | 'abandoned';
  score?: number;
  percentage?: number;
  passed?: boolean;
  section_scores?: Record<string, SectionScore>;
  time_expired?: boolean;
  started_at: string;
  expires_at: string;
  completed_at?: string;
  certificate_token?: string;
}

export interface ExamStartResponse {
  status: string;
  exam_id: string;
  mode: ExamMode;
  metadata: {
    total_questions: number;
    time_limit_minutes: number;
    sections: Record<string, number>;
  };
  questions: SafeExamQuestion[];
}

export interface ExamSubmitResponse {
  status: string;
  mode: ExamMode;
  score: number;
  total_scored: number;
  percentage: number;
  passed: boolean;
  pass_threshold: number;
  section_scores: Record<string, SectionScore>;
  time_expired: boolean;
  review?: Record<number, {
    correct_option: string;
    correct_answer: string;
    user_answer: string;
    is_correct: boolean;
  }>;
  certificate_token?: string;
}
