import { NextResponse } from 'next/server';
import { getTrainingSession, updateTrainingSession, upsertProgress, getTopicProgress, addDailyXp } from '@/lib/local-storage';
import { XP_RULES } from '@/lib/training/xp-rules';

export async function POST(req: Request) {
  try {
    const { session_id, answers } = await req.json();

    if (!session_id || !answers) {
      return NextResponse.json({ error: 'Missing session_id or answers' }, { status: 400 });
    }

    const session = getTrainingSession(session_id);
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }
    if (session.status !== 'in_progress') {
      return NextResponse.json({ error: 'Session already submitted' }, { status: 409 });
    }

    // Grade
    const answerKey = session.answer_key as any[];
    let score = 0;
    const results = answerKey.map((entry: any) => {
      const userAnswer = answers[entry.question_number] || 'SKIPPED';
      const isCorrect = userAnswer === entry.correct_option;
      if (isCorrect) score++;
      return {
        question_number: entry.question_number,
        user_answer: userAnswer,
        correct_option: entry.correct_option,
        correct_answer: entry.correct_answer,
        is_correct: isCorrect,
        explanation: entry.explanation,
      };
    });

    const total = answerKey.length;
    const percentage = Math.round((score / total) * 100);

    // XP
    let xp = score * XP_RULES.PRACTICE_CORRECT;
    if (score === total) xp += XP_RULES.PRACTICE_PERFECT_SCORE;
    else if (score >= 7) xp += XP_RULES.PRACTICE_PASS_BONUS;

    // Daily cap
    const dailyTotal = addDailyXp(session.topic_id, 0);
    const cappedXp = Math.min(xp, XP_RULES.MAX_XP_PER_DAY_PER_TOPIC - dailyTotal);
    const actualXp = Math.max(0, cappedXp);

    // Update session
    updateTrainingSession(session_id, {
      status: 'completed',
      score,
      percentage,
      xp_earned: actualXp,
      completed_at: new Date().toISOString(),
    });

    // Update topic progress
    const existing = getTopicProgress(session.topic_id);
    upsertProgress(session.topic_id, session.module_id, {
      xp: (existing?.xp || 0) + actualXp,
      best_practice_score: Math.max(existing?.best_practice_score || 0, percentage),
      practice_attempts: (existing?.practice_attempts || 0) + 1,
    });

    if (actualXp > 0) addDailyXp(session.topic_id, actualXp);

    return NextResponse.json({
      status: 'completed',
      score,
      total,
      percentage,
      passed: percentage >= 70,
      xp_earned: actualXp,
      results,
    });
  } catch (error: any) {
    console.error('Practice submit error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to submit practice' },
      { status: 500 }
    );
  }
}
