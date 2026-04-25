import { parse } from 'csv-parse/sync';
import fs from 'fs';
import path from 'path';
import type { RawQuestion } from '@/types/exam';

// ─── Singleton cache ─────────────────────────────────────────
let cachedBank: RawQuestion[] | null = null;

/**
 * Load all questions from CSV. Cached after first call.
 */
export function loadQuestionBank(): RawQuestion[] {
  if (cachedBank) return cachedBank;

  const csvPath = path.join(process.cwd(), 'data', 'vfpilot_questions.csv');

  if (!fs.existsSync(csvPath)) {
    throw new Error(
      `Question bank not found at ${csvPath}. ` +
      `Create data/vfpilot_questions.csv with headers: ` +
      `ID,Module,Domain,Exam_Set,CMT_Section,Topic,Question,Correct_Answer,Distractor_1,Distractor_2,Distractor_3,Difficulty,Is_Math,Explanation`
    );
  }

  const fileContent = fs.readFileSync(csvPath, 'utf-8');

  cachedBank = parse(fileContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as RawQuestion[];

  return cachedBank;
}

/**
 * Group questions by a specific CSV column (Domain or CMT_Section).
 */
export function groupQuestions(
  questions: RawQuestion[],
  groupBy: 'CMT_Section' | 'Domain'
): Record<string, RawQuestion[]> {
  const grouped: Record<string, RawQuestion[]> = {};

  for (const q of questions) {
    const key = q[groupBy];
    if (!key) continue;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(q);
  }

  return grouped;
}

/**
 * Filter questions by topic ID (e.g., "2.4").
 */
export function filterByTopic(
  questions: RawQuestion[],
  topicId: string
): RawQuestion[] {
  return questions.filter(q => q.Topic === topicId);
}

/**
 * Filter questions by CMT Section (e.g., "S2").
 */
export function filterBySection(
  questions: RawQuestion[],
  sectionId: string
): RawQuestion[] {
  return questions.filter(q => q.CMT_Section === sectionId);
}

/**
 * Get bank statistics.
 */
export function getBankStats(questions: RawQuestion[]) {
  const domainCounts: Record<string, number> = {};
  const sectionCounts: Record<string, number> = {};
  const topicCounts: Record<string, number> = {};
  const difficultyCounts: Record<string, number> = {};

  for (const q of questions) {
    domainCounts[q.Domain] = (domainCounts[q.Domain] || 0) + 1;
    sectionCounts[q.CMT_Section] = (sectionCounts[q.CMT_Section] || 0) + 1;
    topicCounts[q.Topic] = (topicCounts[q.Topic] || 0) + 1;
    difficultyCounts[q.Difficulty] = (difficultyCounts[q.Difficulty] || 0) + 1;
  }

  return {
    total: questions.length,
    by_domain: domainCounts,
    by_section: sectionCounts,
    by_topic: topicCounts,
    by_difficulty: difficultyCounts,
  };
}

/**
 * Clear cached bank (useful for testing).
 */
export function clearBankCache(): void {
  cachedBank = null;
}
