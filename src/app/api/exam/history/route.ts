import { NextResponse } from 'next/server';
import { getExamHistory } from '@/lib/local-storage';

export async function GET() {
  try {
    const history = getExamHistory();

    const formatted = history.map(s => ({
      exam_id: s.id,
      mode: s.mode,
      score: s.score,
      percentage: s.percentage,
      passed: s.passed,
      section_scores: s.section_scores,
      time_expired: s.time_expired,
      started_at: s.started_at,
      completed_at: s.completed_at,
      total_questions: s.metadata?.total_questions,
      scored_questions: s.metadata?.scored_questions,
    }));

    return NextResponse.json({ history: formatted });
  } catch (error: any) {
    console.error('History error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
