import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, DownloadCloud, RefreshCw, WifiOff } from 'lucide-react';
import { DEPARTMENTS_CONFIG, SEED_QUESTIONS } from '../data/seedData';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  getOfflineQuestions,
  logPracticeAttemptLocally,
  saveQuestionsOffline,
} from '../lib/offlineCache';
import { fetchQuestionsByDept } from '../lib/siflService';
import type { DepartmentName, QuestionItem } from '../types/sifl';

export const PracticeSpacePage: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [department, setDepartment] = useState<DepartmentName>('Science');
  const [subject, setSubject] = useState<string>('All');
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [cachedTotal, setCachedTotal] = useState(getOfflineQuestions().length);

  const loadRandomPractice = async (dept: DepartmentName, subj: string) => {
    setSubmitted(false);
    setAnswers({});
    setSecondsLeft(600);

    let pool: QuestionItem[] = [];
    if (isOnline) {
      pool = await fetchQuestionsByDept(dept);
    } else {
      const offline = getOfflineQuestions();
      pool = offline.length > 0 ? offline : SEED_QUESTIONS;
    }

    const filtered =
      subj === 'All'
        ? pool.filter((q) => q.department === dept || q.department === 'General')
        : pool.filter((q) => q.subject === subj);

    const source = filtered.length > 0 ? filtered : SEED_QUESTIONS.slice(0, 8);
    const shuffled = [...source].sort(() => Math.random() - 0.5).slice(0, 10);
    setQuestions(shuffled);
  };

  useEffect(() => {
    loadRandomPractice(department, subject);
  }, [department, subject]);

  useEffect(() => {
    if (submitted || questions.length === 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted, questions.length]);

  const handleCacheOffline = async () => {
    const all = await fetchQuestionsByDept();
    const count = saveQuestionsOffline(all);
    setCachedTotal(count);
  };

  const handleSubmit = () => {
    setSubmitted(true);
    const score = questions.reduce(
      (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );
    logPracticeAttemptLocally({
      id: `prac-${Date.now()}`,
      subject: subject === 'All' ? `${department} Mixed` : subject,
      department,
      score,
      total: questions.length,
      timestamp: new Date().toISOString(),
    });
  };

  const deptSubjects = [
    'All',
    ...(DEPARTMENTS_CONFIG.find((d) => d.id === department)?.subjects || []),
    'Use of English',
  ];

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
            <p className="text-xs font-medium text-[#F59E0B]">Free Daily CBT Practice</p>
            <h1 className="mt-1 font-display text-2xl font-bold text-white">
              Randomized Practice Space
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {!isOnline && (
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-300">
                <WifiOff className="h-4 w-4" /> Offline Mode
              </span>
            )}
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

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {DEPARTMENTS_CONFIG.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setDepartment(d.id);
                  setSubject('All');
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                  department === d.id
                    ? 'bg-[#F59E0B] text-[#0E0F13]'
                    : 'border border-white/10 bg-[#16181F] text-zinc-300'
                }`}
              >
                {d.id}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="rounded-lg border border-white/10 bg-[#16181F] px-3 py-2 text-xs text-white focus:border-[#F59E0B] focus:outline-none"
            >
              {Array.from(new Set(deptSubjects)).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => loadRandomPractice(department, subject)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#16181F] px-3 py-2 text-xs text-zinc-200 hover:text-white cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              New Set
            </button>
          </div>
        </div>

        {submitted && (
          <div className="rounded-xl border border-[#F59E0B]/40 bg-[#19160E] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-xs text-[#F59E0B]">Instant Practice Score</p>
              <p className="mt-1 font-mono-tabular text-2xl font-bold text-white">
                {correctCount} / {questions.length} ({Math.round((correctCount / Math.max(1, questions.length)) * 100)}%)
              </p>
            </div>
            <button
              type="button"
              onClick={() => loadRandomPractice(department, subject)}
              className="rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#0E0F13] cursor-pointer"
            >
              Practise Another Random Set
            </button>
          </div>
        )}

        <div className="space-y-4">
          {questions.map((q, idx) => {
            const chosen = answers[q.id];
            return (
              <div key={q.id} className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                <p className="text-xs text-zinc-400">
                  Question {idx + 1} · {q.subject} · {q.examType} {q.year || ''}
                </p>
                <p className="mt-2 text-sm font-medium leading-relaxed text-white">{q.prompt}</p>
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
              Submit Practice Drill
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
