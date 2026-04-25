import { NextResponse } from 'next/server';
import { startLearnSession } from '@/lib/training/learn-engine';

export async function POST(req: Request) {
  try {
    const { topic_id } = await req.json();

    if (!topic_id) {
      return NextResponse.json({ error: 'Missing topic_id' }, { status: 400 });
    }

    const session = startLearnSession(topic_id);

    return NextResponse.json({
      status: 'success',
      topic_id: session.topic_id,
      total_cards: session.cards.length,
      cards: session.cards.map(c => ({
        card_id: c.card_id,
        front: c.front,
        back: c.back,
        key_point: c.key_point,
      })),
    });
  } catch (error: any) {
    console.error('Learn start error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to start learn session' },
      { status: 500 }
    );
  }
}
