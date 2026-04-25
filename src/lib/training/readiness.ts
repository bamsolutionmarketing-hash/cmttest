import type { TopicMastery, ReadinessResult, ModuleDefinition } from '@/types/training';

// ─── Module Definitions ──────────────────────────────────────

export const MODULE_DEFINITIONS: ModuleDefinition[] = [
  {
    id: 'S1', label: 'Market Knowledge & Behavior',
    description: 'TA theory, EMH, behavioral finance, market participants',
    cmt_weight: 20, icon: '📊',
    topics: [
      { id: '1.1', title: 'What is technical analysis', cards: 10, questions: 30 },
      { id: '1.2', title: 'Efficient Market Hypothesis', cards: 8, questions: 25 },
      { id: '1.3', title: 'Behavioral finance', cards: 12, questions: 30 },
      { id: '1.4', title: 'Market participants', cards: 8, questions: 20 },
      { id: '1.5', title: 'Market structure overview', cards: 10, questions: 25 },
    ],
  },
  {
    id: 'S2', label: 'Charts, Trends & Patterns',
    description: 'Candlesticks, Dow Theory, support/resistance, chart patterns',
    cmt_weight: 30, icon: '📈',
    topics: [
      { id: '2.1', title: 'Chart types', cards: 8, questions: 20 },
      { id: '2.2', title: 'Trend theory & Dow Theory', cards: 12, questions: 35 },
      { id: '2.3', title: 'Support, resistance & trendlines', cards: 10, questions: 30 },
      { id: '2.4', title: 'Candlestick patterns', cards: 15, questions: 40 },
      { id: '2.5', title: 'Chart patterns', cards: 12, questions: 35 },
    ],
  },
  {
    id: 'S3', label: 'Indicators & Quant Methods',
    description: 'Moving averages, oscillators, divergence, basic statistics',
    cmt_weight: 17, icon: '📉',
    topics: [
      { id: '3.1', title: 'Moving averages', cards: 10, questions: 25 },
      { id: '3.2', title: 'Momentum oscillators', cards: 12, questions: 30 },
      { id: '3.3', title: 'Divergence & confirmation', cards: 8, questions: 20 },
      { id: '3.4', title: 'Volume analysis', cards: 10, questions: 25 },
      { id: '3.5', title: 'Basic statistics', cards: 8, questions: 20 },
    ],
  },
  {
    id: 'S4', label: 'Risk, Position Sizing & Portfolio',
    description: 'Lot sizing, R:R, drawdown, Kelly criterion, backtesting',
    cmt_weight: 13, icon: '🛡️',
    topics: [
      { id: '4.1', title: 'Position sizing', cards: 10, questions: 30 },
      { id: '4.2', title: 'Risk/Reward & expectancy', cards: 10, questions: 25 },
      { id: '4.3', title: 'Drawdown & recovery math', cards: 8, questions: 25 },
      { id: '4.4', title: 'Portfolio & money management', cards: 10, questions: 20 },
      { id: '4.5', title: 'System testing & backtesting', cards: 8, questions: 20 },
    ],
  },
  {
    id: 'S5', label: 'Global Market Structure',
    description: 'Exchange types, order execution, settlement, instruments, regulation',
    cmt_weight: 10, icon: '🌐',
    topics: [
      { id: '5.1', title: 'Exchange types', cards: 8, questions: 20 },
      { id: '5.2', title: 'Order types & execution', cards: 10, questions: 25 },
      { id: '5.3', title: 'Settlement & clearing', cards: 8, questions: 15 },
      { id: '5.4', title: 'Instruments (CFDs, futures, options)', cards: 10, questions: 25 },
      { id: '5.5', title: 'Global regulation concepts', cards: 8, questions: 15 },
    ],
  },
  {
    id: 'S6', label: 'Ethics & Professional Standards',
    description: 'Code of ethics, market integrity, trader psychology',
    cmt_weight: 10, icon: '⚖️',
    topics: [
      { id: '6.1', title: 'Code of ethics', cards: 8, questions: 15 },
      { id: '6.2', title: 'Market integrity', cards: 10, questions: 20 },
      { id: '6.3', title: 'Professional standards', cards: 8, questions: 15 },
      { id: '6.4', title: 'Trading psychology', cards: 12, questions: 25 },
      { id: '6.5', title: 'Trader ethics', cards: 8, questions: 15 },
    ],
  },
];

// ─── Section Weights ─────────────────────────────────────────

const SECTION_WEIGHTS: Record<string, number> = {
  S1: 0.20,
  S2: 0.30,
  S3: 0.17,
  S4: 0.13,
  S5: 0.10,
  S6: 0.10,
};

// ─── Readiness Calculator ────────────────────────────────────

export function calculateReadinessScore(
  topicMasteries: TopicMastery[]
): ReadinessResult {
  const sectionScores: Record<string, number> = {};

  // Group topics by module
  const bySection: Record<string, TopicMastery[]> = {};
  for (const t of topicMasteries) {
    if (!bySection[t.module_id]) bySection[t.module_id] = [];
    bySection[t.module_id].push(t);
  }

  // Score each section (0–100)
  for (const [sectionId, topics] of Object.entries(bySection)) {
    let sectionTotal = 0;

    for (const topic of topics) {
      let topicScore = 0;

      // Cards completed (20%)
      const cardProgress = topic.cards_total > 0
        ? (topic.cards_completed / topic.cards_total) * 100
        : 0;
      topicScore += cardProgress * 0.20;

      // Best practice score (40%)
      topicScore += topic.best_practice_score * 0.40;

      // Best drill score (25%)
      topicScore += topic.best_drill_score * 0.25;

      // Mastery level (15%)
      topicScore += (topic.mastery_level / 5) * 100 * 0.15;

      // Recency decay: -2% per day after 7 days, max -30%
      if (topic.last_practiced) {
        const daysSince = Math.floor(
          (Date.now() - new Date(topic.last_practiced).getTime()) / 86400000
        );
        if (daysSince > 7) {
          const decay = Math.min(0.3, (daysSince - 7) * 0.02);
          topicScore *= (1 - decay);
        }
      }

      sectionTotal += topicScore;
    }

    sectionScores[sectionId] = topics.length > 0
      ? Math.round(sectionTotal / topics.length)
      : 0;
  }

  // Fill missing sections with 0
  for (const mod of MODULE_DEFINITIONS) {
    if (!(mod.id in sectionScores)) {
      sectionScores[mod.id] = 0;
    }
  }

  // Weighted overall score
  let overall = 0;
  for (const [sectionId, weight] of Object.entries(SECTION_WEIGHTS)) {
    overall += (sectionScores[sectionId] || 0) * weight;
  }
  overall = Math.round(overall);

  // Find weak topics (below 50%)
  const weakTopics = topicMasteries
    .filter(t => {
      const score =
        t.best_practice_score * 0.5 +
        t.best_drill_score * 0.3 +
        (t.cards_total > 0 ? (t.cards_completed / t.cards_total) * 100 : 0) * 0.2;
      return score < 50;
    })
    .map(t => t.topic_id);

  // Recommendation
  let recommendation: string;
  if (overall >= 85) {
    recommendation = 'You are well prepared. Consider taking the Full CMT Simulation.';
  } else if (overall >= 70) {
    recommendation = 'Good progress! Try the Mini CMT Test to identify remaining gaps.';
  } else if (overall >= 50) {
    recommendation = 'Keep training. Focus on your weakest sections before testing.';
  } else {
    recommendation = 'Continue learning. Complete the theory cards for each module first.';
  }

  return {
    overall,
    per_section: sectionScores,
    recommendation,
    ready_for_mini: overall >= 60,
    ready_for_full: overall >= 75,
    weak_topics: weakTopics,
  };
}
