import { NextResponse } from 'next/server';
import { gradeLearnSession } from '@/lib/training/learn-engine';
import { upsertProgress, getTopicProgress, addDailyXp } from '@/lib/local-storage';
import { XP_RULES } from '@/lib/training/xp-rules';
import type { CardSession } from '@/types/training';

export async function POST(req: Request) {
  try {
    const { topic_id, responses, cards } = await req.json();

    if (!topic_id || !responses) {
      return NextResponse.json({ error: 'Missing topic_id or responses' }, { status: 400 });
    }

    // Grade
    const session: CardSession = {
      topic_id,
      cards: cards || [],
      current_index: 0,
      responses,
    };
    const result = gradeLearnSession(session);

    // Check daily XP cap
    const dailyTotal = addDailyXp(topic_id, 0);
    const cappedXp = Math.min(
      result.xp_earned,
      XP_RULES.MAX_XP_PER_DAY_PER_TOPIC - dailyTotal
    );
    const actualXp = Math.max(0, cappedXp);

    // Update progress
    const existing = getTopicProgress(topic_id);
    const moduleId = `S${topic_id.split('.')[0]}`;
    const newXp = (existing?.xp || 0) + actualXp;
    const newCardsCompleted = Math.max(
      existing?.cards_completed || 0,
      result.got_it_count
    );

    upsertProgress(topic_id, moduleId, {
      xp: newXp,
      cards_completed: newCardsCompleted,
      cards_total: result.total_cards,
    });

    if (actualXp > 0) addDailyXp(topic_id, actualXp);

    return NextResponse.json({
      status: 'completed',
      ...result,
      xp_earned: actualXp,
      xp_capped: actualXp < result.xp_earned,
    });
  } catch (error: any) {
    console.error('Learn complete error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to complete learn session' },
      { status: 500 }
    );
  }
}
