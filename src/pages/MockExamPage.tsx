import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Lock,
  ShieldAlert,
  Target,
  Trophy,
} from 'lucide-react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { CertificateCanvas } from '../components/CertificateCanvas';
import { SiflMark } from '../components/SiflLogo';
import { useAuth } from '../context/AuthContext';
import { getMockQuestionsForAttempt } from '../data/questionBank';
import { DEPARTMENTS_CONFIG } from '../data/seedData';
import { db, PRIMARY_CALL_PHONE, PRIMARY_WHATSAPP_PHONE } from '../lib/firebase';
import { useRouter } from '../lib/router';
import {
  fetchQuestionsByDept,
  fetchStudentMockLeaderboard,
  issueCertificate,
  saveMockAttemptAndParentReport,
  validateAccessCodeForMock,
} from '../lib/siflService';
import type { CertificateRecord, DepartmentName, MockAttempt, QuestionItem } from '../types/sifl';

type Step = 1 | 2 | 3 | 4 | 5; // 5 = Results & Certificate

export const MockExamPage: React.FC = () => {
  const { profile, firebaseUser, globalConfig, accessCodes, refreshProfile } = useAuth();
  const { navigate } = useRouter();

  const [step, setStep] = useState<Step>(1);
  const [fullName, setFullName] = useState(profile?.name || '');
  const [accessCode, setAccessCode] = useState(accessCodes[0]?.code || '');
  const [department, setDepartment] = useState<DepartmentName>(profile?.departments?.[0] || 'Science');
  const [examYear, setExamYear] = useState('2027 UTME Simulation');
  const [targetScoreInput, setTargetScoreInput] = useState(
    profile?.expectedJambScore ? String(profile.expectedJambScore) : ''
  );
  const [savingTarget, setSavingTarget] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [activeSubject, setActiveSubject] = useState('All');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(30 * 60);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [autoSubmitted, setAutoSubmitted] = useState(false);

  const [finalScore400, setFinalScore400] = useState(0);
  const [activeMockNumber, setActiveMockNumber] = useState(1);
  const [subjectScores, setSubjectScores] = useState<Record<string, { correct: number; total: number }>>({});
  const [leaderboard, setLeaderboard] = useState<MockAttempt[]>([]);
  const [certificate, setCertificate] = useState<CertificateRecord | null>(null);
  const submittedRef = useRef(false);

  const completedMocks = Array.isArray(profile?.completedMocks) ? profile.completedMocks : [];
  let nextMockNumber = 1;
  for (let m = 1; m <= 25; m++) {
    if (!completedMocks.includes(m)) {
      nextMockNumber = m;
      break;
    }
    if (m === 25) nextMockNumber = 26; // All 25 done
  }

  useEffect(() => {
    if (profile?.name && !fullName) setFullName(profile.name);
    if (accessCodes.length > 0 && !accessCode) setAccessCode(accessCodes[0].code);
    if (profile?.expectedJambScore && !targetScoreInput) {
      setTargetScoreInput(String(profile.expectedJambScore));
    }
  }, [profile, accessCodes]);

  // Anti-cheat tab switch detector during active step 4
  useEffect(() => {
    if (step !== 4) return;
    const onVisibility = () => {
      if (document.hidden && !submittedRef.current) {
        setTabSwitches((prev) => {
          const next = prev + 1;
          if (next >= 3) {
            finalizeExam(true);
          }
          return next;
        });
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [step, questions, answers]);

  // Countdown timer during step 4
  useEffect(() => {
    if (step !== 4) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          finalizeExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [step, questions, answers]);

  const handleSaveExpectationInline = async () => {
    if (!profile) return;
    const numeric = Number(targetScoreInput);
    if (Number.isNaN(numeric) || numeric < 100 || numeric > 400) {
      setCodeError('YOUR JAMB SCORE (1) must be between 100 and 400 before starting Mock CBT.');
      return;
    }
    setSavingTarget(true);
    setCodeError('');
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        expectedJambScore: Math.round(numeric),
        updatedAt: serverTimestamp(),
      });
      await refreshProfile();
    } catch {
      setCodeError('Unable to save expectation score right now.');
    } finally {
      setSavingTarget(false);
    }
  };

  const handleStartContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError('');
    if (!firebaseUser || !profile) {
      navigate('/login');
      return;
    }
    if (profile.disqualified) {
      setCodeError('Your mock examination eligibility has been suspended by an instructor/admin.');
      return;
    }
    if (!profile.expectedJambScore || profile.expectedJambScore < 100) {
      setCodeError('Please save YOUR JAMB SCORE (1) expectation (100–400) below before taking Mock CBT.');
      return;
    }
    if (nextMockNumber > 25) {
      setCodeError('Congratulations! You have already completed all 25 sequential Mock Examinations.');
      return;
    }
    if (!fullName.trim() || !accessCode.trim()) {
      setCodeError('Enter your Full Name and Department Access Code.');
      return;
    }
    setVerifying(true);
    try {
      const valid = await validateAccessCodeForMock(accessCode, department, profile.email, firebaseUser.uid);
      if (!valid) {
        setCodeError(
          `Invalid or inactive access code for ${department}. Calls: ${PRIMARY_CALL_PHONE} · WhatsApp: ${PRIMARY_WHATSAPP_PHONE} for your code.`
        );
        return;
      }
      setActiveMockNumber(nextMockNumber);
      setStep(2);
    } catch {
      setCodeError('Unable to verify access code. Check your connection.');
    } finally {
      setVerifying(false);
    }
  };

  const launchMockQuestions = async () => {
    submittedRef.current = false;
    setAnswers({});
    setTabSwitches(0);
    setAutoSubmitted(false);
    setSecondsLeft(30 * 60);

    const firestorePool = await fetchQuestionsByDept(department);
    const mockNumberToRun = Math.min(25, Math.max(1, nextMockNumber));
    setActiveMockNumber(mockNumberToRun);

    const selected = getMockQuestionsForAttempt(department, mockNumberToRun, firestorePool);
    setQuestions(selected);
    setActiveSubject(selected[0]?.subject || 'Use of English');
    setStep(4);
  };

  const finalizeExam = async (wasAuto = false) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setAutoSubmitted(wasAuto);

    const breakdown: Record<string, { correct: number; total: number }> = {};
    let totalCorrect = 0;

    for (const q of questions) {
      if (!breakdown[q.subject]) breakdown[q.subject] = { correct: 0, total: 0 };
      breakdown[q.subject].total += 1;
      if (answers[q.id] === q.correctIndex) {
        breakdown[q.subject].correct += 1;
        totalCorrect += 1;
      }
    }

    const scaledScore400 = Math.round((totalCorrect / Math.max(1, questions.length)) * 400);
    setSubjectScores(breakdown);
    setFinalScore400(scaledScore400);
    setStep(5);

    if (profile) {
      await saveMockAttemptAndParentReport({
        user: { ...profile, name: fullName.trim() || profile.name },
        department,
        mockNumber: activeMockNumber,
        accessCodeUsed: accessCode.trim().toUpperCase(),
        score: scaledScore400,
        totalQuestions: questions.length,
        subjectScores: breakdown,
        tabSwitches,
        autoSubmitted: wasAuto,
      });
      await refreshProfile();
      const lb = await fetchStudentMockLeaderboard(department);
      setLeaderboard(lb);
    }
  };

  const handleGenerateCertificate = async () => {
    if (!firebaseUser) return;
    const cert = await issueCertificate({
      userId: firebaseUser.uid,
      studentName: fullName.trim() || profile?.name || 'SIFL Scholar',
      department,
      mockNumber: activeMockNumber,
      isBestStudent: Boolean(profile?.isBestStudent),
      score: finalScore400,
      maxScore: 400,
    });
    setCertificate(cert);
  };

  // Locked by SIFL Administration
  if (!globalConfig.isMockEnabled) {
    return (
      <div className="sifl-hero-glow min-h-screen flex items-center justify-center px-4 py-12 text-white">
        <div className="w-full max-w-lg rounded-2xl border border-amber-500/30 bg-[#16181F] p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-[#F59E0B]/40 bg-[#1F180D]">
            <Lock className="h-7 w-7 text-[#F59E0B]" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-white">Mock Locked</h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            The JAMB CBT Full Mock Examination is currently locked by SIFL Administration. You can continue using your 5 Daily Practice Questions while waiting for the next scheduled mock window.
          </p>
          <p className="mt-3 text-xs text-zinc-400">
            Calls: {PRIMARY_CALL_PHONE} · WhatsApp: {PRIMARY_WHATSAPP_PHONE}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/practice')}
              className="rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0E0F13] cursor-pointer"
            >
              Open Practice Space
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-white cursor-pointer"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Disqualified student check
  if (profile?.disqualified) {
    return (
      <div className="sifl-hero-glow min-h-screen flex items-center justify-center px-4 py-12 text-white">
        <div className="w-full max-w-lg rounded-2xl border border-red-500/40 bg-[#16181F] p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-red-500/40 bg-red-950/40">
            <ShieldAlert className="h-7 w-7 text-red-400" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-white">Mock Eligibility Disqualified</h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            A department tutor or administrator has temporarily marked your profile as disqualified from Mock Examinations. Reach out to your department tutor or SIFL Desk ({PRIMARY_CALL_PHONE} / WhatsApp {PRIMARY_WHATSAPP_PHONE}) for review.
          </p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="mt-6 rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0E0F13] cursor-pointer"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const subjectsList = Array.from(new Set(questions.map((q) => q.subject)));
  const visibleQuestions =
    activeSubject === 'All' ? questions : questions.filter((q) => q.subject === activeSubject);

  const expectedTarget = profile?.expectedJambScore || 0;
  const deltaFromTarget = finalScore400 - expectedTarget;

  return (
    <div className="sifl-hero-glow min-h-screen py-8 text-white">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <SiflMark className="h-7 w-auto" />
            <div>
              <p className="font-display text-base font-bold text-white">Senator Integrated Firm Limited</p>
              <p className="text-xs italic text-[#F59E0B]">...Assured Success</p>
            </div>
          </div>
          <div className="rounded-lg border border-[#F59E0B]/40 bg-[#1B170E] px-3 py-1.5 text-xs font-mono-tabular font-semibold text-[#F59E0B]">
            {nextMockNumber <= 25 ? `Next Track: Mock #${step >= 4 ? activeMockNumber : nextMockNumber} / 25` : '25 / 25 Mocks Done'}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-3">
          {[
            { num: 1, label: 'Start' },
            { num: 2, label: 'Instructions' },
            { num: 3, label: 'Exam year' },
            { num: 4, label: 'Mock' },
          ].map((s) => {
            const active = step === s.num || (step === 5 && s.num === 4);
            const done = step > s.num;
            return (
              <div
                key={s.num}
                className={`border-b-2 pb-2.5 transition-colors ${
                  active ? 'border-[#F59E0B]' : done ? 'border-emerald-500/60' : 'border-white/10'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full font-mono-tabular text-[11px] font-bold ${
                      active
                        ? 'bg-[#F59E0B] text-[#0E0F13]'
                        : done
                          ? 'bg-emerald-500 text-[#0E0F13]'
                          : 'bg-white/10 text-zinc-400'
                    }`}
                  >
                    {s.num}
                  </span>
                  <span className={`text-xs font-medium truncate ${active ? 'text-white' : 'text-zinc-400'}`}>
                    {s.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Step 1: Start + Compulsory Target Score Check */}
        {step === 1 && (
          <div className="mt-8">
            <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
              JAMB CBT Mock {nextMockNumber <= 25 ? `#${nextMockNumber}` : 'Complete'}
            </h1>
            <p className="mt-2 text-sm italic text-[#F59E0B]">
              Sequential 25-Mock Progression · Zero repeated questions across Mock 1 to Mock 25.
            </p>

            {/* Compulsory Target Score Gate */}
            {profile && (!profile.expectedJambScore || profile.expectedJambScore < 100) && (
              <div className="mt-5 rounded-xl border border-amber-500/40 bg-[#1B170E] p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F59E0B]">
                  <Target className="h-4 w-4" />
                  <span>Compulsory Pre-Mock Requirement: YOUR JAMB SCORE (1)</span>
                </div>
                <p className="text-xs text-zinc-300">
                  Submit your expected target JAMB score (100–400) before unlocking Mock #{nextMockNumber}. Your CBT performance will be compared against this goal.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="number"
                    min={100}
                    max={400}
                    value={targetScoreInput}
                    onChange={(e) => setTargetScoreInput(e.target.value)}
                    placeholder="e.g. 300"
                    className="w-40 rounded-lg border border-white/10 bg-[#0D0E12] px-3.5 py-2 font-mono-tabular text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={savingTarget}
                    onClick={handleSaveExpectationInline}
                    className="rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-bold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer"
                  >
                    {savingTarget ? 'Saving...' : 'Save YOUR JAMB SCORE (1)'}
                  </button>
                </div>
              </div>
            )}

            <form
              onSubmit={handleStartContinue}
              className="mt-6 rounded-2xl border border-white/10 bg-[#15171E] p-6 sm:p-8 space-y-5"
            >
              <div>
                <label className="block text-xs font-semibold text-white">Full name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Okafor Chinedu"
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#0D0E12] px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-[#F59E0B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-white">Department Access Code</label>
                  <input
                    type="text"
                    required
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                    placeholder="e.g. SIFL-SCI-8392"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#0D0E12] px-4 py-3 font-mono-tabular text-sm text-white placeholder-zinc-500 focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as DepartmentName)}
                    className="mt-2 w-full rounded-xl border border-white/10 bg-[#0D0E12] px-4 py-3 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                  >
                    <option value="Science">Science (Eng, Phy, Chem, Bio, Math)</option>
                    <option value="Art">Art (Eng, Govt, Lit, CRS)</option>
                    <option value="Commercial">Commercial (Eng, Econ, Comm, Acct)</option>
                    <option value="General">General Class (Use of English Only)</option>
                  </select>
                </div>
              </div>

              {profile?.expectedJambScore && (
                <p className="text-xs text-zinc-400">
                  YOUR JAMB SCORE (1) Expectation: <span className="font-mono-tabular font-bold text-[#F59E0B]">{profile.expectedJambScore} / 400</span> · Completed Mocks: {completedMocks.length}/25
                </p>
              )}

              {codeError && (
                <div className="rounded-lg border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-200">
                  {codeError}
                </div>
              )}

              <button
                type="submit"
                disabled={verifying || nextMockNumber > 25}
                className="w-full rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FFB020] py-3.5 text-sm font-bold text-[#0E0F13] hover:brightness-105 disabled:opacity-50 cursor-pointer"
              >
                {verifying
                  ? 'Verifying Access Code...'
                  : profile
                    ? `Continue to Mock #${Math.min(25, nextMockNumber)}`
                    : 'Sign In to Continue'}
              </button>
            </form>
          </div>
        )}

        {/* Step 2: Instructions */}
        {step === 2 && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#15171E] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-bold text-white">
              Mock #{activeMockNumber} Rules & Sequential Progression
            </h2>
            <ul className="space-y-3 text-sm text-zinc-300">
              <li>1. You are taking sequential Mock #{activeMockNumber} of 25 with unique non-repeating questions.</li>
              <li>2. Completing Mock #{activeMockNumber} unlocks Mock #{Math.min(25, activeMockNumber + 1)} on your profile.</li>
              <li>3. Total time allocated is 30 minutes. The exam auto-submits when the timer reaches 00:00.</li>
              <li className="text-amber-300">
                4. Anti-Cheat Monitor: Switching browser tabs 3 times will automatically submit your mock.
              </li>
              <li>5. Results will automatically compare your Mock Score against YOUR JAMB SCORE (1) expectation ({expectedTarget}/400) and stamp Mock #{activeMockNumber} on your certificate.</li>
            </ul>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border border-white/15 px-5 py-3 text-sm font-medium text-zinc-300 cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 rounded-xl bg-[#F59E0B] py-3 text-sm font-bold text-[#0E0F13] cursor-pointer"
              >
                I Understand — Confirm Mode
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Exam Year / Subject Confirmation */}
        {step === 3 && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#15171E] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-bold text-white">Confirm Examination Session (Mock #{activeMockNumber})</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {['2027 UTME Simulation', 'JAMB Timed Full CBT', 'Post-UTME Speed Drill'].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setExamYear(yr)}
                  className={`rounded-xl border p-4 text-left text-sm font-medium cursor-pointer ${
                    examYear === yr
                      ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-white'
                      : 'border-white/10 bg-[#0D0E12] text-zinc-400'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
            <p className="text-xs text-zinc-400">
              Subjects for {department}: {department === 'General' ? 'Use of English' : `Use of English, ${DEPARTMENTS_CONFIG.find((d) => d.id === department)?.subjects.join(', ')}`}
            </p>
            <button
              type="button"
              onClick={launchMockQuestions}
              className="w-full rounded-xl bg-[#F59E0B] py-3.5 text-sm font-bold text-[#0E0F13] cursor-pointer"
            >
              Start Mock #{activeMockNumber} Now
            </button>
          </div>
        )}

        {/* Step 4: Active Mock CBT */}
        {step === 4 && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#16181F] p-4">
              <div className="flex flex-wrap gap-2">
                {subjectsList.map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setActiveSubject(subj)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      activeSubject === subj
                        ? 'bg-[#F59E0B] text-[#0E0F13]'
                        : 'border border-white/10 bg-[#0E0F13] text-zinc-300'
                    }`}
                  >
                    {subj}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-4">
                {tabSwitches > 0 && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-400">
                    <AlertTriangle className="h-4 w-4" />
                    Tab Switches: {tabSwitches}/3
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 font-mono-tabular text-sm font-bold text-[#F59E0B]">
                  <Clock className="h-4 w-4" />
                  {mins}:{secs}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {visibleQuestions.map((q, idx) => (
                <div key={q.id} className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                  <p className="text-xs text-zinc-400">
                    Mock #{activeMockNumber} · {q.subject} · Item {idx + 1}
                  </p>
                  <p className="mt-2 text-sm font-medium text-white">{q.prompt}</p>
                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oIdx) => {
                      const selected = answers[q.id] === oIdx;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={`rounded-lg border px-3.5 py-2.5 text-left text-xs cursor-pointer ${
                            selected
                              ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#FDE68A]'
                              : 'border-white/10 bg-[#0E0F13] text-zinc-200 hover:border-white/25'
                          }`}
                        >
                          <span className="font-mono-tabular font-semibold mr-2">
                            {String.fromCharCode(65 + oIdx)}.
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => finalizeExam(false)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-6 py-3 text-sm font-bold text-[#0E0F13] cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Submit Mock #{activeMockNumber}
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Results, Comparison vs YOUR JAMB SCORE (1), Leaderboard & Certificate */}
        {step === 5 && (
          <div className="mt-8 space-y-6">
            <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#16181F] p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-medium text-[#F59E0B]">
                    {autoSubmitted ? 'Auto-Submitted CBT Result' : 'Official CBT Result'} · Mock #{activeMockNumber} · {department}
                  </p>
                  <h2 className="mt-1 font-display text-3xl font-bold text-white">
                    {fullName} — <span className="font-mono-tabular text-[#F59E0B]">{finalScore400} / 400</span>
                  </h2>
                </div>
                {!certificate && (
                  <button
                    type="button"
                    onClick={handleGenerateCertificate}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-3 text-sm font-bold text-[#0E0F13] cursor-pointer shrink-0"
                  >
                    <Award className="h-4 w-4" />
                    Generate Mock #{activeMockNumber} Certificate
                  </button>
                )}
              </div>

              {/* Expectation Comparison Banner */}
              {expectedTarget > 0 && (
                <div
                  className={`mt-5 rounded-xl border p-4 text-xs leading-relaxed ${
                    deltaFromTarget >= 0
                      ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                      : 'border-amber-500/40 bg-amber-950/30 text-amber-200'
                  }`}
                >
                  <p className="font-semibold">
                    Performance vs YOUR JAMB SCORE (1) Expectation ({expectedTarget}/400):
                  </p>
                  <p className="mt-1">
                    {deltaFromTarget >= 0
                      ? `You are doing well! Your Mock #${activeMockNumber} score (${finalScore400}/400) met or exceeded your expectation by +${deltaFromTarget} points.`
                      : `Needs improvement: Your Mock #${activeMockNumber} score (${finalScore400}/400) is ${Math.abs(deltaFromTarget)} points below your expectation (${expectedTarget}/400). Review your weak subjects below and use Daily Practice before Mock #${Math.min(25, activeMockNumber + 1)}.`}
                  </p>
                </div>
              )}

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {Object.entries(subjectScores).map(([subj, val]) => (
                  <div key={subj} className="rounded-xl border border-white/10 bg-[#0E0F13] p-4">
                    <p className="text-xs text-zinc-400 truncate">{subj}</p>
                    <p className="mt-1 font-mono-tabular text-lg font-bold text-white">
                      {val.correct} / {val.total}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {certificate && (
              <div className="rounded-2xl border border-white/10 bg-[#16181F] p-6">
                <h3 className="mb-4 font-display text-lg font-semibold text-white">
                  Official SIFL Certificate Ready (Mock #{certificate.mockNumber || activeMockNumber})
                </h3>
                <CertificateCanvas certificate={certificate} />
              </div>
            )}

            <div className="rounded-2xl border border-white/10 bg-[#16181F] p-6">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-[#F59E0B]" />
                <h3 className="font-display text-lg font-semibold text-white">
                  {department} Department Leaderboard
                </h3>
              </div>
              <div className="mt-4 space-y-2">
                {leaderboard.length === 0 ? (
                  <p className="text-xs text-zinc-400">Your score has been recorded on the leaderboard.</p>
                ) : (
                  leaderboard.map((row, idx) => (
                    <div
                      key={row.id}
                      className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0E0F13] px-4 py-2.5 text-xs"
                    >
                      <span className="text-white font-medium">
                        #{idx + 1} · {row.studentName} {row.mockNumber ? `(Mock #${row.mockNumber})` : ''}
                      </span>
                      <span className="font-mono-tabular font-bold text-[#F59E0B]">{row.score} / 400</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
