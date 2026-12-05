import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock, DownloadCloud, Lock, RefreshCw, WifiOff } from 'lucide-react';
import { doc, increment, serverTimestamp, updateDoc } from 'firebase/firestore';
import { FormattedPrompt } from '../components/FormattedPrompt';
import { useAuth } from '../context/AuthContext';
import {
  ALL_JAMB_SUBJECTS,
  getCompleteQuestionBank,
  getPracticeQuestions,
  SUBJECT_TOPICS_MAP,
} from '../data/questionBank';
import { SEED_QUESTIONS } from '../data/seedData';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { db } from '../lib/firebase';
import {
  getOfflineQuestions,
  logPracticeAttemptLocally,
  saveQuestionsOffline,
} from '../lib/offlineCache';
import { fetchQuestionsByDept } from '../lib/siflService';
import type { QuestionItem } from '../types/sifl';

const DAILY_LIMIT = 5;

function getLocalDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getMsUntilMidnight(): number {
  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, nextMidnight.getTime() - now.getTime());
}

function formatCountdown(ms: number): string {
  const totalSecs = Math.floor(ms / 1000);
  const h = String(Math.floor(totalSecs / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSecs % 3600) / 60)).padStart(2, '0');
  const s = String(totalSecs % 60).padStart(2, '0');
  return `${h}h ${m}m ${s}s`;
}

export const PracticeSpacePage: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const isOnline = useOnlineStatus();

  const [subject, setSubject] = useState<string>('Use of English');
  const [topic, setTopic] = useState<string>('ALL');
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [cachedTotal, setCachedTotal] = useState(getOfflineQuestions().length);
  const [usedToday, setUsedToday] = useState(0);
  const [midnightMs, setMidnightMs] = useState(getMsUntilMidnight());

  const storageKey = `sifl_daily_prac_${profile?.uid || 'guest'}`;

  const readUsedToday = (): number => {
    const today = getLocalDateKey();
    let localCount = 0;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { date: string; count: number };
        if (parsed.date === today) localCount = parsed.count || 0;
      }
    } catch {
      // ignore
    }
    const remoteCount =
      profile?.dailyPracticeDate === today ? Number(profile.dailyPracticeCount || 0) : 0;
    return Math.max(localCount, remoteCount);
  };

  useEffect(() => {
    setUsedToday(readUsedToday());
  }, [profile?.uid, profile?.dailyPracticeDate, profile?.dailyPracticeCount]);

  // Midnight countdown ticker + auto-refresh when passing 12:00 AM
  useEffect(() => {
    let lastDate = getLocalDateKey();
    const timer = setInterval(() => {
      const currentDate = getLocalDateKey();
      if (currentDate !== lastDate) {
        lastDate = currentDate;
        setUsedToday(0);
        loadDailySet(subject, topic, 0);
      }
      setMidnightMs(getMsUntilMidnight());
    }, 1000);
    return () => clearInterval(timer);
  }, [subject, topic]);

  const loadDailySet = async (subj: string, selectedTopic: string, overrideUsed?: number) => {
    const currentUsed = typeof overrideUsed === 'number' ? overrideUsed : readUsedToday();
    setUsedToday(currentUsed);
    setSubmitted(false);
    setAnswers({});
    setSecondsLeft(300);

    if (currentUsed >= DAILY_LIMIT) {
      setQuestions([]);
      return;
    }

    let firestorePool: QuestionItem[] = [];
    if (isOnline) {
      try {
        firestorePool = await fetchQuestionsByDept();
      } catch {
        firestorePool = [];
      }
    } else {
      const offline = getOfflineQuestions();
      firestorePool = offline.length > 0 ? offline : SEED_QUESTIONS;
    }

    const filtered = getPracticeQuestions({
      subject: subj,
      topic: selectedTopic,
      firestoreQuestions: firestorePool,
    });

    const source = filtered.length > 0 ? filtered : getCompleteQuestionBank().slice(0, 20);
    const remainingQuota = Math.max(1, DAILY_LIMIT - currentUsed);
    const picked = [...source].sort(() => Math.random() - 0.5).slice(0, remainingQuota);
    setQuestions(picked);
  };

  useEffect(() => {
    loadDailySet(subject, topic);
  }, [subject, topic]);

  const submitRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (submitted || questions.length === 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          submitRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted, questions.length]);

  const handleCacheOffline = async () => {
    const firestorePool = await fetchQuestionsByDept();
    const merged = [...firestorePool, ...getCompleteQuestionBank().slice(0, 250)];
    const count = saveQuestionsOffline(merged);
    setCachedTotal(count);
  };

  const handleSubmit = async () => {
    if (submitted || questions.length === 0) return;
    setSubmitted(true);

    const score = questions.reduce(
      (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );

    const today = getLocalDateKey();
    const nextUsed = Math.min(DAILY_LIMIT, readUsedToday() + questions.length);
    setUsedToday(nextUsed);

    try {
      localStorage.setItem(storageKey, JSON.stringify({ date: today, count: nextUsed }));
    } catch {
      // ignore
    }

    logPracticeAttemptLocally({
      id: `prac-${Date.now()}`,
      subject: topic === 'ALL' ? subject : `${subject} (${topic})`,
      department: questions[0]?.department || 'General',
      score,
      total: questions.length,
      timestamp: new Date().toISOString(),
    });

    if (profile) {
      try {
        await updateDoc(doc(db, 'users', profile.uid), {
          practiceCount: increment(1),
          dailyPracticeDate: today,
          dailyPracticeCount: nextUsed,
          updatedAt: serverTimestamp(),
        });
        await refreshProfile();
      } catch {
        // Offline safe
      }
    }
  };

  submitRef.current = handleSubmit;

  const availableTopics = subject === 'ALL' ? [] : SUBJECT_TOPICS_MAP[subject] || [];
  const remainingToday = Math.max(0, DAILY_LIMIT - usedToday);

  const correctCount = questions.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="sifl-hero-glow min-h-screen py-10 text-white">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 space-y-6">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-[#F59E0B]">
              5 Daily Questions · Complete Subject & Syllabus Question Bank
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-white">
              Topic Practice Space
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!isOnline && (
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-300">
                <WifiOff className="h-4 w-4" /> Offline Mode
              </span>
            )}
            <span className="rounded-lg border border-white/10 bg-[#16181F] px-3 py-2 font-mono-tabular text-xs text-zinc-200">
              Daily Quota: <strong className="text-[#F59E0B]">{usedToday} / {DAILY_LIMIT}</strong> used
            </span>
            <button
              type="button"
              onClick={handleCacheOffline}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#16181F] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-[#F59E0B]/50 cursor-pointer"
            >
              <DownloadCloud className="h-4 w-4 text-[#F59E0B]" />
              <span>Save Offline ({cachedTotal})</span>
            </button>
            <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#16181F] px-3.5 py-2 font-mono-tabular text-xs font-semibold text-[#F59E0B]">
              <Clock className="h-4 w-4" />
              <span>{mins}:{secs}</span>
            </div>
          </div>
        </div>

        {/* Subject & Topic Filters covering entire question bank */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-center">
          <div className="sm:col-span-5">
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">Subject (All JAMB Subjects)</label>
            <select
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setTopic('ALL');
              }}
              className="w-full rounded-lg border border-white/10 bg-[#16181F] px-3 py-2.5 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
            >
              <option value="ALL">All Subjects (Mixed Bank)</option>
              {ALL_JAMB_SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-5">
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">Syllabus Topic</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={availableTopics.length === 0}
              className="w-full rounded-lg border border-white/10 bg-[#16181F] px-3 py-2.5 text-xs text-white focus:border-[#F59E0B] focus:outline-none disabled:opacity-50"
            >
              <option value="ALL">All Syllabus Topics</option>
              {availableTopics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 pt-4">
            <button
              type="button"
              disabled={remainingToday <= 0}
              onClick={() => loadDailySet(subject, topic)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#16181F] px-3 py-2.5 text-xs text-zinc-200 hover:text-white disabled:opacity-40 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Shuffle
            </button>
          </div>
        </div>

        {/* Daily 5-Question Limit Reached Screen -> Refreshes at 12:00 AM */}
        {usedToday >= DAILY_LIMIT && !submitted && questions.length === 0 && (
          <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#16181F] p-8 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#F59E0B]/40 bg-[#1F180D]">
              <Lock className="h-6 w-6 text-[#F59E0B]" />
            </div>
            <h2 className="font-display text-xl font-bold text-white">
              Daily Practice Complete ({DAILY_LIMIT} / {DAILY_LIMIT})
            </h2>
            <p className="text-sm text-zinc-300 max-w-md mx-auto">
              You have completed today’s 5 daily practice questions. A fresh set of questions unlocks automatically at <strong className="text-[#F59E0B]">12:00 AM</strong>.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#0E0F13] px-4 py-2 font-mono-tabular text-sm font-bold text-[#F59E0B]">
              <Clock className="h-4 w-4" />
              <span>Next Refresh in {formatCountdown(midnightMs)}</span>
            </div>
          </div>
        )}

        {submitted && (
          <div className="rounded-xl border border-[#F59E0B]/40 bg-[#19160E] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-xs text-[#F59E0B]">
                Daily Practice Result · {usedToday} / {DAILY_LIMIT} Daily Questions Completed
              </p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-white">
                {correctCount} / {questions.length} ({Math.round((correctCount / Math.max(1, questions.length)) * 100)}%)
              </p>
            </div>
            {remainingToday > 0 ? (
              <button
                type="button"
                onClick={() => loadDailySet(subject, topic)}
                className="rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#0E0F13] cursor-pointer"
              >
                Finish Remaining {remainingToday} Question(s)
              </button>
            ) : (
              <span className="rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2 font-mono-tabular text-xs text-zinc-300">
                Refreshes at 12:00 AM ({formatCountdown(midnightMs)})
              </span>
            )}
          </div>
        )}

        <div className="space-y-4">
          {questions.map((q, idx) => {
            const chosen = answers[q.id];
            return (
              <div key={q.id} className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                <p className="text-xs text-zinc-400">
                  Question {idx + 1} · {q.subject} {q.topic ? `· ${q.topic}` : ''} · {q.examType} {q.year || ''}
                </p>
                <p className="mt-2 text-sm font-medium leading-relaxed text-white">
                  <FormattedPrompt text={q.prompt} />
                </p>
                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = chosen === oIdx;
                    const isCorrect = oIdx === q.correctIndex;
                    let cls = 'border-white/10 bg-[#0E0F13] text-zinc-200 hover:border-white/25';
                    if (submitted) {
                      if (isCorrect) cls = 'border-emerald-500/60 bg-emerald-950/40 text-emerald-200';
                      else if (isSelected) cls = 'border-red-500/60 bg-red-950/40 text-red-200';
                    } else if (isSelected) {
                      cls = 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#FDE68A]';
                    }
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                        className={`rounded-lg border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${cls}`}
                      >
                        <span className="font-mono-tabular font-semibold mr-2">
                          {String.fromCharCode(65 + oIdx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {submitted && q.explanation && (
                  <p className="mt-3 text-xs text-zinc-400 border-t border-white/10 pt-2.5">
                    <span className="text-[#F59E0B] font-semibold">Explanation: </span>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {!submitted && questions.length > 0 && (
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-6 py-3 text-sm font-semibold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Submit Daily Practice
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
