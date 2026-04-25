import type { PracticeSession, PracticeQuestion, PracticeResult, PracticeQuestionResult } from '@/types/training';
import { loadQuestionBank, filterByTopic, filterBySection } from '@/lib/question-bank';
import { shuffle, buildOptions, generateId } from '@/lib/utils/helpers';
import { getSeenQuestionIds } from '@/lib/local-storage';
import { XP_RULES } from './xp-rules';

const PRACTICE_COUNT = 10;
const PRACTICE_TIME_SECONDS = 900; // 15 minutes

// ─── Topic to Module mapping ─────────────────────────────────

function topicToModule(topicId: string): string {
  const major = topicId.split('.')[0];
  return `S${major}`;
}

// ─── Generate Practice Session ───────────────────────────────

export function generatePracticeSession(topicId: string): PracticeSession {
  const bank = loadQuestionBank();
  let topicQuestions = filterByTopic(bank, topicId);

  // Filter out previously answered questions for a fresh challenge
  const seenIds = getSeenQuestionIds(topicId);
  const freshTopicQuestions = topicQuestions.filter(q => !seenIds.includes(Number(q.ID)));

  // Only use fresh questions if they can fulfill the practice target
  if (freshTopicQuestions.length >= PRACTICE_COUNT) {
    topicQuestions = freshTopicQuestions;
  }

  // Fallback: if fewer than 10 questions for topic, pull from same module
  if (topicQuestions.length < PRACTICE_COUNT) {
    const moduleId = topicToModule(topicId);
    const moduleQuestions = filterBySection(bank, moduleId);
    
    const freshModuleQuestions = moduleQuestions.filter(q => !seenIds.includes(Number(q.ID)));
    
    // Combine and deduplicate
    const combined = [...topicQuestions, ...(freshModuleQuestions.length >= PRACTICE_COUNT ? freshModuleQuestions : moduleQuestions)];
    topicQuestions = combined.filter(
      (q, idx, arr) => arr.findIndex(a => a.ID === q.ID) === idx
    );
  }

  if (topicQuestions.length < PRACTICE_COUNT) {
    throw new Error(
      `Topic "${topicId}" and its module have only ${topicQuestions.length} questions. ` +
      `Need at least ${PRACTICE_COUNT}.`
    );
  }

  // Balance difficulty: 3 easy, 4 medium, 3 hard
  const shuffled = shuffle(topicQuestions);
  const easy = shuffled.filter(q => q.Difficulty === 'easy');
  const medium = shuffled.filter(q => q.Difficulty === 'medium');
  const hard = shuffled.filter(q => q.Difficulty === 'hard');

  const selected = [
    ...easy.slice(0, 3),
    ...medium.slice(0, 4),
    ...hard.slice(0, 3),
  ];

  // Fill remaining if not enough per difficulty
  while (selected.length < PRACTICE_COUNT) {
    const remaining = shuffled.filter(q => !selected.some(s => s.ID === q.ID));
    if (remaining.length === 0) break;
    selected.push(remaining[0]);
  }

  // Build questions
  const questions: PracticeQuestion[] = shuffle(selected.slice(0, PRACTICE_COUNT)).map((raw, idx) => {
    const { options, correct_option } = buildOptions(
      raw.Correct_Answer,
      [raw.Distractor_1, raw.Distractor_2, raw.Distractor_3]
    );

    return {
      question_number: idx + 1,
      question: raw.Question,
      options,
      correct_option,
      correct_answer: raw.Correct_Answer,
      explanation: raw.Explanation || 'No explanation available.',
      difficulty: raw.Difficulty,
      bank_id: parseInt(raw.ID),
    };
  });

  return {
    session_id: generateId(`PRC-${topicId}`),
    topic_id: topicId,
    module_id: topicToModule(topicId),
    questions,
    time_limit_seconds: PRACTICE_TIME_SECONDS,
  };
}

// ─── Grade Practice Session ──────────────────────────────────

export function gradePracticeSession(
  session: PracticeSession,
  userAnswers: Record<number, string>
): PracticeResult {
  let score = 0;
  const results: PracticeQuestionResult[] = [];

  for (const q of session.questions) {
    const userAnswer = userAnswers[q.question_number] || 'SKIPPED';
    const isCorrect = userAnswer === q.correct_option;
    if (isCorrect) score++;

    results.push({
      question_number: q.question_number,
      question: q.question,
      user_answer: userAnswer,
      correct_option: q.correct_option,
      correct_answer: q.correct_answer,
      is_correct: isCorrect,
      explanation: q.explanation,
    });
  }

  const percentage = Math.round((score / PRACTICE_COUNT) * 100);

  // XP calculation
  let xp = score * XP_RULES.PRACTICE_CORRECT;
  if (score === PRACTICE_COUNT) xp += XP_RULES.PRACTICE_PERFECT_SCORE;
  else if (score >= 7) xp += XP_RULES.PRACTICE_PASS_BONUS;

  return {
    score,
    total: PRACTICE_COUNT,
    percentage,
    passed: percentage >= 70,
    xp_earned: xp,
    results,
  };
}
