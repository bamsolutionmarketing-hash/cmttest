import type {
  ExamMode,
  ExamQuestion,
  AnswerKeyEntry,
  GeneratedExam,
  GradeResult,
  SectionScore,
} from '@/types/exam';
import { getConfig, SECTION_LABELS } from './exam-config';
import { loadQuestionBank, groupQuestions } from './question-bank';
import { shuffle, buildOptions, generateId } from './utils/helpers';

// ============================================================
// GENERATE EXAM
// ============================================================

export function generateExam(mode: ExamMode): GeneratedExam {
  const config = getConfig(mode);
  const bank = loadQuestionBank();
  const grouped = groupQuestions(bank, config.group_by);
  const examId = generateId(`VFP-${mode.toUpperCase()}`);

  const allSelected: ExamQuestion[] = [];
  const answerKey: Record<number, AnswerKeyEntry> = {};
  let questionNumber = 1;

  for (const section of config.sections) {
    const pool = grouped[section.id];

    if (!pool || pool.length < section.question_count) {
      throw new Error(
        `Section "${section.id}" (${section.label}) needs ${section.question_count} ` +
        `questions but bank has ${pool?.length ?? 0}. ` +
        `Add more questions with ${config.group_by}="${section.id}" to the CSV.`
      );
    }

    const shuffledPool = shuffle(pool);
    const selected = shuffledPool.slice(0, section.question_count);
    const scoredCount = section.question_count - section.pilot_count;

    for (let i = 0; i < selected.length; i++) {
      const raw = selected[i];
      const isPilot = i >= scoredCount;

      const { options, correct_option } = buildOptions(
        raw.Correct_Answer,
        [raw.Distractor_1, raw.Distractor_2, raw.Distractor_3]
      );

      allSelected.push({
        question_number: questionNumber,
        question: raw.Question,
        section_id: section.id,
        section_label: section.label,
        bank_id: parseInt(raw.ID),
        options,
        is_pilot: isPilot,
      });

      answerKey[questionNumber] = {
        bank_id: parseInt(raw.ID),
        correct_answer: raw.Correct_Answer,
        correct_option,
        section_id: section.id,
        is_pilot: isPilot,
      };

      questionNumber++;
    }
  }

  // CRITICAL: Shuffle all questions across sections
  const finalQuestions = shuffle(allSelected);

  // Re-number sequentially
  const renumbered = finalQuestions.map((q, idx) => ({
    ...q,
    question_number: idx + 1,
  }));

  // Rebuild answer key with new numbers
  const finalAnswerKey: Record<number, AnswerKeyEntry> = {};
  for (const q of renumbered) {
    const original = Object.values(answerKey).find(k => k.bank_id === q.bank_id);
    if (original) {
      finalAnswerKey[q.question_number] = { ...original };
    }
  }

  // Section distribution
  const distribution: Record<string, number> = {};
  for (const q of renumbered) {
    distribution[q.section_id] = (distribution[q.section_id] || 0) + 1;
  }

  return {
    exam_id: examId,
    mode,
    metadata: {
      total_questions: config.total_questions,
      scored_questions: config.scored_questions,
      pilot_questions: config.pilot_questions,
      time_limit_minutes: config.time_limit_minutes,
      pass_percentage: config.pass_percentage,
      section_distribution: distribution,
      generated_at: new Date().toISOString(),
    },
    questions: renumbered,
    answer_key: finalAnswerKey,
  };
}

// ============================================================
// GRADE EXAM
// ============================================================

export function gradeExam(
  mode: ExamMode,
  answerKey: Record<number, AnswerKeyEntry>,
  userAnswers: Record<number, string>
): GradeResult {
  const config = getConfig(mode);

  // Initialize section scores
  const sectionScores: Record<string, { label: string; correct: number; total: number }> = {};
  for (const s of config.sections) {
    sectionScores[s.id] = { label: s.label, correct: 0, total: 0 };
  }

  let score = 0;
  const missedQuestions: number[] = [];

  for (const [qNumStr, entry] of Object.entries(answerKey)) {
    const qNum = parseInt(qNumStr);

    // Skip pilot questions
    if (entry.is_pilot) continue;

    if (sectionScores[entry.section_id]) {
      sectionScores[entry.section_id].total++;
    }

    const userAnswer = userAnswers[qNum];
    if (userAnswer === entry.correct_option) {
      score++;
      if (sectionScores[entry.section_id]) {
        sectionScores[entry.section_id].correct++;
      }
    } else {
      missedQuestions.push(qNum);
    }
  }

  const percentage = Math.round((score / config.scored_questions) * 10000) / 100;

  // Build final section results
  const sectionResults: Record<string, SectionScore> = {};
  for (const [id, data] of Object.entries(sectionScores)) {
    sectionResults[id] = {
      ...data,
      percentage: data.total > 0
        ? Math.round((data.correct / data.total) * 10000) / 100
        : 0,
    };
  }

  return {
    score,
    total_scored: config.scored_questions,
    percentage,
    passed: percentage >= config.pass_percentage,
    section_scores: sectionResults,
    missed_questions: missedQuestions,
  };
}

// ============================================================
// VERIFY EXAM (debug/test helper)
// ============================================================

export function verifyExam(exam: GeneratedExam): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const config = getConfig(exam.mode);

  // Check total questions
  if (exam.questions.length !== config.total_questions) {
    errors.push(`Expected ${config.total_questions} questions, got ${exam.questions.length}`);
  }

  // Check pilot count
  const pilotCount = exam.questions.filter(q => q.is_pilot).length;
  if (pilotCount !== config.pilot_questions) {
    errors.push(`Expected ${config.pilot_questions} pilots, got ${pilotCount}`);
  }

  // Check section distribution
  for (const section of config.sections) {
    const count = exam.questions.filter(q => q.section_id === section.id).length;
    if (count !== section.question_count) {
      errors.push(`Section ${section.id}: expected ${section.question_count}, got ${count}`);
    }
  }

  // Check answer key completeness
  const keyCount = Object.keys(exam.answer_key).length;
  if (keyCount !== config.total_questions) {
    errors.push(`Answer key has ${keyCount} entries, expected ${config.total_questions}`);
  }

  // Check no duplicate bank_ids
  const bankIds = exam.questions.map(q => q.bank_id);
  const uniqueBankIds = new Set(bankIds);
  if (uniqueBankIds.size !== bankIds.length) {
    errors.push(`Found ${bankIds.length - uniqueBankIds.size} duplicate questions`);
  }

  return { valid: errors.length === 0, errors };
}
