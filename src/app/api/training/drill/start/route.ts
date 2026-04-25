import { NextResponse } from 'next/server';
import { generateDrillSession } from '@/lib/training/drill-engine';
import { saveTrainingSession } from '@/lib/local-storage';

export async function POST(req: Request) {
  try {
    const { topic_id } = await req.json();

    if (!topic_id) {
      return NextResponse.json({ error: 'Missing topic_id' }, { status: 400 });
    }

    const session = generateDrillSession(topic_id);

    // Store answer key
    saveTrainingSession({
      id: session.session_id,
      user_id: 'local-user',
      type: 'drill',
      topic_id: session.topic_id,
      module_id: session.module_id,
      answer_key: session.questions.map(q => ({
        question_number: q.question_number,
        correct_option: q.correct_option,
        correct_answer: q.correct_answer,
        bank_id: q.bank_id,
      })),
      status: 'in_progress',
      started_at: new Date().toISOString(),
    });

    // Send safe questions
    return NextResponse.json({
      status: 'success',
      session_id: session.session_id,
      topic_id: session.topic_id,
      time_per_question_seconds: session.time_per_question_seconds,
      questions: session.questions.map(q => ({
        question_number: q.question_number,
        question: q.question,
        options: q.options,
      })),
    });
  } catch (error: any) {
    console.error('Drill start error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate drill session' },
      { status: 500 }
    );
  }
}
