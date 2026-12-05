import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Calculator,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  EyeOff,
  Lock,
  Printer,
  RotateCcw,
  ShieldAlert,
  Target,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { CertificateCanvas } from '../components/CertificateCanvas';
import { FormattedPrompt, formatPromptHtml } from '../components/FormattedPrompt';
import { SiflMark } from '../components/SiflLogo';
import { useAuth } from '../context/AuthContext';
import {
  DEPT_SUBJECTS_LOOKUP,
  getMockQuestionsForAttempt,
  normalizeSubjectName,
} from '../data/questionBank';
import {
  db,
  PRIMARY_ADMIN_EMAIL,
  PRIMARY_CALL_PHONE,
  PRIMARY_WHATSAPP_PHONE,
} from '../lib/firebase';
import { useRouter } from '../lib/router';
import { evaluateMathExpression } from '../lib/safeCalc';
import {
  fetchOrCreatePrimaryAdminMockCode,
  fetchQuestionsByDept,
  fetchStudentMockLeaderboard,
  issueCertificate,
  resolveAccessCodeForMock,
  saveMockAttemptAndParentReport,
} from '../lib/siflService';
import type { CertificateRecord, DepartmentName, MockAttempt, QuestionItem } from '../types/sifl';

type Step = 1 | 2 | 3 | 4 | 5; // 5 = Printable Result Sheet & Certificate

const EXAM_DURATION_SEC = 120 * 60;

interface SavedExamDraft {
  uid: string;
  fullName: string;
  accessCode: string;
  department: DepartmentName;
  mockNumber: number;
  selectedElectives: string[];
  questions: QuestionItem[];
  answers: Record<string, number>;
  curIdx: number;
  endTimestamp: number;
  tabSwitches: number;
}

interface SubjectResultRow {
  subject: string;
  correct: number;
  total: number;
  score100: number;
}

interface TopicStat {
  subject: string;
  topic: string;
  correct: number;
  total: number;
  pct: number;
}

function getPerformanceBand(pct: number): { label: string; colorHex: string; textClass: string } {
  if (pct >= 75) return { label: 'Excellent', colorHex: '#12a86b', textClass: 'text-emerald-700' };
  if (pct >= 60) return { label: 'Good', colorHex: '#2563eb', textClass: 'text-blue-700' };
  if (pct >= 50) return { label: 'Fair', colorHex: '#d97706', textClass: 'text-amber-700' };
  return { label: 'Needs work', colorHex: '#dc2626', textClass: 'text-red-700' };
}

function getDefaultElectives(dept: DepartmentName): string[] {
  const pool = (DEPT_SUBJECTS_LOOKUP[dept] || []).filter((s) => s !== 'Use of English');
  return pool.slice(0, 3);
}

function resolveElectivesForDepartment(dept: DepartmentName, savedSubjects?: string[]): string[] {
  const allowed = (DEPT_SUBJECTS_LOOKUP[dept] || []).filter((s) => s !== 'Use of English');
  if (!Array.isArray(savedSubjects) || savedSubjects.length === 0) {
    return allowed.slice(0, 3);
  }
  const matched: string[] = [];
  for (const raw of savedSubjects) {
    const canonical = normalizeSubjectName(raw);
    if (canonical !== 'Use of English' && allowed.includes(canonical) && !matched.includes(canonical)) {
      matched.push(canonical);
    }
    if (matched.length === 3) break;
  }
  for (const fallback of allowed) {
    if (matched.length >= 3) break;
    if (!matched.includes(fallback)) matched.push(fallback);
  }
  return matched.slice(0, 3);
}

function escapeHtml(str: string): string {
  return String(str).replace(/[&<>"]/g, (ch) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch] || ch)
  );
}

export const MockExamPage: React.FC = () => {
  const { profile, firebaseUser, globalConfig, accessCodes, refreshProfile } = useAuth();
  const { navigate } = useRouter();

  const [step, setStep] = useState<Step>(1);
  const [fullName, setFullName] = useState(profile?.name || '');
  const [accessCode, setAccessCode] = useState(accessCodes[0]?.code || '');
  const [department, setDepartment] = useState<DepartmentName>(profile?.departments?.[0] || 'Science');
  const [selectedElectives, setSelectedElectives] = useState<string[]>(() =>
    getDefaultElectives(profile?.departments?.[0] || 'Science')
  );
  const [instructionsAccepted, setInstructionsAccepted] = useState(false);

  const [targetScoreInput, setTargetScoreInput] = useState(
    profile?.expectedJambScore ? String(profile.expectedJambScore) : ''
  );
  const [savingTarget, setSavingTarget] = useState(false);
  const [codeError, setCodeError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [primaryAdminCode, setPrimaryAdminCode] = useState('');
  const [usedAdminMasterCode, setUsedAdminMasterCode] = useState(false);

  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [curIdx, setCurIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SEC);
  const [endTimestamp, setEndTimestamp] = useState<number>(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [autoSubmitted, setAutoSubmitted] = useState(false);
  const [hideQuestion, setHideQuestion] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // Calculator state
  const [calcOpen, setCalcOpen] = useState(false);
  const [calcExpr, setCalcExpr] = useState('');

  // Result state
  const [finalScore400, setFinalScore400] = useState(0);
  const [activeMockNumber, setActiveMockNumber] = useState(1);
  const [usedMinutes, setUsedMinutes] = useState(0);
  const [subjectResults, setSubjectResults] = useState<SubjectResultRow[]>([]);
  const [topicStats, setTopicStats] = useState<TopicStat[]>([]);
  const [reviewFilter, setReviewFilter] = useState<'missed' | 'all'>('missed');
  const [leaderboard, setLeaderboard] = useState<MockAttempt[]>([]);
  const [certificate, setCertificate] = useState<CertificateRecord | null>(null);
  const [savedDraft, setSavedDraft] = useState<SavedExamDraft | null>(null);

  const submittedRef = useRef(false);
  const finalizeRef = useRef<(wasAuto?: boolean) => Promise<void>>(async () => {});

  const isPrimaryAdmin =
    Boolean(profile) &&
    (profile?.role === 'primary_admin' ||
      profile?.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL);

  const draftStorageKey = `sifl_cbt_session_v3_${firebaseUser?.uid || 'guest'}`;

  const completedMocks = Array.isArray(profile?.completedMocks) ? profile.completedMocks : [];
  let nextMockNumber = 1;
  for (let m = 1; m <= 25; m++) {
    if (!completedMocks.includes(m)) {
      nextMockNumber = m;
      break;
    }
    if (m === 25) nextMockNumber = 26;
  }

  // Sync defaults from profile once loaded
  useEffect(() => {
    if (profile?.name && !fullName) setFullName(profile.name);
    if (accessCodes.length > 0 && !accessCode) setAccessCode(accessCodes[0].code);
    if (profile?.expectedJambScore && !targetScoreInput) {
      setTargetScoreInput(String(profile.expectedJambScore));
    }
    if (isPrimaryAdmin && profile?.email) {
      fetchOrCreatePrimaryAdminMockCode(profile.email)
        .then(setPrimaryAdminCode)
        .catch(() => {});
    }
  }, [profile, accessCodes, isPrimaryAdmin]);

  // Check for unfinished exam draft on Step 1
  useEffect(() => {
    if (step !== 1 || !firebaseUser) return;
    try {
      const raw = localStorage.getItem(draftStorageKey);
      if (!raw) {
        setSavedDraft(null);
        return;
      }
      const parsed = JSON.parse(raw) as SavedExamDraft;
      const isValidDraft =
        parsed &&
        parsed.uid === firebaseUser.uid &&
        Array.isArray(parsed.questions) &&
        parsed.questions.length === 180 &&
        parsed.questions.every(
          (q) =>
            Boolean(q?.id) &&
            typeof q?.prompt === 'string' &&
            q.prompt.trim().length > 0 &&
            Array.isArray(q?.options) &&
            q.options.length === 4
        ) &&
        parsed.mockNumber === nextMockNumber &&
        parsed.endTimestamp > Date.now();
      if (isValidDraft) {
        setSavedDraft(parsed);
      } else {
        localStorage.removeItem(draftStorageKey);
        setSavedDraft(null);
      }
    } catch {
      setSavedDraft(null);
    }
  }, [step, firebaseUser, draftStorageKey, nextMockNumber]);

  const persistDraft = useCallback(
    (override?: Partial<SavedExamDraft>) => {
      if (!firebaseUser || submittedRef.current) return;
      try {
        const payload: SavedExamDraft = {
          uid: firebaseUser.uid,
          fullName: fullName.trim() || profile?.name || '',
          accessCode: accessCode.trim().toUpperCase(),
          department,
          mockNumber: activeMockNumber,
          selectedElectives,
          questions,
          answers,
          curIdx,
          endTimestamp,
          tabSwitches,
          ...override,
        };
        if (payload.questions.length > 0) {
          localStorage.setItem(draftStorageKey, JSON.stringify(payload));
        }
      } catch {
        // Ignore storage quota errors
      }
    },
    [
      firebaseUser,
      fullName,
      profile?.name,
      accessCode,
      department,
      activeMockNumber,
      selectedElectives,
      questions,
      answers,
      curIdx,
      endTimestamp,
      tabSwitches,
      draftStorageKey,
    ]
  );

  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(draftStorageKey);
    } catch {
      // Ignore
    }
    setSavedDraft(null);
  }, [draftStorageKey]);

  // Persist on answer / position change while active
  useEffect(() => {
    if (step === 4 && questions.length > 0 && endTimestamp > 0) {
      persistDraft();
    }
  }, [step, answers, curIdx, tabSwitches, questions.length, endTimestamp, persistDraft]);

  const finalizeExam = useCallback(
    async (wasAuto = false) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setShowSubmitModal(false);
      setCalcOpen(false);
      setHideQuestion(false);
      setAutoSubmitted(wasAuto);
      clearDraft();

      const elapsedSec = Math.max(0, EXAM_DURATION_SEC - secondsLeft);
      setUsedMinutes(Math.max(1, Math.round(elapsedSec / 60)));

      const subjOrder = Array.from(new Set(questions.map((q) => q.subject)));
      const breakdownMap: Record<string, { correct: number; total: number }> = {};
      const topicMap: Record<string, { subject: string; topic: string; correct: number; total: number }> = {};
      let totalCorrect = 0;

      for (const q of questions) {
        if (!breakdownMap[q.subject]) breakdownMap[q.subject] = { correct: 0, total: 0 };
        breakdownMap[q.subject].total += 1;

        const tName = q.topic || 'Core Syllabus';
        const tKey = `${q.subject}::${tName}`;
        if (!topicMap[tKey]) topicMap[tKey] = { subject: q.subject, topic: tName, correct: 0, total: 0 };
        topicMap[tKey].total += 1;

        if (answers[q.id] === q.correctIndex) {
          breakdownMap[q.subject].correct += 1;
          topicMap[tKey].correct += 1;
          totalCorrect += 1;
        }
      }

      const rows: SubjectResultRow[] = subjOrder.map((subj) => {
        const entry = breakdownMap[subj] || { correct: 0, total: 1 };
        return {
          subject: subj,
          correct: entry.correct,
          total: entry.total,
          score100: Math.round((entry.correct / Math.max(1, entry.total)) * 100),
        };
      });

      const tStats: TopicStat[] = Object.values(topicMap)
        .map((t) => ({
          ...t,
          pct: Math.round((t.correct / Math.max(1, t.total)) * 100),
        }))
        .sort((a, b) => a.pct - b.pct);

      const scaledScore400 = Math.round((totalCorrect / Math.max(1, questions.length)) * 400);
      setSubjectResults(rows);
      setTopicStats(tStats);
      setFinalScore400(scaledScore400);
      setStep(5);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (profile) {
        await saveMockAttemptAndParentReport({
          user: { ...profile, name: fullName.trim() || profile.name },
          department,
          mockNumber: activeMockNumber,
          accessCodeUsed: accessCode.trim().toUpperCase(),
          score: scaledScore400,
          totalQuestions: questions.length,
          subjectScores: breakdownMap,
          tabSwitches,
          autoSubmitted: wasAuto,
        });
        await refreshProfile();
        const lb = await fetchStudentMockLeaderboard(department);
        setLeaderboard(lb);
      }
    },
    [
      clearDraft,
      secondsLeft,
      questions,
      answers,
      profile,
      fullName,
      department,
      activeMockNumber,
      accessCode,
      tabSwitches,
      refreshProfile,
    ]
  );

  useEffect(() => {
    finalizeRef.current = finalizeExam;
  }, [finalizeExam]);

  // Anti-cheat tab switch detector during active step 4
  useEffect(() => {
    if (step !== 4) return;
    const onVisibility = () => {
      if (document.hidden && !submittedRef.current) {
        setTabSwitches((prev) => {
          const next = prev + 1;
          if (next >= 3) {
            finalizeRef.current(true);
          }
          return next;
        });
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [step]);

  // Countdown timer driven by endTimestamp during step 4
  useEffect(() => {
    if (step !== 4 || !endTimestamp) return;
    const interval = setInterval(() => {
      const rem = Math.max(0, Math.round((endTimestamp - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem <= 0) {
        finalizeRef.current(true);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [step, endTimestamp]);

  // Warn before accidental page unload during live CBT
  useEffect(() => {
    if (step !== 4) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!submittedRef.current) {
        persistDraft();
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [step, persistDraft]);

  // Keyboard shortcuts during Step 4: A-D toggle option, N/Right next, P/Left previous, S open submit modal
  useEffect(() => {
    if (step !== 4) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (showSubmitModal || calcOpen) {
        if (e.key === 'Escape') {
          setShowSubmitModal(false);
          setCalcOpen(false);
        }
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) {
        if ((e.ctrlKey || e.metaKey) && e.code === 'KeyP') {
          e.preventDefault();
        }
        return;
      }

      const keyLower = e.key.toLowerCase();
      const optIndex = 'abcd'.indexOf(keyLower);
      if (keyLower.length === 1 && optIndex >= 0 && questions[curIdx]) {
        const q = questions[curIdx];
        if (optIndex < q.options.length) {
          setAnswers((prev) => {
            const next = { ...prev };
            if (next[q.id] === optIndex) delete next[q.id];
            else next[q.id] = optIndex;
            return next;
          });
        }
      } else if (keyLower === 'n' || e.key === 'ArrowRight') {
        setCurIdx((idx) => Math.min(questions.length - 1, idx + 1));
      } else if (keyLower === 'p' || e.key === 'ArrowLeft') {
        setCurIdx((idx) => Math.max(0, idx - 1));
      } else if (keyLower === 's') {
        setShowSubmitModal(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [step, curIdx, questions, showSubmitModal, calcOpen]);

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

  const handleDepartmentChange = (dept: DepartmentName) => {
    setDepartment(dept);
    setSelectedElectives(getDefaultElectives(dept));
  };

  const handleResumeDraft = () => {
    if (!savedDraft) return;
    if (profile?.disqualified) {
      setCodeError('Your mock examination eligibility has been suspended by an instructor/admin.');
      return;
    }
    submittedRef.current = false;
    setFullName(savedDraft.fullName);
    setAccessCode(savedDraft.accessCode);
    setDepartment(savedDraft.department);
    setSelectedElectives(savedDraft.selectedElectives);
    setActiveMockNumber(savedDraft.mockNumber);
    setQuestions(savedDraft.questions);
    setAnswers(savedDraft.answers || {});
    setCurIdx(Math.min(savedDraft.questions.length - 1, Math.max(0, savedDraft.curIdx || 0)));
    setEndTimestamp(savedDraft.endTimestamp);
    setSecondsLeft(Math.max(5, Math.round((savedDraft.endTimestamp - Date.now()) / 1000)));
    setTabSwitches(savedDraft.tabSwitches || 0);
    setAutoSubmitted(false);
    setCertificate(null);
    setStep(4);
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
    if (!isPrimaryAdmin && (!profile.expectedJambScore || profile.expectedJambScore < 100)) {
      setCodeError('Please save YOUR JAMB SCORE (1) expectation (100–400) below before taking Mock CBT.');
      return;
    }
    if (!isPrimaryAdmin && nextMockNumber > 25) {
      setCodeError('Congratulations! You have already completed all 25 sequential Mock Examinations.');
      return;
    }
    if (!fullName.trim() || !accessCode.trim()) {
      setCodeError('Enter your Full Name and Department Access Code.');
      return;
    }
    setVerifying(true);
    try {
      const res = await resolveAccessCodeForMock({
        codeInput: accessCode,
        userEmail: profile.email,
        userUid: firebaseUser.uid,
        isPrimaryAdmin,
        requestedDepartment: department,
      });
      if (!res.valid || !res.resolvedDepartment) {
        setCodeError(
          res.error ||
            `Invalid or inactive access code. Calls: ${PRIMARY_CALL_PHONE} · WhatsApp: ${PRIMARY_WHATSAPP_PHONE} for your code.`
        );
        return;
      }

      const lockedDept = res.resolvedDepartment;
      const isMaster = Boolean(res.isAdminMasterCode);
      setUsedAdminMasterCode(isMaster);
      setDepartment(lockedDept);
      if (!isMaster && profile.subjectComboLocked && Array.isArray(profile.jambSubjects) && profile.jambSubjects.length === 4) {
        setSelectedElectives(resolveElectivesForDepartment(lockedDept, profile.jambSubjects));
      } else {
        setSelectedElectives(getDefaultElectives(lockedDept));
      }
      setActiveMockNumber(Math.min(25, Math.max(1, nextMockNumber)));
      setInstructionsAccepted(false);
      setStep(2);
    } catch {
      setCodeError('Unable to verify access code. Check your connection.');
    } finally {
      setVerifying(false);
    }
  };

  const electiveOptions = useMemo(
    () => (DEPT_SUBJECTS_LOOKUP[department] || []).filter((s) => s !== 'Use of English'),
    [department]
  );

  const studentMustLockCombo =
    !usedAdminMasterCode &&
    !isPrimaryAdmin &&
    department !== 'General' &&
    (!profile?.subjectComboLocked || !Array.isArray(profile?.jambSubjects) || profile.jambSubjects.length !== 4);

  const toggleElective = (subj: string) => {
    if (!usedAdminMasterCode && !isPrimaryAdmin && profile?.subjectComboLocked) {
      return;
    }
    setCodeError('');
    setSelectedElectives((prev) => {
      if (prev.includes(subj)) {
        return prev.filter((item) => item !== subj);
      }
      if (prev.length >= 3) {
        setCodeError('You can select up to 3 elective subjects alongside Use of English.');
        return prev;
      }
      return [...prev, subj];
    });
  };

  const launchMockQuestions = async () => {
    setCodeError('');
    if (studentMustLockCombo) {
      setCodeError('Please lock your 4 JAMB subjects on your Student Dashboard before starting Mock CBT.');
      return;
    }
    if (department !== 'General' && electiveOptions.length >= 3 && selectedElectives.length !== 3) {
      setCodeError('Choose exactly 3 subjects alongside Use of English to begin.');
      return;
    }

    setLaunching(true);
    try {
      submittedRef.current = false;
      setAnswers({});
      setTabSwitches(0);
      setAutoSubmitted(false);
      setCertificate(null);
      setHideQuestion(false);
      setCalcOpen(false);
      setCalcExpr('');
      setCurIdx(0);

      const firestorePool = await fetchQuestionsByDept(department);
      const mockNumberToRun = Math.min(25, Math.max(1, nextMockNumber));
      setActiveMockNumber(mockNumberToRun);

      const chosenCombo =
        department === 'General'
          ? ['Use of English', 'General Knowledge', 'Nigerian History', 'Civic Education']
          : !usedAdminMasterCode && !isPrimaryAdmin && profile?.subjectComboLocked && profile.jambSubjects?.length === 4
            ? ['Use of English', ...resolveElectivesForDepartment(department, profile.jambSubjects)]
            : ['Use of English', ...resolveElectivesForDepartment(department, selectedElectives)];
      const selected = getMockQuestionsForAttempt(department, mockNumberToRun, firestorePool, chosenCombo);

      if (selected.length !== 180) {
        setCodeError(
          `Expected 180 questions (60 Use of English + 40 per subject), got ${selected.length}. Please refresh or re-select your subjects.`
        );
        return;
      }

      const targetEnd = Date.now() + EXAM_DURATION_SEC * 1000;
      setQuestions(selected);
      setEndTimestamp(targetEnd);
      setSecondsLeft(EXAM_DURATION_SEC);
      persistDraft({
        mockNumber: mockNumberToRun,
        questions: selected,
        answers: {},
        curIdx: 0,
        endTimestamp: targetEnd,
        tabSwitches: 0,
      });
      setStep(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setCodeError(
        err instanceof Error
          ? err.message
          : 'Unable to load mock questions right now. Please try again.'
      );
    } finally {
      setLaunching(false);
    }
  };

  const handleOptionPick = (qId: string, optIdx: number) => {
    setAnswers((prev) => {
      const next = { ...prev };
      if (next[qId] === optIdx) {
        delete next[qId]; // Clicking chosen option again clears it
      } else {
        next[qId] = optIdx;
      }
      return next;
    });
  };

  const handleCalcKey = (k: string) => {
    if (calcExpr === 'Error') setCalcExpr('');
    if (k === 'C') {
      setCalcExpr('');
      return;
    }
    if (k === '⌫') {
      setCalcExpr((prev) => (prev === 'Error' ? '' : prev.slice(0, -1)));
      return;
    }
    if (k === '√') {
      setCalcExpr((prev) => (prev === 'Error' ? '√(' : `${prev}√(`));
      return;
    }
    if (k === 'x²') {
      setCalcExpr((prev) => (prev === 'Error' ? '^2' : `${prev}^2`));
      return;
    }
    if (k === '=') {
      try {
        const val = evaluateMathExpression(calcExpr);
        setCalcExpr(String(val));
      } catch {
        setCalcExpr('Error');
      }
      return;
    }
    setCalcExpr((prev) => (prev === 'Error' ? k : `${prev}${k}`));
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

  const handleDownloadResultCopy = () => {
    const overallPct = Math.round(finalScore400 / 4);
    const band = getPerformanceBand(overallPct);
    const weakTopics = topicStats.filter((t) => t.pct < 50);

    const rowsHtml = subjectResults
      .map((r) => {
        const b = getPerformanceBand(r.score100);
        return `<tr>
          <td>${escapeHtml(r.subject)}</td>
          <td>${r.correct} / ${r.total}</td>
          <td>${r.score100} / 100</td>
          <td style="color:${b.colorHex};font-weight:700">${b.label}</td>
        </tr>`;
      })
      .join('');

    const correctionsHtml = questions
      .filter((q) => answers[q.id] !== q.correctIndex)
      .map((q, idx) => {
        const chosen = answers[q.id];
        return `<div class="rv">
          <small>${escapeHtml(q.subject)} · Item ${idx + 1}</small>
          <div><strong>${formatPromptHtml(q.prompt, escapeHtml)}</strong></div>
          <div>Your answer: <b>${chosen == null ? 'Not answered' : escapeHtml(q.options[chosen])}</b> · Correct: <b>${escapeHtml(q.options[q.correctIndex])}</b></div>
          ${q.explanation ? `<small>Explanation: ${escapeHtml(q.explanation)}</small>` : ''}
        </div>`;
      })
      .join('');

    const docHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>SIFL Mock #${activeMockNumber} Result - ${escapeHtml(fullName)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; background: #fff; color: #16161d; margin: 0; padding: 24px; }
  .sheet { max-width: 820px; margin: auto; border: 1px solid #e4e4e7; border-radius: 16px; overflow: hidden; }
  .head { background: #0e0f13; color: #fff; padding: 18px 22px; border-bottom: 4px solid #f59e0b; display: flex; justify-content: space-between; align-items: center; }
  .head i { color: #f59e0b; }
  .body { padding: 22px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 16px; }
  .cell { background: #f4f4f5; border-radius: 8px; padding: 10px 12px; font-size: 12px; color: #52525b; }
  .cell b { display: block; color: #18181b; font-size: 14px; margin-top: 2px; }
  .tot { background: linear-gradient(135deg, #f59e0b, #ffb020); color: #0e0f13; border-radius: 14px; padding: 18px; display: flex; align-items: center; gap: 18px; margin-bottom: 18px; }
  .tot h2 { margin: 0; font-size: 38px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
  th, td { text-align: left; padding: 9px 10px; border-bottom: 1px solid #e4e4e7; font-size: 14px; }
  .rv { border: 1px solid #e4e4e7; border-radius: 10px; padding: 10px 14px; margin-bottom: 10px; font-size: 13px; }
  .rv small { display: block; color: #71717a; margin-bottom: 4px; }
</style>
</head>
<body>
  <div class="sheet">
    <div class="head">
      <div><strong>Senator Integrated Firm Limited</strong><br/><i>...Assured Success</i></div>
      <div style="text-align:right;font-size:13px">JAMB CBT Mock Result<br/>Mock #${activeMockNumber} / 25</div>
    </div>
    <div class="body">
      <div class="grid">
        <div class="cell">Candidate<b>${escapeHtml(fullName)}</b></div>
        <div class="cell">Access Code<b>${escapeHtml(accessCode.toUpperCase())}</b></div>
        <div class="cell">Department<b>${escapeHtml(department)}</b></div>
        <div class="cell">Date &amp; Time Used<b>${new Date().toLocaleDateString()} · ${usedMinutes} min</b></div>
      </div>
      <div class="tot">
        <div><h2>${finalScore400} <small style="font-size:16px">/ 400</small></h2></div>
        <div><strong>${band.label}</strong><br/>Overall ${overallPct}%</div>
      </div>
      <table>
        <thead><tr><th>Subject</th><th>Correct</th><th>Score</th><th>Grade</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <h3>Topic Weak Spots</h3>
      <p style="font-size:13px">${weakTopics.length ? `Focus revision on: <b>${escapeHtml(weakTopics.map((w) => w.topic).join(', '))}</b>.` : 'No weak spots detected across this mock.'}</p>
      <h3>Corrections</h3>
      ${correctionsHtml || '<p style="font-size:13px">Every question was answered correctly.</p>'}
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([docHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanName = (fullName || 'Candidate').replace(/[^\w]+/g, '-');
    link.download = `SIFL-Mock-${activeMockNumber}-Result-${cleanName}.html`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const resetForNextAttempt = () => {
    submittedRef.current = false;
    setQuestions([]);
    setAnswers({});
    setCurIdx(0);
    setCertificate(null);
    setCodeError('');
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
              className="rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0E0F13] cursor-pointer whitespace-nowrap"
            >
              Open Practice Space
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-white cursor-pointer whitespace-nowrap"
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
            className="mt-6 rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0E0F13] cursor-pointer whitespace-nowrap"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const isTimerLow = secondsLeft < 300;
  const expectedTarget = profile?.expectedJambScore || 0;
  const deltaFromTarget = finalScore400 - expectedTarget;

  // Derived CBT workspace slices for Step 4
  const subjectsList = Array.from(new Set(questions.map((q) => q.subject)));
  const currentQuestion = questions[curIdx];
  const currentSubject = currentQuestion?.subject || subjectsList[0] || 'Use of English';
  const currentSubjectQuestions = questions.filter((q) => q.subject === currentSubject);
  const currentSubjectIndex = currentQuestion
    ? currentSubjectQuestions.findIndex((q) => q.id === currentQuestion.id)
    : 0;
  const totalAnswered = questions.filter((q) => answers[q.id] !== undefined).length;
  const unansweredCount = Math.max(0, questions.length - totalAnswered);

  // Result aggregates for Step 5
  const overallPct = Math.round(finalScore400 / 4);
  const overallBand = getPerformanceBand(overallPct);
  const weakTopics = topicStats.filter((t) => t.pct < 50);
  const reviewQuestions =
    reviewFilter === 'missed'
      ? questions.filter((q) => answers[q.id] !== q.correctIndex)
      : questions;

  return (
    <div
      className="sifl-hero-glow min-h-screen py-6 sm:py-8 text-white print:bg-white print:py-0 print:text-black"
      onContextMenu={step === 4 ? (e) => e.preventDefault() : undefined}
      onCopy={step === 4 ? (e) => e.preventDefault() : undefined}
      onCut={step === 4 ? (e) => e.preventDefault() : undefined}
    >
      {/* Focused Sticky CBT Top Bar (Step 4) */}
      {step === 4 && (
        <div className="sticky top-16 z-30 border-b-2 border-[#F59E0B] bg-[#0A0A0D]/95 backdrop-blur-md print:hidden">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <SiflMark className="h-7 w-auto shrink-0" />
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-white">{fullName}</p>
                <p className="truncate text-xs text-zinc-400">
                  Access Code: <span className="font-mono-tabular text-[#F59E0B]">{accessCode.toUpperCase()}</span> · {department} · Mock #{activeMockNumber}/25
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCalcOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  calcOpen
                    ? 'border-[#F59E0B] bg-[#F59E0B] text-[#0E0F13]'
                    : 'border-white/15 bg-[#1B1E28] text-zinc-200 hover:border-white/30'
                }`}
              >
                <Calculator className="h-3.5 w-3.5" />
                <span>Calculator</span>
              </button>

              <button
                type="button"
                onClick={() => setHideQuestion((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  hideQuestion
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                    : 'border-white/15 bg-[#1B1E28] text-zinc-200 hover:border-white/30'
                }`}
              >
                {hideQuestion ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                <span>{hideQuestion ? 'Show question' : 'Hide question'}</span>
              </button>

              {tabSwitches > 0 && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-950/60 px-2.5 py-1.5 text-xs font-semibold text-red-300 whitespace-nowrap shrink-0">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Tab switches: {tabSwitches}/3
                </span>
              )}

              <div
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-mono-tabular text-sm font-extrabold whitespace-nowrap shrink-0 ${
                  isTimerLow
                    ? 'bg-red-600 text-white'
                    : 'bg-gradient-to-r from-[#F59E0B] to-[#FFB020] text-[#0E0F13]'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>{mins}:{secs}</span>
              </div>
            </div>
          </div>

          {/* Subject Tabs */}
          <div className="mx-auto flex max-w-6xl gap-1.5 overflow-x-auto px-4 pb-0 pt-1">
            {subjectsList.map((subj) => {
              const subjQs = questions.filter((q) => q.subject === subj);
              const answeredInSubj = subjQs.filter((q) => answers[q.id] !== undefined).length;
              const active = subj === currentSubject;
              return (
                <button
                  key={subj}
                  type="button"
                  onClick={() => {
                    const firstIdx = questions.findIndex((q) => q.subject === subj);
                    if (firstIdx >= 0) setCurIdx(firstIdx);
                  }}
                  className={`rounded-t-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#F59E0B] text-[#0E0F13]'
                      : 'bg-[#1A1C24] text-zinc-300 hover:bg-[#232632] hover:text-white'
                  }`}
                >
                  {subj}{' '}
                  <span className={`font-mono-tabular ml-1 ${active ? 'text-[#0E0F13]/80' : 'text-zinc-400'}`}>
                    ({answeredInSubj}/{subjQs.length})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className={`mx-auto px-4 sm:px-6 ${step === 4 ? 'max-w-6xl mt-5' : 'max-w-4xl'} print:max-w-none print:px-0`}>
        {/* Brand & Step Progress Bar (Steps 1, 2, 3) */}
        {step < 4 && (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <SiflMark className="h-7 w-auto" />
                <div>
                  <p className="font-display text-base font-bold text-white">Senator Integrated Firm Limited</p>
                  <p className="text-xs italic text-[#F59E0B]">...Assured Success</p>
                </div>
              </div>
              <div className="rounded-lg border border-[#F59E0B]/40 bg-[#1B170E] px-3 py-1.5 text-xs font-mono-tabular font-semibold text-[#F59E0B]">
                {nextMockNumber <= 25 ? `Next Track: Mock #${nextMockNumber} / 25` : '25 / 25 Mocks Done'}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-4 gap-3">
              {[
                { num: 1, label: 'Start' },
                { num: 2, label: 'Instructions' },
                { num: 3, label: 'Subjects' },
                { num: 4, label: 'Mock' },
              ].map((s) => {
                const active = step === s.num;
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
                        className={`flex h-5 w-5 items-center justify-center rounded-full font-mono-tabular text-[11px] font-bold shrink-0 ${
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
          </>
        )}

        {/* Step 1: Start, Resume Draft Banner, Target Score Gate & Access Code */}
        {step === 1 && (
          <div className="mt-8">
            <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
              JAMB CBT Mock {nextMockNumber <= 25 ? `#${nextMockNumber}` : 'Complete'}
            </h1>
            <p className="mt-2 text-sm italic text-[#F59E0B]">
              Practise today. Succeed on exam day · Sequential 25-Mock Progression.
            </p>

            {/* Unfinished Exam Auto-Save Resume Banner */}
            {savedDraft && (
              <div className="mt-5 rounded-xl border-2 border-[#F59E0B] bg-[#1D160B] p-5 shadow-lg">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-bold text-white">Unfinished exam found</p>
                    <p className="mt-1 text-xs text-zinc-300">
                      {savedDraft.fullName} · Access Code: <span className="font-mono-tabular text-[#F59E0B]">{savedDraft.accessCode}</span> · {savedDraft.department} · Mock #{savedDraft.mockNumber}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleResumeDraft}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-bold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Resume exam
                    </button>
                    <button
                      type="button"
                      onClick={clearDraft}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10 cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Discard
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Compulsory Target Score Gate (Non-Primary-Admin candidates) */}
            {profile && !isPrimaryAdmin && (!profile.expectedJambScore || profile.expectedJambScore < 100) && (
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
                    className="rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-bold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer whitespace-nowrap"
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

              {(() => {
                const cleanTypedCode = accessCode.trim().toUpperCase();
                const matchedOwnCode = accessCodes.find(
                  (c) =>
                    c.code.toUpperCase() === cleanTypedCode &&
                    c.active &&
                    c.adminApproved !== false &&
                    c.studentStatus !== 'rejected'
                );
                const approvedCodes = accessCodes.filter(
                  (c) => c.active && c.adminApproved !== false && c.studentStatus !== 'rejected'
                );
                const unapprovedCodes = accessCodes.filter(
                  (c) => !c.active || c.adminApproved === false || c.studentStatus === 'rejected'
                );
                const usingAdminMasterCode =
                  isPrimaryAdmin &&
                  Boolean(cleanTypedCode) &&
                  (cleanTypedCode === primaryAdminCode.toUpperCase() ||
                    cleanTypedCode.startsWith('SIFL-ADM-'));

                return (
                  <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-white">
                          Department Access Code
                        </label>
                        <input
                          type="text"
                          required
                          value={accessCode}
                          onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                          placeholder="e.g. SIFL-ART-8392"
                          className="mt-2 w-full rounded-xl border border-white/10 bg-[#0D0E12] px-4 py-3 font-mono-tabular text-sm text-white placeholder-zinc-500 focus:border-[#F59E0B] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-white">
                          {usingAdminMasterCode ? 'Department (Primary Admin Override)' : 'Department (Locked by Access Code)'}
                        </label>
                        {usingAdminMasterCode ? (
                          <select
                            value={department}
                            onChange={(e) => handleDepartmentChange(e.target.value as DepartmentName)}
                            className="mt-2 w-full rounded-xl border border-[#F59E0B] bg-[#0D0E12] px-4 py-3 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                          >
                            <option value="Science">Science (Eng, Phy, Math, Bio, Chem, Geo)</option>
                            <option value="Art">Art (Eng, Govt, Lit, CRS, IRS, Econ, Bio, Mkt)</option>
                            <option value="Commercial">Commercial (Eng, Govt, Comm, Acct, Mkt, Bio)</option>
                            <option value="General">General Class (Eng, Gen. Knowledge, History, Civic)</option>
                          </select>
                        ) : (
                          <div className="mt-2 flex min-h-[46px] items-center justify-between rounded-xl border border-white/10 bg-[#0D0E12] px-4 py-3 text-sm">
                            <span className="font-semibold text-[#F59E0B]">
                              {matchedOwnCode
                                ? `${matchedOwnCode.department} (Verified)`
                                : 'Automatically set by your Access Code'}
                            </span>
                            <Lock className="h-4 w-4 shrink-0 text-zinc-500" />
                          </div>
                        )}
                      </div>
                    </div>

                    {(approvedCodes.length > 0 || (isPrimaryAdmin && primaryAdminCode)) && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-medium text-zinc-400">Active codes:</span>
                        {approvedCodes.map((c) => (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => {
                              setAccessCode(c.code.toUpperCase());
                              setDepartment(c.department);
                              setSelectedElectives(
                                profile?.subjectComboLocked && profile.jambSubjects?.length === 4
                                  ? resolveElectivesForDepartment(c.department, profile.jambSubjects)
                                  : getDefaultElectives(c.department)
                              );
                              setCodeError('');
                            }}
                            className={`rounded-lg border px-2.5 py-1 font-mono-tabular text-[11px] font-semibold transition-colors cursor-pointer ${
                              cleanTypedCode === c.code.toUpperCase()
                                ? 'border-[#F59E0B] bg-[#F59E0B]/20 text-[#F59E0B]'
                                : 'border-white/15 bg-[#0D0E12] text-zinc-300 hover:border-white/30'
                            }`}
                          >
                            {c.code} · {c.department}
                          </button>
                        ))}
                        {isPrimaryAdmin && primaryAdminCode && (
                          <button
                            type="button"
                            onClick={() => {
                              setAccessCode(primaryAdminCode.toUpperCase());
                              setCodeError('');
                            }}
                            className={`rounded-lg border px-2.5 py-1 font-mono-tabular text-[11px] font-bold transition-colors cursor-pointer ${
                              cleanTypedCode === primaryAdminCode.toUpperCase()
                                ? 'border-[#F59E0B] bg-[#F59E0B] text-[#0E0F13]'
                                : 'border-[#F59E0B]/50 bg-[#1F180D] text-[#F59E0B] hover:border-[#F59E0B]'
                            }`}
                          >
                            {primaryAdminCode} · Primary Admin (Any Dept)
                          </button>
                        )}
                      </div>
                    )}

                    {unapprovedCodes.length > 0 && approvedCodes.length === 0 && !isPrimaryAdmin && (
                      <div className="rounded-xl border border-amber-500/40 bg-[#1B170E] p-3 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
                        <span>
                          Your code ({unapprovedCodes[0].code}) is {unapprovedCodes[0].studentStatus === 'pending' ? 'pending your acceptance' : unapprovedCodes[0].studentStatus === 'rejected' ? 'rejected — await Admin resend' : 'awaiting Admin approval'}.
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate('/dashboard')}
                          className="font-semibold text-[#F59E0B] underline cursor-pointer"
                        >
                          Open Student Dashboard
                        </button>
                      </div>
                    )}
                  </>
                );
              })()}

              {profile?.expectedJambScore && (
                <p className="text-xs text-zinc-400">
                  YOUR JAMB SCORE (1) Expectation:{' '}
                  <span className="font-mono-tabular font-bold text-[#F59E0B]">
                    {profile.expectedJambScore} / 400
                  </span>{' '}
                  · Completed Mocks: {completedMocks.length}/25
                </p>
              )}

              {codeError && (
                <div className="rounded-lg border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-200">
                  {codeError}
                </div>
              )}

              <button
                type="submit"
                disabled={verifying || (!isPrimaryAdmin && nextMockNumber > 25)}
                className="w-full rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FFB020] py-3.5 text-sm font-bold text-[#0E0F13] hover:brightness-105 disabled:opacity-50 cursor-pointer"
              >
                {verifying
                  ? 'Verifying Access Code...'
                  : profile
                    ? `Verify Code & Continue to Mock #${Math.min(25, Math.max(1, nextMockNumber))}`
                    : 'Sign In to Continue'}
              </button>
            </form>
          </div>
        )}

        {/* Step 2: Instructions with Mandatory Acknowledgement Checkbox */}
        {step === 2 && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#15171E] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-bold text-white">
              Mock #{activeMockNumber} Instructions & CBT Controls
            </h2>
            <ol className="list-decimal space-y-3 pl-5 text-sm text-zinc-300 leading-relaxed">
              <li>
                You are taking sequential <strong className="text-white">Mock #{activeMockNumber} of 25</strong> with non-repeating questions across Use of English and your department combination.
              </li>
              <li>
                Total duration is <strong className="text-white">120 minutes (2 hours)</strong> across <strong className="text-white">60 Use of English</strong> questions and <strong className="text-white">40 questions</strong> for each of your 3 remaining subjects (<strong className="text-white">180 questions total</strong>). The timer runs in the top bar and auto-submits when time runs out.
              </li>
              <li>
                Click an option or press <strong className="text-white">A, B, C, or D</strong> to answer. Click your chosen option again to clear it. Press <strong className="text-white">N</strong> (or →) for Next and <strong className="text-white">P</strong> (or ←) for Previous.
              </li>
              <li>
                Use the <strong className="text-white">Navigator</strong> panel to jump directly to any question. Amber tiles show answered questions.
              </li>
              <li>
                Use the built-in <strong className="text-white">Calculator</strong> anytime, and use <strong className="text-white">Hide question</strong> to blur your screen if someone walks past.
              </li>
              <li>
                Answers auto-save in your browser; if power cuts or you close this tab, reopen Mock CBT to <strong className="text-white">Resume exam</strong>.
              </li>
              <li className="text-amber-300">
                Anti-Cheat Monitor: Right-click and copy are disabled during the live exam, and switching browser tabs 3 times will automatically submit your mock.
              </li>
            </ol>

            <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0D0E12] p-3.5 text-sm font-medium text-white cursor-pointer">
              <input
                type="checkbox"
                checked={instructionsAccepted}
                onChange={(e) => setInstructionsAccepted(e.target.checked)}
                className="h-4 w-4 accent-[#F59E0B] cursor-pointer"
              />
              <span>I have read and understood the instructions</span>
            </label>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border border-white/15 px-5 py-3 text-sm font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                disabled={!instructionsAccepted}
                onClick={() => {
                  setCodeError('');
                  setStep(3);
                }}
                className="flex-1 rounded-xl bg-[#F59E0B] py-3 text-sm font-bold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Continue to Subject Combination
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Subject Combination Confirmation */}
        {step === 3 && (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#15171E] p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Confirm Subject Combination (Mock #{activeMockNumber})
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Department: <span className="font-semibold text-white">{department}</span> · Access Code:{' '}
                <span className="font-mono-tabular text-[#F59E0B]">{accessCode.toUpperCase()}</span>
              </p>
            </div>

            {studentMustLockCombo ? (
              <div className="rounded-xl border border-amber-500/40 bg-[#1B170E] p-5 space-y-3">
                <p className="text-sm font-bold text-[#F59E0B]">
                  Lock Your 4 JAMB Subjects First
                </p>
                <p className="text-xs leading-relaxed text-zinc-300">
                  Every student selects strictly 3 elective subjects alongside Use of English once on their Student Dashboard. Once locked, those 4 subjects are used for your mocks until Admin resets them.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-bold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer"
                >
                  Open Student Dashboard to Lock Subjects
                </button>
              </div>
            ) : (
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-400">
                  {department === 'General'
                    ? 'Universal General Studies Track'
                    : !usedAdminMasterCode && !isPrimaryAdmin && profile?.subjectComboLocked
                      ? 'Your Locked JAMB Subject Combination (Admin Reset Required to Change)'
                      : `Use of English + Choose 3 ${department} Subjects (${selectedElectives.length}/3 selected)`}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <span className="inline-flex items-center rounded-full border border-dashed border-[#F59E0B]/70 bg-[#F59E0B]/15 px-4 py-2 text-xs font-bold text-[#F59E0B]">
                    Use of English (Compulsory)
                  </span>
                  {department === 'General' ? (
                    <>
                      <span className="inline-flex items-center rounded-full border border-[#F59E0B] bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#0E0F13]">
                        General Knowledge
                      </span>
                      <span className="inline-flex items-center rounded-full border border-[#F59E0B] bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#0E0F13]">
                        Nigerian History
                      </span>
                      <span className="inline-flex items-center rounded-full border border-[#F59E0B] bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#0E0F13]">
                        Civic Education
                      </span>
                    </>
                  ) : (
                    electiveOptions.map((subj) => {
                      const chosen = selectedElectives.includes(subj);
                      const isLockedView = !usedAdminMasterCode && !isPrimaryAdmin && Boolean(profile?.subjectComboLocked);
                      if (isLockedView && !chosen) return null;
                      return (
                        <button
                          key={subj}
                          type="button"
                          disabled={isLockedView}
                          onClick={() => toggleElective(subj)}
                          className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                            isLockedView ? 'cursor-default' : 'cursor-pointer'
                          } ${
                            chosen
                              ? 'border-[#F59E0B] bg-gradient-to-r from-[#F59E0B] to-[#FFB020] text-[#0E0F13]'
                              : 'border-white/15 bg-[#0D0E12] text-zinc-300 hover:border-white/30'
                          }`}
                        >
                          {subj}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {codeError && (
              <div className="rounded-lg border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-200">
                {codeError}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl border border-white/15 px-5 py-3.5 text-sm font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                disabled={launching || studentMustLockCombo}
                onClick={launchMockQuestions}
                className="flex-1 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#FFB020] py-3.5 text-sm font-bold text-[#0E0F13] hover:brightness-105 disabled:opacity-50 cursor-pointer"
              >
                {launching ? 'Loading Questions...' : `Start Mock #${activeMockNumber} Exam`}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Fallback guard if questions array is unexpectedly empty */}
        {step === 4 && !currentQuestion && (
          <div className="mt-8 rounded-2xl border border-amber-500/40 bg-[#15171E] p-8 text-center space-y-4">
            <h2 className="font-display text-xl font-bold text-white">Unable to Display Mock Question</h2>
            <p className="text-sm text-zinc-300">
              Your mock session could not load all 180 questions cleanly. Return to Subject Combination to reload Mock #{activeMockNumber}.
            </p>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-bold text-[#0E0F13] cursor-pointer"
            >
              Reload Mock Questions
            </button>
          </div>
        )}

        {/* Step 4: Active Split CBT Workspace (Single Question Card + Navigator Sidebar) */}
        {step === 4 && currentQuestion && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_290px] items-start">
            {/* White High-Contrast Question Card */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-7 text-zinc-900 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 text-xs text-zinc-500">
                <span className="font-semibold text-zinc-700">
                  {currentQuestion.subject} · Question {currentSubjectIndex + 1} of {currentSubjectQuestions.length}
                </span>
                <span className="font-mono-tabular">
                  {currentQuestion.topic ? `${currentQuestion.topic} · ` : ''}Item {curIdx + 1}/{questions.length}
                </span>
              </div>

              <div
                className={`mt-5 transition-all duration-150 ${
                  hideQuestion ? 'blur-md pointer-events-none select-none' : ''
                }`}
              >
                <p className="text-base sm:text-lg font-semibold leading-relaxed text-zinc-900">
                  <FormattedPrompt text={currentQuestion.prompt} />
                </p>

                <div className="mt-5 space-y-2.5">
                  {currentQuestion.options.map((opt, oIdx) => {
                    const selected = answers[currentQuestion.id] === oIdx;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => handleOptionPick(currentQuestion.id, oIdx)}
                        className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#F59E0B] bg-amber-50 font-semibold text-zinc-900'
                            : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50'
                        }`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono-tabular text-xs font-bold ${
                            selected
                              ? 'bg-[#F59E0B] text-[#0E0F13]'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-zinc-200 pt-4">
                <button
                  type="button"
                  disabled={curIdx === 0}
                  onClick={() => setCurIdx((idx) => Math.max(0, idx - 1))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={curIdx >= questions.length - 1}
                  onClick={() => setCurIdx((idx) => Math.min(questions.length - 1, idx + 1))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                >
                  Next
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Submit exam
                </button>
              </div>

              <p className="mt-3 text-[11px] text-zinc-500">
                Shortcuts: Press <strong className="text-zinc-700">A–D</strong> to pick or clear ·{' '}
                <strong className="text-zinc-700">N / →</strong> Next ·{' '}
                <strong className="text-zinc-700">P / ←</strong> Previous ·{' '}
                <strong className="text-zinc-700">S</strong> Submit
              </p>
            </section>

            {/* Navigator Sidebar */}
            <aside className="max-h-[75vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#15171E] p-4 shadow-xl">
              <details open>
                <summary className="cursor-pointer font-display text-sm font-bold text-white flex items-center justify-between">
                  <span>Navigator</span>
                  <span className="font-mono-tabular text-xs font-semibold text-[#F59E0B]">
                    {totalAnswered}/{questions.length}
                  </span>
                </summary>

                <div className="mt-3 space-y-3.5">
                  {subjectsList.map((subj) => {
                    const subjItems = questions
                      .map((q, globalIdx) => ({ q, globalIdx }))
                      .filter((item) => item.q.subject === subj);
                    return (
                      <div key={subj}>
                        <p className="mb-1.5 text-xs font-semibold text-zinc-400">{subj}</p>
                        <div className="grid grid-cols-5 gap-1.5">
                          {subjItems.map(({ q, globalIdx }, localIdx) => {
                            const isAnswered = answers[q.id] !== undefined;
                            const isCurrent = globalIdx === curIdx;
                            return (
                              <button
                                key={q.id}
                                type="button"
                                onClick={() => setCurIdx(globalIdx)}
                                className={`h-9 rounded-lg border font-mono-tabular text-xs font-bold transition-all cursor-pointer ${
                                  isAnswered
                                    ? 'border-[#F59E0B] bg-[#F59E0B] text-[#0E0F13]'
                                    : 'border-white/15 bg-[#222530] text-zinc-200 hover:border-white/35'
                                } ${isCurrent ? 'ring-2 ring-white ring-offset-2 ring-offset-[#15171E]' : ''}`}
                              >
                                {localIdx + 1}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="mt-4 border-t border-white/10 pt-3 text-[11px] text-zinc-400">
                  Amber: answered · White ring: current
                </p>
              </details>
            </aside>
          </div>
        )}

        {/* Step 5: Printable White JAMB CBT Result Sheet + Analytics + Certificate + Leaderboard */}
        {step === 5 && (
          <div className="mt-4 space-y-6">
            {/* Printable Official Result Sheet */}
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-2xl print:rounded-none print:border-0 print:shadow-none">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-[#F59E0B] bg-[#0E0F13] px-5 py-4 text-white">
                <div className="flex items-center gap-3">
                  <SiflMark className="h-9 w-auto" />
                  <div>
                    <p className="font-display text-base font-bold text-white">Senator Integrated Firm Limited</p>
                    <p className="text-xs italic text-[#F59E0B]">...Assured Success</p>
                  </div>
                </div>
                <div className="text-right text-xs text-zinc-300">
                  <p className="font-semibold text-white">
                    {autoSubmitted ? 'Auto-Submitted CBT Result' : 'JAMB CBT Mock Result'}
                  </p>
                  <p className="font-mono-tabular text-[#F59E0B]">Mock #{activeMockNumber} / 25</p>
                </div>
              </div>

              <div className="p-5 sm:p-7 space-y-6">
                {/* Candidate Metadata Grid (Access Code replaces ID Number) */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 print-avoid-break">
                  <div className="rounded-lg bg-zinc-100 px-3.5 py-2.5 text-xs text-zinc-600">
                    Candidate
                    <span className="mt-0.5 block font-semibold text-zinc-900 truncate">{fullName}</span>
                  </div>
                  <div className="rounded-lg bg-zinc-100 px-3.5 py-2.5 text-xs text-zinc-600">
                    Access Code
                    <span className="mt-0.5 block font-mono-tabular font-bold text-zinc-900 truncate">
                      {accessCode.toUpperCase()}
                    </span>
                  </div>
                  <div className="rounded-lg bg-zinc-100 px-3.5 py-2.5 text-xs text-zinc-600">
                    Department
                    <span className="mt-0.5 block font-semibold text-zinc-900 truncate">{department}</span>
                  </div>
                  <div className="rounded-lg bg-zinc-100 px-3.5 py-2.5 text-xs text-zinc-600">
                    Date &amp; Time Used
                    <span className="mt-0.5 block font-mono-tabular font-semibold text-zinc-900">
                      {new Date().toLocaleDateString()} · {usedMinutes} min
                    </span>
                  </div>
                </div>

                {/* Overall Score Banner */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#F59E0B] to-[#FFB020] p-5 text-[#0E0F13] print-avoid-break">
                  <div>
                    <p className="font-display text-4xl font-extrabold font-mono-tabular">
                      {finalScore400} <span className="text-lg font-bold">/ 400</span>
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="font-display text-lg font-bold">{overallBand.label}</p>
                    <p className="font-mono-tabular text-sm font-semibold">Overall {overallPct}%</p>
                  </div>
                </div>

                {/* Expectation Comparison Banner */}
                {expectedTarget > 0 && (
                  <div
                    className={`rounded-xl border p-4 text-xs leading-relaxed print-avoid-break ${
                      deltaFromTarget >= 0
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                        : 'border-amber-300 bg-amber-50 text-amber-950'
                    }`}
                  >
                    <p className="font-bold">
                      Performance vs YOUR JAMB SCORE (1) Expectation ({expectedTarget}/400):
                    </p>
                    <p className="mt-1">
                      {deltaFromTarget >= 0
                        ? `Strong progress! Your Mock #${activeMockNumber} score (${finalScore400}/400) met or exceeded your expectation by +${deltaFromTarget} points.`
                        : `Needs improvement: Your Mock #${activeMockNumber} score (${finalScore400}/400) is ${Math.abs(deltaFromTarget)} points below your expectation (${expectedTarget}/400). Review your weak topics below before Mock #${Math.min(25, activeMockNumber + 1)}.`}
                    </p>
                  </div>
                )}

                {/* Subject Breakdown Table */}
                <div className="overflow-x-auto print-avoid-break">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-200 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                        <th className="py-2.5 pr-4">Subject</th>
                        <th className="py-2.5 pr-4">Correct</th>
                        <th className="py-2.5 pr-4">Score</th>
                        <th className="py-2.5">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                      {subjectResults.map((r) => {
                        const b = getPerformanceBand(r.score100);
                        return (
                          <tr key={r.subject}>
                            <td className="py-2.5 pr-4 font-medium text-zinc-900">{r.subject}</td>
                            <td className="py-2.5 pr-4 font-mono-tabular text-zinc-700">
                              {r.correct} / {r.total}
                            </td>
                            <td className="py-2.5 pr-4 font-mono-tabular font-semibold text-zinc-900">
                              {r.score100} / 100
                            </td>
                            <td className={`py-2.5 font-semibold ${b.textClass}`}>{b.label}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* SVG Bar Chart: Exam Excellence by Subject */}
                <div className="print-avoid-break">
                  <h3 className="font-display text-base font-bold text-zinc-900">Exam excellence by subject</h3>
                  <div className="mt-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                    <svg
                      viewBox={`0 0 ${Math.max(400, subjectResults.length * 100)} 180`}
                      className="w-full h-44"
                      role="img"
                      aria-label="Subject performance chart"
                    >
                      <line
                        x1="28"
                        x2={Math.max(380, subjectResults.length * 100 - 20)}
                        y1="85"
                        y2="85"
                        stroke="#a1a1aa"
                        strokeDasharray="4"
                      />
                      <text
                        x={Math.max(380, subjectResults.length * 100 - 20)}
                        y="80"
                        fontSize="10"
                        textAnchor="end"
                        fill="#71717a"
                      >
                        50%
                      </text>
                      <line
                        x1="28"
                        x2={Math.max(380, subjectResults.length * 100 - 20)}
                        y1="150"
                        y2="150"
                        stroke="#71717a"
                      />
                      {subjectResults.map((r, idx) => {
                        const barHeight = Math.max(4, Math.round(r.score100 * 1.25));
                        const xPos = 44 + idx * 96;
                        const band = getPerformanceBand(r.score100);
                        const shortLabel = r.subject
                          .replace('Use of ', '')
                          .replace(' in English', '')
                          .replace('Financial ', 'Fin. ')
                          .slice(0, 12);
                        return (
                          <g key={r.subject}>
                            <rect
                              x={xPos}
                              y={150 - barHeight}
                              width="52"
                              height={barHeight}
                              rx="6"
                              fill={band.colorHex}
                            />
                            <text
                              x={xPos + 26}
                              y={143 - barHeight}
                              textAnchor="middle"
                              fontSize="11"
                              fontWeight="700"
                              fill="#18181b"
                            >
                              {r.score100}
                            </text>
                            <text
                              x={xPos + 26}
                              y="168"
                              textAnchor="middle"
                              fontSize="10"
                              fill="#3f3f46"
                            >
                              {shortLabel}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>

                {/* Topic Strengths & Weak Spots SVG Progress Rings */}
                <div className="print-avoid-break">
                  <h3 className="font-display text-base font-bold text-zinc-900">Topic strengths and weak spots</h3>
                  <p className="mt-1 text-xs text-zinc-600">
                    {weakTopics.length > 0 ? (
                      <>
                        Focus your revision on:{' '}
                        <span className="font-bold text-zinc-900">
                          {weakTopics
                            .slice(0, 6)
                            .map((w) => w.topic)
                            .join(', ')}
                        </span>
                        .
                      </>
                    ) : (
                      'No weak spots found across this mock. Keep up the momentum.'
                    )}
                  </p>

                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                    {topicStats.map((t) => {
                      const isWeak = t.pct < 50;
                      const strokeColor = isWeak ? '#dc2626' : t.pct < 75 ? '#f59e0b' : '#12a86b';
                      const dash = (t.pct * 1.131).toFixed(1);
                      return (
                        <div
                          key={`${t.subject}::${t.topic}`}
                          className={`flex items-center gap-3 rounded-xl p-2.5 text-xs ${
                            isWeak
                              ? 'border-2 border-dashed border-red-400 bg-red-50'
                              : 'border border-zinc-200 bg-white'
                          }`}
                        >
                          <svg viewBox="0 0 44 44" className="h-12 w-12 shrink-0">
                            <circle cx="22" cy="22" r="18" fill="none" stroke="#e4e4e7" strokeWidth="5" />
                            <circle
                              cx="22"
                              cy="22"
                              r="18"
                              fill="none"
                              stroke={strokeColor}
                              strokeWidth="5"
                              strokeLinecap="round"
                              strokeDasharray={`${dash} 113.1`}
                              transform="rotate(-90 22 22)"
                            />
                            <text
                              x="22"
                              y="25.5"
                              textAnchor="middle"
                              fontSize="10"
                              fontWeight="700"
                              fill="#18181b"
                            >
                              {t.pct}%
                            </text>
                          </svg>
                          <div className="min-w-0">
                            <p className="font-bold text-zinc-900 truncate">{t.topic}</p>
                            <p className="text-[11px] text-zinc-600 truncate">
                              {t.subject}
                              {isWeak ? ' · Weak spot' : ''}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Corrections Review */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-zinc-900">Corrections &amp; Explanations</h3>
                    <div className="flex gap-1.5 print:hidden">
                      <button
                        type="button"
                        onClick={() => setReviewFilter('missed')}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                          reviewFilter === 'missed'
                            ? 'bg-zinc-900 text-white'
                            : 'border border-zinc-300 text-zinc-700 hover:bg-zinc-100'
                        }`}
                      >
                        Missed ({questions.filter((q) => answers[q.id] !== q.correctIndex).length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewFilter('all')}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold cursor-pointer ${
                          reviewFilter === 'all'
                            ? 'bg-zinc-900 text-white'
                            : 'border border-zinc-300 text-zinc-700 hover:bg-zinc-100'
                        }`}
                      >
                        All ({questions.length})
                      </button>
                    </div>
                  </div>

                  {reviewQuestions.length === 0 ? (
                    <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
                      Every question in this mock was answered correctly!
                    </p>
                  ) : (
                    <div className="mt-3 space-y-2.5">
                      {reviewQuestions.map((q, idx) => {
                        const chosen = answers[q.id];
                        const isRight = chosen === q.correctIndex;
                        return (
                          <div
                            key={q.id}
                            className={`rounded-xl border p-3.5 text-xs leading-relaxed print-avoid-break ${
                              isRight ? 'border-emerald-200 bg-emerald-50/50' : 'border-red-200 bg-red-50/40'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
                              <span>
                                {q.subject} · Item {idx + 1}
                              </span>
                              <span className={`font-bold ${isRight ? 'text-emerald-700' : 'text-red-700'}`}>
                                {isRight ? 'Correct' : 'Missed'}
                              </span>
                            </div>
                            <p className="mt-1 font-semibold text-zinc-900">
                              <FormattedPrompt text={q.prompt} />
                            </p>
                            <p className="mt-1.5 text-zinc-700">
                              Your answer:{' '}
                              <span className="font-bold text-zinc-900">
                                {chosen == null ? 'Not answered' : q.options[chosen]}
                              </span>{' '}
                              · Correct answer:{' '}
                              <span className="font-bold text-emerald-800">{q.options[q.correctIndex]}</span>
                            </p>
                            {q.explanation && (
                              <p className="mt-1 text-zinc-600">
                                <span className="font-semibold text-zinc-800">Explanation:</span> {q.explanation}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <p className="border-t border-zinc-200 pt-4 text-center text-[11px] text-zinc-500">
                  Senator Integrated Firm Limited (SIFL) · Assured Success · Official CBT Performance Slip
                </p>
              </div>
            </div>

            {/* Print, Download, Certificate & Navigation Actions */}
            <div className="flex flex-wrap items-center gap-3 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-3 text-xs font-bold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer whitespace-nowrap"
              >
                <Printer className="h-4 w-4" />
                Print / Save as PDF
              </button>

              <button
                type="button"
                onClick={handleDownloadResultCopy}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#15171E] px-5 py-3 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer whitespace-nowrap"
              >
                <Download className="h-4 w-4 text-[#F59E0B]" />
                Download copy
              </button>

              {!certificate && (
                <button
                  type="button"
                  onClick={handleGenerateCertificate}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#F59E0B]/50 bg-[#1F180D] px-5 py-3 text-xs font-bold text-[#F59E0B] hover:bg-[#2A2010] cursor-pointer whitespace-nowrap"
                >
                  <Award className="h-4 w-4" />
                  Generate Mock #{activeMockNumber} Certificate
                </button>
              )}

              {nextMockNumber <= 25 && (
                <button
                  type="button"
                  onClick={resetForNextAttempt}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#15171E] px-5 py-3 text-xs font-semibold text-zinc-200 hover:bg-white/10 cursor-pointer whitespace-nowrap"
                >
                  Prepare Next Mock (#{nextMockNumber})
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="ml-auto inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-xs font-semibold text-zinc-300 hover:bg-white/5 cursor-pointer whitespace-nowrap"
              >
                Back to Dashboard
              </button>
            </div>

            {certificate && (
              <div className="rounded-2xl border border-white/10 bg-[#16181F] p-6 print:hidden">
                <h3 className="mb-4 font-display text-lg font-semibold text-white">
                  Official SIFL Certificate Ready (Mock #{certificate.mockNumber || activeMockNumber})
                </h3>
                <CertificateCanvas certificate={certificate} />
              </div>
            )}

            <div className="rounded-2xl border border-white/10 bg-[#16181F] p-6 print:hidden">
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
                      <span className="font-medium text-white">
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

      {/* Floating Scientific Calculator (Step 4) */}
      {step === 4 && calcOpen && (
        <div
          className="fixed bottom-20 right-4 z-40 w-64 rounded-2xl border-2 border-[#F59E0B] bg-[#0B0C10] p-3.5 text-white shadow-2xl print:hidden"
          role="dialog"
          aria-label="CBT Scientific Calculator"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold text-zinc-200">CBT Calculator</span>
            <button
              type="button"
              onClick={() => setCalcOpen(false)}
              className="rounded p-1 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close calculator"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <input
            type="text"
            readOnly
            value={calcExpr || '0'}
            className="mt-2.5 w-full rounded-lg border border-white/10 bg-[#15171E] px-3 py-2 text-right font-mono-tabular text-xl font-bold text-[#FFB020] focus:outline-none"
          />
          <div className="mt-2.5 grid grid-cols-4 gap-1.5">
            {['C', '(', ')', '⌫', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '^', '+', '√', '%', 'x²', '='].map(
              (k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleCalcKey(k)}
                  className={`rounded-lg py-2.5 font-mono-tabular text-xs font-bold transition-colors cursor-pointer ${
                    k === '='
                      ? 'bg-[#F59E0B] text-[#0E0F13] hover:bg-[#FFB020]'
                      : ['÷', '×', '−', '+', '^', '√', '%', 'x²', '(', ')'].includes(k)
                        ? 'bg-[#252834] text-[#FFB020] hover:bg-[#2F3342]'
                        : k === 'C' || k === '⌫'
                          ? 'bg-red-950/60 text-red-200 hover:bg-red-900/70'
                          : 'bg-[#1A1D26] text-white hover:bg-[#252834]'
                  }`}
                >
                  {k}
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* Submit Exam Confirmation Modal (Step 4) */}
      {step === 4 && showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 print:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border-2 border-[#F59E0B] bg-[#16181F] p-6 text-white shadow-2xl">
            <h3 className="font-display text-xl font-bold text-white">Submit Mock #{activeMockNumber}?</h3>
            <p className="mt-2 text-sm text-zinc-300 leading-relaxed">
              {unansweredCount > 0 ? (
                <>
                  You still have <span className="font-mono-tabular font-bold text-[#F59E0B]">{unansweredCount}</span>{' '}
                  unanswered question{unansweredCount > 1 ? 's' : ''}. Unanswered questions score zero.
                </>
              ) : (
                'You have answered every question in this examination.'
              )}
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 rounded-xl border border-white/15 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/10 cursor-pointer"
              >
                Go Back
              </button>
              <button
                type="button"
                onClick={() => finalizeExam(false)}
                className="flex-1 rounded-xl bg-[#F59E0B] py-2.5 text-xs font-bold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer"
              >
                Submit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
