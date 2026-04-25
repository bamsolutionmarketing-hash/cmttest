import { NextResponse } from 'next/server';
import { gradeExam } from '@/lib/exam-engine';
import { getExamSession, updateExamSession } from '@/lib/local-storage';
import type { ExamMode } from '@/types/exam';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { exam_id, answers } = body;

    if (!exam_id || !answers) {
      return NextResponse.json(
        { error: 'Missing exam_id or answers' },
        { status: 400 }
      );
    }

    // Retrieve session
    const session = getExamSession(exam_id);
    if (!session) {
      return NextResponse.json(
        { error: 'Exam session not found' },
        { status: 404 }
      );
    }

    if (session.status !== 'in_progress') {
      return NextResponse.json(
        { error: 'Exam already submitted or expired' },
        { status: 409 }
      );
    }

    // Check time
    const timeExpired = new Date() > new Date(session.expires_at);

    // Grade
    const result = gradeExam(
      session.mode as ExamMode,
      session.answer_key,
      answers
    );

    // Generate certificate token if passed full simulation
    let certificateToken: string | undefined;
    if (result.passed && session.mode === 'full') {
      certificateToken = crypto.randomBytes(16).toString('hex');
    }

    // Update session
    updateExamSession(exam_id, {
      status: 'completed',
      user_answers: answers,
      score: result.score,
      percentage: result.percentage,
      passed: result.passed,
      section_scores: result.section_scores,
      time_expired: timeExpired,
      completed_at: new Date().toISOString(),
      certificate_token: certificateToken,
    });

    // Build response
    const response: any = {
      status: 'completed',
      mode: session.mode,
      score: result.score,
      total_scored: result.total_scored,
      percentage: result.percentage,
      passed: result.passed,
      pass_threshold: 70,
      section_scores: result.section_scores,
      time_expired: timeExpired,
      missed_count: result.missed_questions.length,
      certificate_token: certificateToken,
    };

    // Mini mode: include answer review for learning
    if (session.mode === 'mini') {
      const review: Record<number, any> = {};
      for (const [qNum, entry] of Object.entries(session.answer_key)) {
        const num = parseInt(qNum);
        review[num] = {
          correct_option: entry.correct_option,
          correct_answer: entry.correct_answer,
          user_answer: answers[num] || 'SKIPPED',
          is_correct: answers[num] === entry.correct_option,
        };
      }
      response.review = review;
    }

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Exam submit error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to submit exam' },
      { status: 500 }
    );
  }
}
