import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Check,
  Copy,
  DownloadCloud,
  FileText,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  MonitorPlay,
  Phone,
  ShieldAlert,
  Sparkles,
  Star,
  Target,
  Unlock,
  Users,
  Video,
  X,
} from 'lucide-react';
import { NotificationBell } from '../components/NotificationBell';
import { useAuth } from '../context/AuthContext';
import { DEPT_SUBJECTS_LOOKUP } from '../data/questionBank';
import { db, handleFirestoreError, OperationType, PRIMARY_CALL_PHONE, PRIMARY_WHATSAPP_PHONE } from '../lib/firebase';
import {
  getLocalPracticeHistory,
  getOfflineQuestions,
  isOfflinePracticeEnabled,
  saveQuestionsOffline,
  setOfflinePracticeEnabled,
} from '../lib/offlineCache';
import { useRouter } from '../lib/router';
import {
  claimUniquePhoneNumber,
  extractPrimaryDepartments,
  fetchQuestionsByDept,
  normalizePhoneDigits,
  normalizePhoneDigitsSafe,
  resolveStudentDepartments,
  respondToAccessCode,
} from '../lib/siflService';
import type { CertificateRecord, MockAttempt, PrimaryDepartmentName } from '../types/sifl';

const JAMB_YEARS = Array.from({ length: 13 }, (_, i) => 2019 + i); // 2019..2031

export const StudentDashboard: React.FC = () => {
  const { profile, firebaseUser, accessCodes, globalConfig, logout, refreshProfile } = useAuth();
  const { navigate } = useRouter();
  const [attempts, setAttempts] = useState<MockAttempt[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [referralCount, setReferralCount] = useState(0);
  const [offlineEnabled, setOfflineEnabled] = useState(isOfflinePracticeEnabled());
  const [offlineCount, setOfflineCount] = useState(getOfflineQuestions().length);
  const [copiedKey, setCopiedKey] = useState('');

  // Dynamic calendar check (2027 active preparation baseline, shifts forward automatically with calendar)
  const activeJambYear = Math.max(2027, new Date().getFullYear());
  const [selectedYear, setSelectedYear] = useState<number>(profile?.jambYear || activeJambYear);
  const [profileCodeInput, setProfileCodeInput] = useState(profile?.profileCode || '');
  const [regNumberInput, setRegNumberInput] = useState(profile?.regNumber || '');
  const [score1Input, setScore1Input] = useState(
    profile?.expectedJambScore ? String(profile.expectedJambScore) : ''
  );
  const [score2Input, setScore2Input] = useState(
    profile?.realJambScore !== undefined ? String(profile.realJambScore) : ''
  );
  const [savingField, setSavingField] = useState('');
  const [saveNotice, setSaveNotice] = useState('');
  const [phoneGateInput, setPhoneGateInput] = useState(profile?.phone || '');
  const [phoneConflictMsg, setPhoneConflictMsg] = useState('');
  const [savingPhone, setSavingPhone] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  // Department conflict, What's New, Access Code Accept/Reject & JAMB Subject Combination state
  const [conflictChoice, setConflictChoice] = useState<PrimaryDepartmentName>('Science');
  const [savingConflict, setSavingConflict] = useState(false);
  const [dismissingWhatsNew, setDismissingWhatsNew] = useState(false);
  const [respondingCodeId, setRespondingCodeId] = useState('');
  const [comboElectives, setComboElectives] = useState<string[]>([]);
  const [savingCombo, setSavingCombo] = useState(false);
  const [comboError, setComboError] = useState('');
  const [comboSavedMsg, setComboSavedMsg] = useState('');

  useEffect(() => {
    if (!profile) return;
    setSelectedYear(profile.jambYear || activeJambYear);
    setProfileCodeInput(profile.profileCode || '');
    setRegNumberInput(profile.regNumber || '');
    if (profile.expectedJambScore) setScore1Input(String(profile.expectedJambScore));
    if (profile.realJambScore !== undefined) setScore2Input(String(profile.realJambScore));
    const primaries = extractPrimaryDepartments(profile.departments);
    if (primaries.length > 0) {
      setConflictChoice(primaries[0]);
    }
    if (Array.isArray(profile.jambSubjects) && profile.jambSubjects.length > 0) {
      setComboElectives(profile.jambSubjects.filter((s) => s !== 'Use of English'));
    } else {
      setComboElectives([]);
    }
  }, [
    profile?.jambYear,
    profile?.profileCode,
    profile?.regNumber,
    profile?.expectedJambScore,
    profile?.realJambScore,
    profile?.departments,
    profile?.jambSubjects,
  ]);

  useEffect(() => {
    if (!firebaseUser || !profile) return;

    getDocs(query(collection(db, 'mockAttempts'), where('userId', '==', firebaseUser.uid)))
      .then((snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as MockAttempt[];
        setAttempts(list);
      })
      .catch(() => {});

    getDocs(query(collection(db, 'certificates'), where('userId', '==', firebaseUser.uid)))
      .then((snap) => {
        setCertificates(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as CertificateRecord[]);
      })
      .catch(() => {});

    if (profile.referralCode) {
      getDoc(doc(db, 'referralCodes', profile.referralCode))
        .then((snap) => {
          if (snap.exists()) setReferralCount(Number(snap.data().referralCount || 0));
        })
        .catch(() => {});
    }

    if (profile.role === 'student') {
      const digits = normalizePhoneDigitsSafe(profile.phone);
      if (digits.length >= 10 && digits.length <= 15) {
        claimUniquePhoneNumber({
          phone: digits,
          uid: profile.uid,
          email: profile.email,
        })
          .then(() => setPhoneConflictMsg(''))
          .catch((err) => {
            setPhoneConflictMsg(
              err instanceof Error ? err.message : 'Please confirm your unique phone number.'
            );
          });
      }
    }
  }, [firebaseUser, profile?.uid, profile?.phone]);

  if (!profile) {
    return (
      <div className="sifl-hero-glow min-h-screen flex items-center justify-center p-6 text-white">
        <div className="max-w-md rounded-2xl border border-white/10 bg-[#16181F] p-8 text-center">
          <h1 className="font-display text-xl font-bold">Student Portal Sign-In Required</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Sign in to view your access codes, 25-mock progress, and admission targets.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="mt-5 rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0E0F13] cursor-pointer"
          >
            Go to Portal Login
          </button>
        </div>
      </div>
    );
  }

  const normalizedPhone = normalizePhoneDigitsSafe(profile.phone);
  const needsCompulsoryPhone =
    profile.role === 'student' &&
    (normalizedPhone.length < 10 || normalizedPhone.length > 15 || Boolean(phoneConflictMsg));

  const handleSaveCompulsoryPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError('');
    setSavingPhone(true);
    try {
      const cleanDigits = normalizePhoneDigits(phoneGateInput);
      await claimUniquePhoneNumber({
        phone: cleanDigits,
        uid: profile.uid,
        email: profile.email,
        previousPhone: profile.phone,
      });
      try {
        await updateDoc(doc(db, 'users', profile.uid), {
          phone: cleanDigits,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${profile.uid}`);
      }
      setPhoneConflictMsg('');
      await refreshProfile();
    } catch (err) {
      setPhoneError(err instanceof Error ? err.message : 'Unable to save phone number.');
    } finally {
      setSavingPhone(false);
    }
  };

  if (needsCompulsoryPhone) {
    return (
      <div className="sifl-hero-glow min-h-screen flex items-center justify-center p-6 text-white">
        <form
          onSubmit={handleSaveCompulsoryPhone}
          className="w-full max-w-md rounded-2xl border border-[#F59E0B]/40 bg-[#16181F] p-6 sm:p-8 space-y-4 shadow-2xl"
        >
          <div className="flex items-center gap-2.5 text-[#F59E0B]">
            <Phone className="h-5 w-5" />
            <h1 className="font-display text-xl font-bold text-white">
              Compulsory Phone Number Required
            </h1>
          </div>
          <p className="text-xs leading-relaxed text-zinc-400">
            Every SIFL student must register one unique, valid phone number so duplicate accounts cannot be created.
          </p>
          {phoneConflictMsg && (
            <p className="rounded-lg border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-200">
              {phoneConflictMsg}
            </p>
          )}
          <div>
            <label className="block text-xs font-medium text-zinc-300">
              Your Phone / WhatsApp Number (10–15 digits)
            </label>
            <input
              type="tel"
              required
              value={phoneGateInput}
              onChange={(e) => setPhoneGateInput(e.target.value)}
              placeholder="e.g. 08012345678"
              className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
            />
          </div>
          {phoneError && <p className="text-xs text-red-400">{phoneError}</p>}
          <button
            type="submit"
            disabled={savingPhone}
            className="w-full rounded-lg bg-[#F59E0B] py-2.5 text-sm font-semibold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-50 cursor-pointer"
          >
            {savingPhone ? 'Verifying & Saving...' : 'Verify Phone & Open Portal'}
          </button>
          <button
            type="button"
            onClick={() => logout().then(() => navigate('/login'))}
            className="w-full text-center text-xs text-zinc-400 hover:text-white cursor-pointer"
          >
            Sign Out
          </button>
        </form>
      </div>
    );
  }

  const practiceHistory = getLocalPracticeHistory();

  const handleYearChange = async (yr: number) => {
    setSelectedYear(yr);
    setSaveNotice('');
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        jambYear: yr,
        updatedAt: serverTimestamp(),
      });
      await refreshProfile();
    } catch {
      // ignore offline toggle
    }
  };

  const handleSaveStudentRecords = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveNotice('');
    setSavingField('records');
    try {
      const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (!profile.profileCodeLocked) payload.profileCode = profileCodeInput.trim();
      if (!profile.regNumberLocked) payload.regNumber = regNumberInput.trim().toUpperCase();

      if (score1Input.trim()) {
        const val1 = Math.max(0, Math.min(400, Math.round(Number(score1Input))));
        if (!Number.isNaN(val1)) payload.expectedJambScore = val1;
      }
      if (profile.realJambScoreUnlocked && score2Input.trim()) {
        const val2 = Math.max(0, Math.min(400, Math.round(Number(score2Input))));
        if (!Number.isNaN(val2)) payload.realJambScore = val2;
      }

      await updateDoc(doc(db, 'users', profile.uid), payload);
      await refreshProfile();
      setSaveNotice('Academic profile & JAMB score targets updated.');
    } catch (err) {
      setSaveNotice(err instanceof Error ? err.message : 'Could not save changes.');
    } finally {
      setSavingField('');
    }
  };

  const handleToggleOffline = async () => {
    const next = !offlineEnabled;
    setOfflineEnabled(next);
    setOfflinePracticeEnabled(next);
    if (next) {
      const qs = await fetchQuestionsByDept();
      const count = saveQuestionsOffline(qs);
      setOfflineCount(count);
    }
  };

  const copyText = (val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedKey(val);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const referralProgress = referralCount % 3;
  const completedMocks = Array.isArray(profile.completedMocks) ? profile.completedMocks : [];
  const overallMockAvg =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + (a.score || 0), 0) / attempts.length)
      : null;

  const isExamPassed = selectedYear < activeJambYear;
  const isExamUpcoming = selectedYear > activeJambYear;

  const primaryDepts = extractPrimaryDepartments(profile.departments);
  const hasDeptConflict = profile.role !== 'primary_admin' && primaryDepts.length > 1;
  const activePrimaryDept: PrimaryDepartmentName = primaryDepts[0] || 'Science';
  const electivePool = (DEPT_SUBJECTS_LOOKUP[activePrimaryDept] || []).filter(
    (s) => s !== 'Use of English'
  );
  const showWhatsNewModal =
    !hasDeptConflict && profile.role === 'student' && !profile.seenWhatsNewV2;

  const pendingAccessCode =
    !hasDeptConflict && !showWhatsNewModal
      ? accessCodes.find((ac) => ac.studentStatus === 'pending')
      : undefined;

  const primaryAccessCode = accessCodes[0];

  const handleResolveDeptConflict = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConflict(true);
    try {
      await resolveStudentDepartments(profile.uid, conflictChoice);
      await refreshProfile();
    } finally {
      setSavingConflict(false);
    }
  };

  const handleDismissWhatsNew = async () => {
    setDismissingWhatsNew(true);
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        seenWhatsNewV2: true,
        updatedAt: serverTimestamp(),
      });
      await refreshProfile();
    } catch {
      // ignore offline
    } finally {
      setDismissingWhatsNew(false);
    }
  };

  const handleAccessCodeDecision = async (status: 'accepted' | 'rejected') => {
    if (!pendingAccessCode) return;
    setRespondingCodeId(pendingAccessCode.code);
    try {
      await respondToAccessCode({
        codeId: pendingAccessCode.code,
        status,
        studentName: profile.name,
        studentEmail: profile.email,
        department: pendingAccessCode.department,
      });
    } finally {
      setRespondingCodeId('');
    }
  };

  const toggleComboElective = (subj: string) => {
    if (profile.subjectComboLocked) return;
    setComboError('');
    setComboSavedMsg('');
    setComboElectives((prev) => {
      if (prev.includes(subj)) return prev.filter((item) => item !== subj);
      if (prev.length >= 3) {
        setComboError('Select strictly 3 elective subjects alongside Use of English.');
        return prev;
      }
      return [...prev, subj];
    });
  };

  const handleLockJambCombo = async () => {
    setComboError('');
    setComboSavedMsg('');
    if (comboElectives.length !== 3) {
      setComboError('Please pick exactly 3 elective subjects alongside Use of English.');
      return;
    }
    setSavingCombo(true);
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        jambSubjects: ['Use of English', ...comboElectives],
        subjectComboLocked: true,
        updatedAt: serverTimestamp(),
      });
      await refreshProfile();
      setComboSavedMsg('JAMB subject combination locked. Contact SIFL Admin if you ever need a reset.');
    } catch (err) {
      setComboError(err instanceof Error ? err.message : 'Unable to lock subject combination.');
    } finally {
      setSavingCombo(false);
    }
  };

  return (
    <div className="sifl-hero-glow min-h-screen py-8 text-white">
      {/* Blocking 2-Department Conflict Resolution Modal */}
      {hasDeptConflict && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm">
          <form
            onSubmit={handleResolveDeptConflict}
            className="w-full max-w-md rounded-2xl border-2 border-[#F59E0B] bg-[#16181F] p-6 shadow-2xl space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-white">
              Select 1 Primary Department to Continue
            </h2>
            <p className="text-xs leading-relaxed text-zinc-300">
              Your account is currently enrolled in multiple departments ({primaryDepts.join(', ')}). SIFL policy now requires strictly <strong>one primary department</strong> plus the universal <strong>General</strong> class. Choose the department you want to keep below (all others will be forfeited).
            </p>
            <div className="grid grid-cols-1 gap-2">
              {primaryDepts.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setConflictChoice(dept)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold cursor-pointer ${
                    conflictChoice === dept
                      ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                      : 'border-white/10 bg-[#0E0F13] text-zinc-300'
                  }`}
                >
                  <span>{dept} + General</span>
                  {conflictChoice === dept && <Check className="h-4 w-4" />}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={savingConflict}
              className="w-full rounded-xl bg-[#F59E0B] py-3 text-sm font-bold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-50 cursor-pointer"
            >
              {savingConflict ? 'Updating Department...' : `Keep ${conflictChoice} & Forfeit Others`}
            </button>
          </form>
        </div>
      )}

      {/* One-Time What's New Modal for Existing Scholars */}
      {showWhatsNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[#F59E0B]/50 bg-[#16181F] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-[#F59E0B]">
                <Sparkles className="h-5 w-5" />
                <h2 className="font-display text-xl font-bold text-white">What&rsquo;s New on SIFL Portal</h2>
              </div>
              <button
                type="button"
                onClick={handleDismissWhatsNew}
                className="rounded-lg p-1 text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="space-y-2.5 text-xs leading-relaxed text-zinc-300 list-disc pl-5">
              <li>
                <strong className="text-white">Single Primary Department + General Class:</strong> Everyone belongs automatically to the General class alongside 1 primary department (Art, Commercial, or Science).
              </li>
              <li>
                <strong className="text-white">One-Time Locked JAMB Subject Combination:</strong> Pick Use of English + 3 subjects once right on your dashboard before sitting Mock CBT.
              </li>
              <li>
                <strong className="text-white">Direct Access Code Workflow:</strong> Your Access Code is prominently displayed at the top of your portal with Accept/Reject confirmation and Admin approval status.
              </li>
              <li>
                <strong className="text-white">Expanded 2,200+ Non-Repeating Question Bank &amp; Live News:</strong> Real-time Nigerian education news links and fresh questions across all 25 sequential mocks.
              </li>
            </ul>
            <button
              type="button"
              disabled={dismissingWhatsNew}
              onClick={handleDismissWhatsNew}
              className="w-full rounded-xl bg-[#F59E0B] py-2.5 text-sm font-bold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer"
            >
              {dismissingWhatsNew ? 'Saving...' : 'Got It — Continue to Dashboard'}
            </button>
          </div>
        </div>
      )}

      {/* Pending Access Code Accept / Reject Modal */}
      {pendingAccessCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border-2 border-[#F59E0B] bg-[#16181F] p-6 shadow-2xl space-y-4 text-center">
            <KeyRound className="mx-auto h-8 w-8 text-[#F59E0B]" />
            <h2 className="font-display text-xl font-bold text-white">
              Your Department Access Code Is Ready
            </h2>
            <p className="text-xs text-zinc-400">
              Assigned for <strong className="text-white">{pendingAccessCode.department}</strong> Department. Accept this code so SIFL Administration can approve it for JAMB CBT Mock access.
            </p>
            <div className="rounded-xl border border-[#F59E0B]/40 bg-[#0E0F13] py-4 px-3">
              <p className="font-mono-tabular text-2xl font-extrabold tracking-wider text-[#F59E0B]">
                {pendingAccessCode.code}
              </p>
            </div>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                disabled={respondingCodeId === pendingAccessCode.code}
                onClick={() => handleAccessCodeDecision('rejected')}
                className="flex-1 rounded-xl border border-red-500/40 bg-red-950/30 py-2.5 text-xs font-bold text-red-300 hover:bg-red-950/50 cursor-pointer"
              >
                Reject Code
              </button>
              <button
                type="button"
                disabled={respondingCodeId === pendingAccessCode.code}
                onClick={() => handleAccessCodeDecision('accepted')}
                className="flex-1 rounded-xl bg-[#F59E0B] py-2.5 text-xs font-bold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer"
              >
                {respondingCodeId === pendingAccessCode.code ? 'Saving...' : 'Accept Code'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs text-[#F59E0B]">
                {profile.memberId} · Departments: {profile.departments.join(', ')}
              </p>
              {profile.isBestStudent && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#F59E0B]/50 bg-[#F59E0B]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#F59E0B]">
                  <Star className="h-3 w-3 fill-[#F59E0B]" />
                  BEST STUDENT HONOUR
                </span>
              )}
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Welcome, {profile.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <NotificationBell />
            {(profile.role === 'primary_admin' || profile.role === 'partner_admin') && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="rounded-lg border border-[#F59E0B]/50 bg-[#F59E0B]/10 px-3.5 py-2 text-xs font-semibold text-[#F59E0B] cursor-pointer"
              >
                Admin Console
              </button>
            )}
            {(profile.role === 'tutor' || profile.isTutor) && (
              <button
                type="button"
                onClick={() => navigate('/tutor')}
                className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Tutor Console
              </button>
            )}
            <button
              type="button"
              onClick={() => logout().then(() => navigate('/'))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#16181F] px-3.5 py-2 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* JAMB Examination Year Selector (2019–2031) */}
        <div className="rounded-xl border border-white/10 bg-[#16181F] p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#F59E0B] flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              JAMB Examination Year Calibration (Calendar Active Cycle: {activeJambYear})
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Select your target JAMB examination year (2019 – 2031).
            </p>
          </div>
          <select
            value={selectedYear}
            onChange={(e) => handleYearChange(Number(e.target.value))}
            className="rounded-lg border border-white/15 bg-[#0E0F13] px-4 py-2.5 font-mono-tabular text-sm font-semibold text-white focus:border-[#F59E0B] focus:outline-none"
          >
            {JAMB_YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr} UTME Session
              </option>
            ))}
          </select>
        </div>

        {/* Lower than 2027 -> EXAM YEAR PASSED and hide rest of student dashboard */}
        {isExamPassed ? (
          <div className="rounded-2xl border border-red-500/40 bg-[#16181F] p-10 text-center space-y-3">
            <p className="font-mono-tabular text-xs font-semibold text-red-400">
              SELECTED YEAR: {selectedYear} · CURRENT CYCLE: {activeJambYear}
            </p>
            <h2 className="font-display text-3xl font-bold text-white tracking-tight">
              EXAM YEAR PASSED
            </h2>
            <p className="mx-auto max-w-md text-sm text-zinc-400">
              The {selectedYear} JAMB examination cycle has already concluded. Select {activeJambYear} above if you are currently preparing for the upcoming JAMB examination.
            </p>
          </div>
        ) : (
          <>
            {/* Above 2027 -> EXAM YEAR UPCOMING notice */}
            {isExamUpcoming && (
              <div className="rounded-xl border border-sky-500/40 bg-sky-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-base font-bold text-sky-300">
                    EXAM YEAR UPCOMING — {selectedYear} UTME Track
                  </p>
                  <p className="text-xs text-sky-200/80">
                    You selected {selectedYear}, which is ahead of the active {activeJambYear} JAMB preparation cycle. Early practice remains available.
                  </p>
                </div>
                <span className="rounded-lg border border-sky-400/40 bg-sky-900/40 px-3 py-1.5 font-mono-tabular text-xs font-bold text-sky-200">
                  UPCOMING ({selectedYear})
                </span>
              </div>
            )}

            {/* Pending Tutor Application Status */}
            {profile.tutorStatus === 'pending' && (
              <div className="rounded-xl border border-amber-500/40 bg-[#1B170E] p-4 text-xs text-amber-200">
                <strong className="text-[#F59E0B]">Tutor Application Pending Approval:</strong> Your request to join SIFL faculty is awaiting Admin verification. Once approved, your official Tutor Code will arrive in your Notifications bell above.
              </div>
            )}

            {profile.disqualified && (
              <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-4 text-xs text-red-200">
                <strong>Notice:</strong> Your account is currently flagged as disqualified from Mock Examinations by an instructor/admin. Contact {PRIMARY_CALL_PHONE} or WhatsApp {PRIMARY_WHATSAPP_PHONE} for resolution.
              </div>
            )}

            {/* Bold Prominent Access Code Banner */}
            <div className="rounded-2xl border-2 border-[#F59E0B]/60 bg-[#1B170D] p-5 sm:p-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#F59E0B]">
                  Your Official Mock Access Code ({activePrimaryDept} + General)
                </p>
                {primaryAccessCode ? (
                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    <span className="font-mono-tabular text-2xl sm:text-3xl font-extrabold tracking-wide text-white">
                      {primaryAccessCode.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(primaryAccessCode.code)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#0E0F13] px-2.5 py-1 text-xs font-semibold text-zinc-200 hover:border-[#F59E0B] cursor-pointer"
                    >
                      {copiedKey === primaryAccessCode.code ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <p className="mt-1 text-sm font-semibold text-zinc-300">
                    Code generation pending — contact Admin or refresh shortly.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {primaryAccessCode ? (
                  primaryAccessCode.active && primaryAccessCode.adminApproved !== false ? (
                    <span className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-3 py-1.5 text-xs font-bold text-emerald-300">
                      Admin Approved · Active for CBT
                    </span>
                  ) : primaryAccessCode.studentStatus === 'rejected' ? (
                    <span className="rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-1.5 text-xs font-bold text-red-300">
                      Rejected — Awaiting Admin Resend
                    </span>
                  ) : primaryAccessCode.studentStatus === 'accepted' ? (
                    <span className="rounded-lg border border-amber-500/40 bg-amber-950/40 px-3 py-1.5 text-xs font-bold text-[#F59E0B]">
                      Accepted · Awaiting Admin Approval
                    </span>
                  ) : (
                    <span className="rounded-lg border border-[#F59E0B]/50 bg-[#0E0F13] px-3 py-1.5 text-xs font-bold text-[#F59E0B]">
                      Pending Your Confirmation
                    </span>
                  )
                ) : null}
              </div>
            </div>

            {/* One-Time Locked JAMB Subject Combination Picker */}
            <div className="rounded-2xl border border-white/10 bg-[#16181F] p-5 sm:p-6 space-y-4">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
                    {profile.subjectComboLocked ? (
                      <Lock className="h-4 w-4 text-[#F59E0B]" />
                    ) : (
                      <Unlock className="h-4 w-4 text-emerald-400" />
                    )}
                    JAMB Subject Combination ({activePrimaryDept} Department)
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400">
                    {profile.subjectComboLocked
                      ? 'Locked for Mock CBT. Only SIFL Administration can reset your subject combination.'
                      : 'Choose strictly 3 elective subjects alongside Use of English once. Once locked, you cannot change them without Admin reset.'}
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-semibold text-[#F59E0B] shrink-0">
                  {profile.subjectComboLocked
                    ? `${(profile.jambSubjects || []).length} / 4 Locked`
                    : `${comboElectives.length} / 3 Electives Selected`}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="rounded-lg border border-dashed border-[#F59E0B]/70 bg-[#F59E0B]/15 px-3.5 py-2 text-xs font-bold text-[#F59E0B]">
                  Use of English (Compulsory)
                </span>
                {electivePool.map((subj) => {
                  const isSelected = profile.subjectComboLocked
                    ? (profile.jambSubjects || []).includes(subj)
                    : comboElectives.includes(subj);
                  return (
                    <button
                      key={subj}
                      type="button"
                      disabled={Boolean(profile.subjectComboLocked)}
                      onClick={() => toggleComboElective(subj)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        profile.subjectComboLocked ? 'cursor-default' : 'cursor-pointer'
                      } ${
                        isSelected
                          ? 'border-[#F59E0B] bg-[#F59E0B] text-[#0E0F13]'
                          : 'border-white/10 bg-[#0E0F13] text-zinc-400 hover:border-white/25'
                      }`}
                    >
                      {subj}
                    </button>
                  );
                })}
              </div>

              {comboError && <p className="text-xs text-red-400">{comboError}</p>}
              {comboSavedMsg && <p className="text-xs text-emerald-400">{comboSavedMsg}</p>}

              {!profile.subjectComboLocked && (
                <button
                  type="button"
                  disabled={savingCombo || comboElectives.length !== 3}
                  onClick={handleLockJambCombo}
                  className="rounded-lg bg-[#F59E0B] px-5 py-2.5 text-xs font-bold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-40 cursor-pointer"
                >
                  {savingCombo ? 'Locking Subjects...' : 'Confirm & Lock My 4 JAMB Subjects'}
                </button>
              )}
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
              {[
                { label: '5 Daily Practice', icon: BookOpen, to: '/practice', highlight: false },
                {
                  label: globalConfig.isMockEnabled
                    ? `Mock CBT (${Math.min(25, completedMocks.length + 1)}/25)`
                    : 'Mock Locked',
                  icon: MonitorPlay,
                  to: '/mock',
                  highlight: true,
                },
                { label: 'PUTME Portal', icon: ShieldAlert, to: '/putme', highlight: false },
                { label: 'Virtual Classes', icon: Video, to: '/virtual-class', highlight: false },
                { label: 'SIFL Library', icon: FileText, to: '/library', highlight: false },
                { label: 'Certificates', icon: Award, to: '/certificates', highlight: false },
                { label: 'Support Desk', icon: MessageSquare, to: '/support', highlight: false },
              ].map((item) => (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => navigate(item.to)}
                  className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    item.highlight
                      ? 'border-[#F59E0B]/50 bg-[#1C170D] hover:border-[#F59E0B]'
                      : 'border-white/10 bg-[#16181F] hover:border-white/25'
                  }`}
                >
                  <item.icon className="h-5 w-5 text-[#F59E0B]" />
                  <span className="text-xs font-semibold text-white">{item.label}</span>
                </button>
              ))}
            </div>

            {/* JAMB Credentials & Score Targets (1) & (2) */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleSaveStudentRecords}
                className="lg:col-span-7 rounded-xl border border-white/10 bg-[#16181F] p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-white flex items-center gap-2">
                    <Target className="h-4 w-4 text-[#F59E0B]" />
                    JAMB Credentials & Score Tracker
                  </h2>
                  <span className="text-[11px] text-zinc-400">
                    Mocks Done: <strong className="text-[#F59E0B]">{completedMocks.length} / 25</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Profile Code */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label className="font-medium text-zinc-300">JAMB Profile Code</label>
                      <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400">
                        {profile.profileCodeLocked ? (
                          <>
                            <Lock className="h-3 w-3 text-amber-400" /> Locked by Admin
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3 w-3 text-emerald-400" /> Editable
                          </>
                        )}
                      </span>
                    </div>
                    <input
                      type="text"
                      disabled={Boolean(profile.profileCodeLocked)}
                      value={profileCodeInput}
                      onChange={(e) => setProfileCodeInput(e.target.value)}
                      placeholder="10-digit JAMB Profile Code"
                      className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 font-mono-tabular text-sm text-white disabled:opacity-60 focus:border-[#F59E0B] focus:outline-none"
                    />
                  </div>

                  {/* Registration Number */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label className="font-medium text-zinc-300">JAMB Registration Number</label>
                      <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400">
                        {profile.regNumberLocked ? (
                          <>
                            <Lock className="h-3 w-3 text-amber-400" /> Locked by Admin
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3 w-3 text-emerald-400" /> Editable
                          </>
                        )}
                      </span>
                    </div>
                    <input
                      type="text"
                      disabled={Boolean(profile.regNumberLocked)}
                      value={regNumberInput}
                      onChange={(e) => setRegNumberInput(e.target.value.toUpperCase())}
                      placeholder="e.g. 2027123456AB"
                      className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 font-mono-tabular text-sm text-white disabled:opacity-60 focus:border-[#F59E0B] focus:outline-none"
                    />
                  </div>

                  {/* YOUR JAMB SCORE (1) */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label className="font-semibold text-[#F59E0B]">YOUR JAMB SCORE (1) — Expectation</label>
                      <span className="text-[10px] text-emerald-400">Compulsory for Mock</span>
                    </div>
                    <input
                      type="number"
                      min={100}
                      max={400}
                      value={score1Input}
                      onChange={(e) => setScore1Input(e.target.value)}
                      placeholder="Target score e.g. 310"
                      className="w-full rounded-lg border border-[#F59E0B]/40 bg-[#0E0F13] px-3.5 py-2.5 font-mono-tabular text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                    />
                  </div>

                  {/* YOUR JAMB SCORE (2) */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <label className="font-semibold text-white">YOUR JAMB SCORE (2) — Real Score</label>
                      <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400">
                        {profile.realJambScoreUnlocked ? (
                          <>
                            <Unlock className="h-3 w-3 text-emerald-400" /> Opened by Admin
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3 text-amber-400" /> Locked by Admin
                          </>
                        )}
                      </span>
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={400}
                      disabled={!profile.realJambScoreUnlocked}
                      value={score2Input}
                      onChange={(e) => setScore2Input(e.target.value)}
                      placeholder={
                        profile.realJambScoreUnlocked
                          ? 'Enter official JAMB score (/400)'
                          : 'Awaiting Admin Unlock after JAMB'
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 font-mono-tabular text-sm text-white disabled:opacity-55 focus:border-[#F59E0B] focus:outline-none"
                    />
                  </div>
                </div>

                {saveNotice && <p className="text-xs text-emerald-400">{saveNotice}</p>}

                <button
                  type="submit"
                  disabled={savingField === 'records'}
                  className="rounded-lg bg-[#F59E0B] px-5 py-2.5 text-xs font-bold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-50 cursor-pointer"
                >
                  {savingField === 'records' ? 'Saving...' : 'Save JAMB Profile & Scores'}
                </button>
              </form>

              {/* Score Comparison Analytics Card */}
              <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#16181F] p-6 flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-white">
                    Expectation vs Mock vs Real JAMB Analysis
                  </h2>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg border border-white/10 bg-[#0E0F13] p-3">
                      <p className="text-[10px] text-zinc-400">Target (1)</p>
                      <p className="mt-1 font-mono-tabular text-lg font-bold text-[#F59E0B]">
                        {profile.expectedJambScore ?? '--'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-[#0E0F13] p-3">
                      <p className="text-[10px] text-zinc-400">Mock Avg</p>
                      <p className="mt-1 font-mono-tabular text-lg font-bold text-white">
                        {overallMockAvg ?? '--'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-[#0E0F13] p-3">
                      <p className="text-[10px] text-zinc-400">Real (2)</p>
                      <p className="mt-1 font-mono-tabular text-lg font-bold text-emerald-400">
                        {profile.realJambScoreUnlocked && profile.realJambScore !== undefined
                          ? profile.realJambScore
                          : 'Locked'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-white/10 bg-[#111218] p-4 text-xs leading-relaxed text-zinc-300">
                  {profile.realJambScoreUnlocked &&
                  profile.realJambScore !== undefined &&
                  profile.expectedJambScore ? (
                    <>
                      <p className="font-semibold text-white mb-1">Full 3-Way Comparison Verdict:</p>
                      <p>
                        Your expectation was <strong>{profile.expectedJambScore}/400</strong>, your overall SIFL Mock average was{' '}
                        <strong>{overallMockAvg ?? 0}/400</strong>, and your official JAMB Score (2) is{' '}
                        <strong className="text-emerald-400">{profile.realJambScore}/400</strong> (
                        {profile.realJambScore >= profile.expectedJambScore
                          ? `+${profile.realJambScore - profile.expectedJambScore} pts above expectation`
                          : `${profile.expectedJambScore - profile.realJambScore} pts below expectation`}
                        ).
                      </p>
                    </>
                  ) : overallMockAvg !== null && profile.expectedJambScore ? (
                    <>
                      <p className="font-semibold text-white mb-1">Mock Readiness Verdict:</p>
                      <p>
                        {overallMockAvg >= profile.expectedJambScore
                          ? `You are doing well! Your overall mock average (${overallMockAvg}/400) meets/exceeds YOUR JAMB SCORE (1) target (${profile.expectedJambScore}/400).`
                          : `Keep pushing: Your overall mock average (${overallMockAvg}/400) is ${profile.expectedJambScore - overallMockAvg} pts below your target (${profile.expectedJambScore}/400).`}
                      </p>
                    </>
                  ) : (
                    <p>
                      Save YOUR JAMB SCORE (1) expectation and complete Mock #1 to unlock automated readiness comparison. Score (2) unlocks after JAMB results via Admin.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Core KPI Strip */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {/* Access Codes Card */}
              <div className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-semibold text-white flex items-center gap-2">
                    <KeyRound className="h-4 w-4 text-[#F59E0B]" />
                    Department Mock Access Codes
                  </h2>
                </div>
                <div className="mt-4 space-y-2.5">
                  {accessCodes.length === 0 ? (
                    <p className="text-xs leading-relaxed text-zinc-400">
                      No access code issued yet. Calls: {PRIMARY_CALL_PHONE} · WhatsApp: {PRIMARY_WHATSAPP_PHONE} or refer 3 friends for a bonus code.
                    </p>
                  ) : (
                    accessCodes.map((ac) => (
                      <div
                        key={ac.code}
                        className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2.5"
                      >
                        <div>
                          <p className="font-mono-tabular text-sm font-bold text-[#F59E0B]">{ac.code}</p>
                          <p className="text-[11px] text-zinc-400">
                            {ac.department} · Used {ac.usedCount || 0}x
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText(ac.code)}
                          className="rounded-md border border-white/10 px-2.5 py-1 text-[11px] text-zinc-300 hover:text-white cursor-pointer"
                        >
                          {copiedKey === ac.code ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Referral System Card */}
              <div className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                <h2 className="font-display text-sm font-semibold text-white flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#F59E0B]" />
                  Referral Rewards (3 Friends = Free Mock)
                </h2>
                <div className="mt-4 flex items-center justify-between rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5">
                  <span className="font-mono-tabular text-sm font-bold text-white">{profile.referralCode}</span>
                  <button
                    type="button"
                    onClick={() => copyText(profile.referralCode)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#F59E0B] cursor-pointer"
                  >
                    {copiedKey === profile.referralCode ? 'Copied' : 'Copy Code'}
                  </button>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Total Friends Referred</span>
                  <span className="font-mono-tabular font-bold text-white">{referralCount}</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-[#F59E0B]"
                    style={{ width: `${(referralProgress / 3) * 100}%` }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-zinc-400">
                  {3 - referralProgress} more friend(s) until your next automatic bonus mock code. Bonus Mocks Earned: {profile.bonusMocks || 0}
                </p>
              </div>

              {/* Offline PWA Mode & Payment Status */}
              <div className="rounded-xl border border-white/10 bg-[#16181F] p-5 flex flex-col justify-between">
                <div>
                  <h2 className="font-display text-sm font-semibold text-white flex items-center gap-2">
                    <DownloadCloud className="h-4 w-4 text-[#F59E0B]" />
                    Offline Practice Cache (PWA)
                  </h2>
                  <p className="mt-2 text-xs text-zinc-400">
                    Download department questions locally so you can practise daily drills without mobile data.
                  </p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-mono-tabular text-xs text-zinc-300">
                      Cached Questions: {offlineCount}
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleOffline}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                        offlineEnabled
                          ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                          : 'bg-[#F59E0B] text-[#0E0F13]'
                      }`}
                    >
                      {offlineEnabled ? 'Offline Ready (Refresh)' : 'Cache Questions Offline'}
                    </button>
                  </div>
                </div>
                <div className="mt-4 border-t border-white/10 pt-3 flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Portal Billing Status</span>
                  <button
                    type="button"
                    onClick={() => navigate('/payments')}
                    className="font-mono-tabular text-[#F59E0B] hover:underline cursor-pointer"
                  >
                    NILL / DORMANT (Free)
                  </button>
                </div>
              </div>
            </div>

            {/* Mock Scores Graph & Practice History */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#16181F] p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-white flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-[#F59E0B]" />
                    Mock Scores Performance (/400)
                  </h2>
                  <span className="font-mono-tabular text-xs text-zinc-400">
                    {attempts.length} attempt(s) · Next: Mock #{Math.min(25, completedMocks.length + 1)}
                  </span>
                </div>

                {attempts.length === 0 ? (
                  <div className="mt-6 rounded-lg border border-white/5 bg-[#111218] p-6 text-center">
                    <p className="text-xs text-zinc-400">No full mock exams completed yet.</p>
                    <button
                      type="button"
                      onClick={() => navigate('/mock')}
                      className="mt-3 rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#0E0F13] cursor-pointer"
                    >
                      Launch Mock #1
                    </button>
                  </div>
                ) : (
                  <div className="mt-5 flex items-end gap-4 h-44 pt-4">
                    {attempts.slice(0, 8).map((a) => {
                      const pct = Math.max(8, Math.round((a.score / 400) * 100));
                      return (
                        <div key={a.id} className="flex flex-1 flex-col items-center justify-end h-full">
                          <span className="font-mono-tabular text-xs font-bold text-[#F59E0B] mb-1">
                            {a.score}
                          </span>
                          <div
                            className="w-full max-w-[44px] rounded-t-md bg-[#F59E0B]"
                            style={{ height: `${pct}%` }}
                          />
                          <span className="mt-2 text-[10px] text-zinc-400 truncate max-w-full">
                            {a.mockNumber ? `M${a.mockNumber}` : a.department}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#16181F] p-5">
                <h2 className="font-display text-base font-semibold text-white">Recent Practice & Certificates</h2>
                <div className="mt-4 space-y-2.5 max-h-56 overflow-y-auto">
                  {practiceHistory.length === 0 && certificates.length === 0 && (
                    <p className="text-xs text-zinc-400">Complete a Practice drill or Mock CBT to see logs here.</p>
                  )}
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="flex items-center justify-between rounded-lg border border-[#F59E0B]/30 bg-[#1A160D] px-3 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          Mock #{cert.mockNumber || 1} Certificate · {cert.department}
                        </p>
                        <p className="font-mono-tabular text-[11px] text-[#F59E0B]">
                          {cert.score}/{cert.maxScore} · {cert.certificateId}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/certificates')}
                        className="text-xs font-semibold text-[#F59E0B] hover:underline cursor-pointer"
                      >
                        View
                      </button>
                    </div>
                  ))}
                  {practiceHistory.slice(0, 5).map((ph) => (
                    <div
                      key={ph.id}
                      className="flex items-center justify-between rounded-lg border border-white/10 bg-[#111218] px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-medium text-white">{ph.subject}</p>
                        <p className="text-[11px] text-zinc-400">{ph.department}</p>
                      </div>
                      <span className="font-mono-tabular font-semibold text-[#F59E0B]">
                        {ph.score}/{ph.total}
                      </span>
                    </div>
                  ))}
                </div>

                {!globalConfig.isMockEnabled && (
                  <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-950/30 p-3 text-xs text-amber-200">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                    <span>Mock CBT is currently locked by SIFL Administration. Daily Practice remains open.</span>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
