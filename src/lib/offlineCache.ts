import type { QuestionItem } from '../types/sifl';

const OFFLINE_QUESTIONS_KEY = 'sifl_offline_questions_v1';
const OFFLINE_SYNC_QUEUE_KEY = 'sifl_offline_practice_history_v1';
const OFFLINE_MODE_PREF_KEY = 'sifl_offline_mode_enabled';

export interface OfflinePracticeAttempt {
  id: string;
  subject: string;
  department: string;
  score: number;
  total: number;
  timestamp: string;
}

export function saveQuestionsOffline(questions: QuestionItem[]): number {
  try {
    const existing = getOfflineQuestions();
    const map = new Map<string, QuestionItem>();
    for (const q of existing) map.set(q.id, q);
    for (const q of questions) map.set(q.id, q);
    const merged = Array.from(map.values());
    localStorage.setItem(OFFLINE_QUESTIONS_KEY, JSON.stringify(merged));
    return merged.length;
  } catch {
    return 0;
  }
}

export function getOfflineQuestions(): QuestionItem[] {
  try {
    const raw = localStorage.getItem(OFFLINE_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setOfflinePracticeEnabled(enabled: boolean) {
  try {
    localStorage.setItem(OFFLINE_MODE_PREF_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore storage quota errors
  }
}

export function isOfflinePracticeEnabled(): boolean {
  try {
    return localStorage.getItem(OFFLINE_MODE_PREF_KEY) === 'true';
  } catch {
    return false;
  }
}

export function logPracticeAttemptLocally(attempt: OfflinePracticeAttempt) {
  try {
    const current = getLocalPracticeHistory();
    const updated = [attempt, ...current].slice(0, 30);
    localStorage.setItem(OFFLINE_SYNC_QUEUE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
}

export function getLocalPracticeHistory(): OfflinePracticeAttempt[] {
  try {
    const raw = localStorage.getItem(OFFLINE_SYNC_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
