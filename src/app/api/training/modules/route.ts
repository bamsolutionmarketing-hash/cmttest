import { NextResponse } from 'next/server';
import { MODULE_DEFINITIONS } from '@/lib/training/readiness';
import { getAllProgress } from '@/lib/local-storage';

export async function GET() {
  try {
    const progress = getAllProgress();

    const modules = MODULE_DEFINITIONS.map(mod => ({
      ...mod,
      topics: mod.topics.map(topic => {
        const p = progress.find(pr => pr.topic_id === topic.id);
        return {
          ...topic,
          xp: p?.xp || 0,
          mastery_level: p?.mastery_level || 0,
          cards_completed: p?.cards_completed || 0,
          best_practice_score: p?.best_practice_score || 0,
          best_drill_score: p?.best_drill_score || 0,
          practice_attempts: p?.practice_attempts || 0,
          drill_attempts: p?.drill_attempts || 0,
          last_practiced: p?.last_practiced || null,
        };
      }),
    }));

    return NextResponse.json({ modules });
  } catch (error: any) {
    console.error('Modules error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to load modules' },
      { status: 500 }
    );
  }
}
