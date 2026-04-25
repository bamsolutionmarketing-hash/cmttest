import { NextResponse } from 'next/server';
import { getExamSessionByToken } from '@/lib/local-storage';

export async function GET(
  req: Request,
  { params }: { params: { token: string } }
) {
  try {
    const { token } = await params;
    const session = getExamSessionByToken(token);

    if (!session || !session.passed) {
      return NextResponse.json(
        { error: 'Invalid or expired certificate token' },
        { status: 404 }
      );
    }

    // Return sanitized data for public verification
    return NextResponse.json({
      id: session.id,
      mode: session.mode,
      percentage: session.percentage,
      passed: session.passed,
      completed_at: session.completed_at,
      section_scores: session.section_scores,
      user_id: session.user_id, // In a real app, this would be the user's name
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Failed to verify certificate' },
      { status: 500 }
    );
  }
}
