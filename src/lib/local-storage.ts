/**
 * Local JSON-file storage — replaces Supabase during development.
 * Swap this for Supabase client when ready to deploy.
 */
import fs from 'fs';
import path from 'path';
import type { ExamSession } from '@/types/exam';
import type { TopicMastery, TrainingSession } from '@/types/training';
import { getMasteryLevel } from '@/lib/training/xp-rules';

const DATA_DIR = path.join(process.cwd(), 'data', '.local-db');
const USER_ID = 'local-user';

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJson<T>(filename: string): T[] {
  ensureDir();
  const filepath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filepath)) return [];
  try {
    return JSON.parse(fs.readFileSync(filepath, 'utf-8'));
  } catch {
    return [];
  }
}

function writeJson<T>(filename: string, data: T[]) {
  ensureDir();
  const filepath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf-8');
}

// ============================================================
// EXAM SESSIONS
// ============================================================

const EXAM_FILE = 'exam_sessions.json';

export function saveExamSession(session: ExamSession) {
  const sessions = readJson<ExamSession>(EXAM_FILE);
  sessions.push(session);
  writeJson(EXAM_FILE, sessions);
}

export function getExamSession(examId: string): ExamSession | null {
  const sessions = readJson<ExamSession>(EXAM_FILE);
  return sessions.find(s => s.id === examId) || null;
}

export function updateExamSession(examId: string, updates: Partial<ExamSession>) {
  const sessions = readJson<ExamSession>(EXAM_FILE);
  const idx = sessions.findIndex(s => s.id === examId);
  if (idx >= 0) {
    sessions[idx] = { ...sessions[idx], ...updates };
    writeJson(EXAM_FILE, sessions);
  }
}

export function getExamSessionByToken(token: string): ExamSession | null {
  const sessions = readJson<ExamSession>(EXAM_FILE);
  return sessions.find(s => s.certificate_token === token) || null;
}

export function getExamHistory(): ExamSession[] {
  const sessions = readJson<ExamSession>(EXAM_FILE);
  return sessions
    .filter(s => s.status === 'completed')
    .sort((a, b) =>
      new Date(b.completed_at || '').getTime() - new Date(a.completed_at || '').getTime()
    );
}

export function getActiveExam(): ExamSession | null {
  const sessions = readJson<ExamSession>(EXAM_FILE);
  return sessions.find(s => s.status === 'in_progress') || null;
}

// ============================================================
// TRAINING SESSIONS
// ============================================================

const TRAINING_FILE = 'training_sessions.json';

export function saveTrainingSession(session: TrainingSession) {
  const sessions = readJson<TrainingSession>(TRAINING_FILE);
  sessions.push(session);
  writeJson(TRAINING_FILE, sessions);
}

export function getTrainingSession(sessionId: string): TrainingSession | null {
  const sessions = readJson<TrainingSession>(TRAINING_FILE);
  return sessions.find(s => s.id === sessionId) || null;
}

export function updateTrainingSession(sessionId: string, updates: Partial<TrainingSession>) {
  const sessions = readJson<TrainingSession>(TRAINING_FILE);
  const idx = sessions.findIndex(s => s.id === sessionId);
  if (idx >= 0) {
    sessions[idx] = { ...sessions[idx], ...updates };
    writeJson(TRAINING_FILE, sessions);
  }
}

export function getSeenQuestionIds(topicId: string): number[] {
  const sessions = readJson<TrainingSession>(TRAINING_FILE);
  const topicSessions = sessions.filter(s => s.topic_id === topicId);
  const seenIds: number[] = [];

  for (const s of topicSessions) {
    if (s.answer_key && Array.isArray(s.answer_key)) {
      for (const q of s.answer_key) {
        if (q.bank_id) seenIds.push(Number(q.bank_id));
      }
    }
  }

  return Array.from(new Set(seenIds));
}

// ============================================================
// TRAINING PROGRESS (per topic)
// ============================================================

const PROGRESS_FILE = 'training_progress.json';

interface StoredProgress extends TopicMastery {
  user_id: string;
}

export function getTopicProgress(topicId: string): TopicMastery | null {
  const progress = readJson<StoredProgress>(PROGRESS_FILE);
  return progress.find(p => p.topic_id === topicId && p.user_id === USER_ID) || null;
}

export function getAllProgress(): TopicMastery[] {
  const progress = readJson<StoredProgress>(PROGRESS_FILE);
  return progress.filter(p => p.user_id === USER_ID);
}

export function upsertProgress(topicId: string, moduleId: string, updates: Partial<TopicMastery>) {
  const progress = readJson<StoredProgress>(PROGRESS_FILE);
  const idx = progress.findIndex(p => p.topic_id === topicId && p.user_id === USER_ID);

  if (idx >= 0) {
    // Update existing
    const existing = progress[idx];
    const newXp = updates.xp !== undefined ? updates.xp : existing.xp;
    progress[idx] = {
      ...existing,
      ...updates,
      xp: newXp,
      mastery_level: getMasteryLevel(newXp),
      last_practiced: new Date().toISOString(),
    };
  } else {
    // Create new
    const newXp = updates.xp || 0;
    progress.push({
      user_id: USER_ID,
      topic_id: topicId,
      module_id: moduleId,
      xp: newXp,
      mastery_level: getMasteryLevel(newXp),
      cards_completed: 0,
      cards_total: 0,
      best_practice_score: 0,
      best_drill_score: 0,
      practice_attempts: 0,
      drill_attempts: 0,
      last_practiced: new Date().toISOString(),
      ...updates,
    });
  }

  writeJson(PROGRESS_FILE, progress);
}

// ============================================================
// DAILY XP LOG (enforce caps)
// ============================================================

const DAILY_XP_FILE = 'daily_xp.json';

interface DailyXpEntry {
  user_id: string;
  topic_id: string;
  date: string;
  xp_earned: number;
}

export function getDailyXp(topicId: string): number {
  const log = readJson<DailyXpEntry>(DAILY_XP_FILE);
  const today = new Date().toISOString().split('T')[0];
  const entry = log.find(
    e => e.topic_id === topicId && e.user_id === USER_ID && e.date === today
  );
  return entry?.xp_earned || 0;
}

export function addDailyXp(topicId: string, xp: number): number {
  const log = readJson<DailyXpEntry>(DAILY_XP_FILE);
  const today = new Date().toISOString().split('T')[0];
  const idx = log.findIndex(
    e => e.topic_id === topicId && e.user_id === USER_ID && e.date === today
  );

  if (idx >= 0) {
    log[idx].xp_earned += xp;
    writeJson(DAILY_XP_FILE, log);
    return log[idx].xp_earned;
  } else {
    log.push({ user_id: USER_ID, topic_id: topicId, date: today, xp_earned: xp });
    writeJson(DAILY_XP_FILE, log);
    return xp;
  }
}

// ============================================================
// RESET (for testing)
// ============================================================

export function resetAllData() {
  ensureDir();
  writeJson(EXAM_FILE, []);
  writeJson(TRAINING_FILE, []);
  writeJson(PROGRESS_FILE, []);
  writeJson(DAILY_XP_FILE, []);
}
