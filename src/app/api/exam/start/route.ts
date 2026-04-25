import { NextResponse } from 'next/server';
import { generateExam } from '@/lib/exam-engine';
import { saveExamSession, getActiveExam } from '@/lib/local-storage';
import type { ExamMode } from '@/types/exam';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const mode: ExamMode = body.mode === 'full' ? 'full' : 'mini';

    // Check for active exam
    const active = getActiveExam();
    if (active) {
      return NextResponse.json(
        { error: 'You have an active exam in progress', exam_id: active.id },
        { status: 409 }
      );
    }

    // Generate exam
    const exam = generateExam(mode);

    // Store session with answer key
    saveExamSession({
      id: exam.exam_id,
      user_id: 'local-user',
      mode: exam.mode,
      answer_key: exam.answer_key,
      metadata: exam.metadata,
      status: 'in_progress',
      started_at: new Date().toISOString(),
      expires_at: new Date(
        Date.now() + exam.metadata.time_limit_minutes * 60 * 1000
      ).toISOString(),
    });

    // Strip sensitive data before sending to frontend
    const safeQuestions = exam.questions.map(q => ({
      question_number: q.question_number,
      question: q.question,
      section_id: q.section_id,
      section_label: q.section_label,
      options: q.options,
    }));

    return NextResponse.json({
      status: 'success',
      exam_id: exam.exam_id,
      mode: exam.mode,
      metadata: {
        total_questions: exam.metadata.total_questions,
        time_limit_minutes: exam.metadata.time_limit_minutes,
        sections: exam.metadata.section_distribution,
      },
      questions: safeQuestions,
    });
  } catch (error: any) {
    console.error('Exam start error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate exam' },
      { status: 500 }
    );
  }
}
