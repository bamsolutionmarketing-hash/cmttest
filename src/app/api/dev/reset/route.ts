import { NextResponse } from 'next/server';
import { resetAllData } from '@/lib/local-storage';

export async function DELETE() {
  try {
    resetAllData();
    return NextResponse.json({
      status: 'reset',
      message: 'All exam sessions, training progress, and XP data cleared.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
