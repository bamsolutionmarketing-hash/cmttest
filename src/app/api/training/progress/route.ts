import { NextResponse } from 'next/server';
import { getAllProgress } from '@/lib/local-storage';
import { calculateReadinessScore, MODULE_DEFINITIONS } from '@/lib/training/readiness';
import { getTopicCardCount } from '@/lib/training/learn-engine';

export async function GET() {
  try {
    const rawProgress = getAllProgress();

    // Enrich with cards_total from theory cards JSON
    const enriched = rawProgress.map(p => ({
      ...p,
      cards_total: p.cards_total || getTopicCardCount(p.topic_id),
    }));

    // Fill missing topics with zeros
    const allTopicIds = MODULE_DEFINITIONS.flatMap(m =>
      m.topics.map(t => ({ topic_id: t.id, module_id: m.id, cards_total: t.cards }))
    );

    const fullProgress = allTopicIds.map(({ topic_id, module_id, cards_total }) => {
      const existing = enriched.find(p => p.topic_id === topic_id);
      return existing || {
        topic_id,
        module_id,
        xp: 0,
        mastery_level: 0 as const,
        cards_completed: 0,
        cards_total,
        best_practice_score: 0,
        best_drill_score: 0,
        practice_attempts: 0,
        drill_attempts: 0,
        last_practiced: null,
      };
    });

    const readiness = calculateReadinessScore(fullProgress);

    return NextResponse.json({
      readiness,
      progress: fullProgress,
    });
  } catch (error: any) {
    console.error('Progress error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to load progress' },
      { status: 500 }
    );
  }
}
