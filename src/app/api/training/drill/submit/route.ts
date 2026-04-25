import { NextResponse } from 'next/server';
import { getTrainingSession, updateTrainingSession, upsertProgress, getTopicProgress, addDailyXp } from '@/lib/local-storage';
import { XP_RULES } from '@/lib/training/xp-rules';

export async function POST(req: Request) {
  try {
    const { session_id, answers } = await req.json();
    // answers: [{ question_number, answer, time_ms }]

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

    const answerKey = session.answer_key as any[];
    let score = 0;
    let streak = 0;
    let bestStreak = 0;
    let xp = 0;
    let totalTime = 0;
    const results: any[] = [];

    for (const keyEntry of answerKey) {
      const userEntry = answers.find((a: any) => a.question_number === keyEntry.question_number);
      const answer = userEntry?.answer || 'SKIPPED';
      const timeTaken = userEntry?.time_ms || 15000;
      const timedOut = timeTaken >= 15000;
      const isCorrect = answer === keyEntry.correct_option;

      totalTime += timeTaken;

      if (isCorrect) {
        score++;
        streak++;
        xp += XP_RULES.DRILL_CORRECT;

        if (timeTaken < XP_RULES.DRILL_SPEED_THRESHOLD_MS) {
          xp += XP_RULES.DRILL_SPEED_BONUS;
        }

        if (streak === 3)  xp += XP_RULES.DRILL_STREAK_3;
        if (streak === 5)  xp += XP_RULES.DRILL_STREAK_5;
        if (streak === 10) xp += XP_RULES.DRILL_STREAK_10;

        bestStreak = Math.max(bestStreak, streak);
      } else {
        streak = 0;
      }

      results.push({
        question_number: keyEntry.question_number,
        is_correct: isCorrect,
        time_ms: timeTaken,
        timed_out: timedOut,
      });
    }

    const total = answerKey.length;
    const percentage = Math.round((score / total) * 100);
    const avgTime = Math.round((totalTime / total / 1000) * 10) / 10;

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

    // Update progress
    const existing = getTopicProgress(session.topic_id);
    upsertProgress(session.topic_id, session.module_id, {
      xp: (existing?.xp || 0) + actualXp,
      best_drill_score: Math.max(existing?.best_drill_score || 0, percentage),
      drill_attempts: (existing?.drill_attempts || 0) + 1,
    });

    if (actualXp > 0) addDailyXp(session.topic_id, actualXp);

    return NextResponse.json({
      status: 'completed',
      score,
      total,
      percentage,
      xp_earned: actualXp,
      best_streak: bestStreak,
      avg_time_seconds: avgTime,
      results,
    });
  } catch (error: any) {
    console.error('Drill submit error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to submit drill' },
      { status: 500 }
    );
  }
}
