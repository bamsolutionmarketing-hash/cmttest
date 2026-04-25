import type { DrillSession, DrillQuestion, DrillAnswer, DrillResult, DrillQuestionResult } from '@/types/training';
import { loadQuestionBank, filterByTopic, filterBySection } from '@/lib/question-bank';
import { shuffle, buildOptions, generateId } from '@/lib/utils/helpers';
import { getSeenQuestionIds } from '@/lib/local-storage';
import { XP_RULES } from './xp-rules';

const DRILL_COUNT = 20;
const TIME_PER_QUESTION = 15; // seconds

function topicToModule(topicId: string): string {
  return `S${topicId.split('.')[0]}`;
}

// ─── Generate Drill Session ──────────────────────────────────

export function generateDrillSession(topicId: string): DrillSession {
  const bank = loadQuestionBank();
  let pool = filterByTopic(bank, topicId);

  const seenIds = getSeenQuestionIds(topicId);
  const freshPool = pool.filter(q => !seenIds.includes(Number(q.ID)));

  if (freshPool.length >= DRILL_COUNT) {
    pool = freshPool;
  }

  // Fallback: pull from same module if fewer than 20
  if (pool.length < DRILL_COUNT) {
    const moduleId = topicToModule(topicId);
    const moduleQuestions = filterBySection(bank, moduleId);
    
    const freshModuleQuestions = moduleQuestions.filter(q => !seenIds.includes(Number(q.ID)));
    
    const combined = [...pool, ...(freshModuleQuestions.length >= DRILL_COUNT ? freshModuleQuestions : moduleQuestions)];
    pool = combined.filter(
      (q, idx, arr) => arr.findIndex(a => a.ID === q.ID) === idx
    );
  }

  if (pool.length < DRILL_COUNT) {
    throw new Error(
      `Topic "${topicId}" and its module have only ${pool.length} questions. Need ${DRILL_COUNT}.`
    );
  }

  const selected = shuffle(pool).slice(0, DRILL_COUNT);

  const questions: DrillQuestion[] = selected.map((raw, idx) => {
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
      bank_id: parseInt(raw.ID),
    };
  });

  return {
    session_id: generateId(`DRL-${topicId}`),
    topic_id: topicId,
    module_id: topicToModule(topicId),
    questions,
    time_per_question_seconds: TIME_PER_QUESTION,
  };
}

// ─── Grade Drill Session ─────────────────────────────────────

export function gradeDrillSession(
  session: DrillSession,
  userAnswers: DrillAnswer[]
): DrillResult {
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let xp = 0;
  let totalTime = 0;
  const results: DrillQuestionResult[] = [];

  for (const q of session.questions) {
    const entry = userAnswers.find(a => a.question_number === q.question_number);
    const answer = entry?.answer || 'SKIPPED';
    const timeTaken = entry?.time_ms || TIME_PER_QUESTION * 1000;
    const timedOut = timeTaken >= TIME_PER_QUESTION * 1000;
    const isCorrect = answer === q.correct_option;

    totalTime += timeTaken;

    if (isCorrect) {
      score++;
      streak++;
      xp += XP_RULES.DRILL_CORRECT;

      // Speed bonus
      if (timeTaken < XP_RULES.DRILL_SPEED_THRESHOLD_MS) {
        xp += XP_RULES.DRILL_SPEED_BONUS;
      }

      // Streak bonuses (cumulative at milestones)
      if (streak === 3)  xp += XP_RULES.DRILL_STREAK_3;
      if (streak === 5)  xp += XP_RULES.DRILL_STREAK_5;
      if (streak === 10) xp += XP_RULES.DRILL_STREAK_10;

      bestStreak = Math.max(bestStreak, streak);
    } else {
      streak = 0;
    }

    results.push({
      question_number: q.question_number,
      is_correct: isCorrect,
      time_ms: timeTaken,
      timed_out: timedOut,
    });
  }

  return {
    score,
    total: DRILL_COUNT,
    percentage: Math.round((score / DRILL_COUNT) * 100),
    xp_earned: xp,
    best_streak: bestStreak,
    avg_time_seconds: Math.round((totalTime / DRILL_COUNT / 1000) * 10) / 10,
    results,
  };
}
