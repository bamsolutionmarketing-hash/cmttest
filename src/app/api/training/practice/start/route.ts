import { NextResponse } from 'next/server';
import { generatePracticeSession } from '@/lib/training/practice-engine';
import { saveTrainingSession } from '@/lib/local-storage';

export async function POST(req: Request) {
  try {
    const { topic_id } = await req.json();

    if (!topic_id) {
      return NextResponse.json({ error: 'Missing topic_id' }, { status: 400 });
    }

    const session = generatePracticeSession(topic_id);

    // Store answer key server-side
    saveTrainingSession({
      id: session.session_id,
      user_id: 'local-user',
      type: 'practice',
      topic_id: session.topic_id,
      module_id: session.module_id,
      answer_key: session.questions.map(q => ({
        question_number: q.question_number,
        correct_option: q.correct_option,
        correct_answer: q.correct_answer,
        explanation: q.explanation,
        bank_id: q.bank_id,
      })),
      status: 'in_progress',
      started_at: new Date().toISOString(),
    });

    // Send safe questions — no answers
    return NextResponse.json({
      status: 'success',
      session_id: session.session_id,
      topic_id: session.topic_id,
      time_limit_seconds: session.time_limit_seconds,
      questions: session.questions.map(q => ({
        question_number: q.question_number,
        question: q.question,
        options: q.options,
        difficulty: q.difficulty,
      })),
    });
  } catch (error: any) {
    console.error('Practice start error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate practice session' },
      { status: 500 }
    );
  }
}
