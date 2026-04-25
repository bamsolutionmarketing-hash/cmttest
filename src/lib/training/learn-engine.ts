import fs from 'fs';
import path from 'path';
import type { TheoryCard, TopicCards, CardSession, LearnResult } from '@/types/training';
import { shuffle } from '@/lib/utils/helpers';
import { XP_RULES } from './xp-rules';

// ─── Load Theory Cards ──────────────────────────────────────

let cachedCards: Record<string, TopicCards> | null = null;

function loadTheoryCards(): Record<string, TopicCards> {
  if (cachedCards && process.env.NODE_ENV === 'production') return cachedCards;

  const jsonPath = path.join(process.cwd(), 'data', 'training', 'theory-cards.json');

  if (!fs.existsSync(jsonPath)) {
    throw new Error(
      `Theory cards not found at ${jsonPath}. ` +
      `Create data/training/theory-cards.json with the card data.`
    );
  }

  const fileContent = fs.readFileSync(jsonPath, 'utf-8');
  cachedCards = JSON.parse(fileContent);
  return cachedCards!;
}

// ─── Start Session ───────────────────────────────────────────

export function startLearnSession(topicId: string): CardSession {
  const allCards = loadTheoryCards();
  const topicData = allCards[topicId];

  if (!topicData) {
    throw new Error(`No theory cards found for topic "${topicId}"`);
  }

  return {
    topic_id: topicId,
    cards: shuffle(topicData.cards),
    current_index: 0,
    responses: {},
  };
}

// ─── Grade Session ───────────────────────────────────────────

export function gradeLearnSession(session: CardSession): LearnResult {
  const gotIt = Object.values(session.responses).filter(r => r === 'got_it').length;
  const review = Object.values(session.responses).filter(r => r === 'review').length;
  const total = session.cards.length;

  let xp = gotIt * XP_RULES.CARD_MARKED_GOT_IT;
  if (gotIt === total && total > 0) {
    xp += XP_RULES.ALL_CARDS_COMPLETED;
  }

  return {
    total_cards: total,
    got_it_count: gotIt,
    review_count: review,
    xp_earned: xp,
    completion_rate: total > 0 ? Math.round((gotIt / total) * 100) : 0,
  };
}

// ─── Get Topic Card Count ────────────────────────────────────

export function getTopicCardCount(topicId: string): number {
  try {
    const allCards = loadTheoryCards();
    const topicData = allCards[topicId];
    return topicData ? topicData.cards.length : 0;
  } catch {
    return 0;
  }
}

export function clearCardsCache(): void {
  cachedCards = null;
}
