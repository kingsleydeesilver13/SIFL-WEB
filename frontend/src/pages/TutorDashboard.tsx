import React, { useEffect, useState } from 'react';
import { addDoc, collection, getDocs, query, serverTimestamp, where } from 'firebase/firestore';
import { BookOpen, FilePlus2, LogOut, Users, Video } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS_CONFIG } from '../data/seedData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useRouter } from '../lib/router';
import type { DepartmentName, MockAttempt, UserProfile } from '../types/sifl';

export const TutorDashboard: React.FC = () => {
  const { profile, firebaseUser, logout } = useAuth();
  const { navigate } = useRouter();
  const assignedDepts = profile?.departments?.length ? profile.departments : (['Science'] as DepartmentName[]);
  const [selectedDept, setSelectedDept] = useState<DepartmentName>(assignedDepts[0]);
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [attempts, setAttempts] = useState<MockAttempt[]>([]);

  // Question Upload state
  const [subject, setSubject] = useState('Physics');
  const [prompt, setPrompt] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);
  const [explanation, setExplanation] = useState('');

  // Material & Virtual Class state
  const [matTitle, setMatTitle] = useState('');
  const [matUrl, setMatUrl] = useState('');
  const [vcTitle, setVcTitle] = useState('');
  const [vcSchedule, setVcSchedule] = useState('');
  const [vcUrl, setVcUrl] = useState('https://meet.google.com');
  const [notice, setNotice] = useState('');

  const hasTutorAccess = Boolean(
    profile &&
      (profile.role === 'tutor' ||
        profile.isTutor === true ||
        profile.role === 'primary_admin' ||
        profile.role === 'partner_admin')
  );

  useEffect(() => {
    if (!hasTutorAccess) {
      return;
    }

    getDocs(query(collection(db, 'users'), where('role', '==', 'student')))
      .then((snap) => {
        const list = snap.docs
          .map((d) => d.data() as UserProfile)
          .filter((s) => s.departments?.includes(selectedDept));
        setStudents(list);
      })
      .catch(() => {});

    getDocs(query(collection(db, 'mockAttempts'), where('department', '==', selectedDept)))
      .then((snap) => {
        setAttempts(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as MockAttempt[]);
      })
      .catch(() => {});
  }, [hasTutorAccess, selectedDept]);

  if (!profile || !hasTutorAccess) {
    return (
      <div className="sifl-hero-glow min-h-screen flex items-center justify-center p-6 text-white">
        <div className="max-w-md rounded-2xl border border-white/10 bg-[#16181F] p-8 text-center">
          <h1 className="font-display text-xl font-bold">Tutor Access Only</h1>
          <p className="mt-2 text-sm text-zinc-400">
            This console is restricted to department tutors assigned by Primary Admin.
          </p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="mt-5 rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0E0F13] cursor-pointer"
          >
            Go to Student Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    try {
      await addDoc(collection(db, 'questions'), {
        subject,
        department: selectedDept,
        examType: 'JAMB',
        year: 2026,
        prompt: prompt.trim(),
        options: [optA.trim(), optB.trim(), optC.trim(), optD.trim()],
        correctIndex: correctIdx,
        explanation: explanation.trim(),
        createdBy: firebaseUser?.uid || profile.uid,
        createdAt: serverTimestamp(),
      });
      setPrompt('');
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
      setExplanation('');
      setNotice(`Question added to ${selectedDept} · ${subject} bank.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'questions');
    }
  };

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    try {
      await addDoc(collection(db, 'materials'), {
        title: matTitle.trim(),
        department: selectedDept,
        subject,
        fileUrl: matUrl.trim(),
        uploadedBy: firebaseUser?.uid || profile.uid,
        createdAt: serverTimestamp(),
      });
      setMatTitle('');
      setMatUrl('');
      setNotice(`Study material published for ${selectedDept}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'materials');
    }
  };

  const handleScheduleClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    try {
      await addDoc(collection(db, 'virtualClasses'), {
        title: vcTitle.trim(),
        department: selectedDept,
        subject,
        tutorName: profile.name,
        meetingUrl: vcUrl.trim(),
        scheduledFor: vcSchedule.trim(),
        createdBy: firebaseUser?.uid || profile.uid,
        createdAt: serverTimestamp(),
      });
      setVcTitle('');
      setVcSchedule('');
      setNotice(`Virtual class scheduled for ${selectedDept}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'virtualClasses');
    }
  };

  const deptSubjects = DEPARTMENTS_CONFIG.find((d) => d.id === selectedDept)?.subjects || ['Use of English'];

  return (
    <div className="sifl-hero-glow min-h-screen py-8 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium text-[#F59E0B]">
              Department Tutor Portal · Assigned: {assignedDepts.join(', ')}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-white">
              Tutor Console — {profile.name}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {(profile.role === 'primary_admin' || profile.role === 'partner_admin') && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="rounded-lg bg-[#F59E0B] px-3.5 py-2 text-xs font-semibold text-[#0E0F13] cursor-pointer"
              >
                Admin Console
              </button>
            )}
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value as DepartmentName)}
              className="rounded-lg border border-white/10 bg-[#16181F] px-3 py-2 text-xs text-white"
            >
              {assignedDepts.map((d) => (
                <option key={d} value={d}>
                  {d} Department
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => logout().then(() => navigate('/'))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#16181F] px-3.5 py-2 text-xs text-zinc-300 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {notice && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-3.5 text-xs text-emerald-200">
            {notice}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Upload CBT Question */}
          <form
            onSubmit={handleAddQuestion}
            className="lg:col-span-6 rounded-xl border border-white/10 bg-[#16181F] p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-white flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#F59E0B]" />
              Upload Question ({selectedDept})
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2.5 text-sm text-white"
              >
                {Array.from(new Set([...deptSubjects, 'Use of English'])).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={correctIdx}
                onChange={(e) => setCorrectIdx(Number(e.target.value))}
                className="rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2.5 text-sm text-white"
              >
                <option value={0}>Correct Answer: Option A</option>
                <option value={1}>Correct Answer: Option B</option>
                <option value={2}>Correct Answer: Option C</option>
                <option value={3}>Correct Answer: Option D</option>
              </select>
            </div>
            <textarea
              rows={3}
              required
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter JAMB/WAEC question text..."
              className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white"
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input type="text" required value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-xs text-white" />
              <input type="text" required value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-xs text-white" />
              <input type="text" required value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-xs text-white" />
              <input type="text" required value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-xs text-white" />
            </div>
            <input
              type="text"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Brief worked explanation (optional)"
              className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#F59E0B] px-5 py-2.5 text-xs font-semibold text-[#0E0F13] cursor-pointer"
            >
              Publish Question to Bank
            </button>
          </form>

          {/* Schedule Virtual Class + Upload Materials */}
          <div className="lg:col-span-6 space-y-6">
            <form
              onSubmit={handleScheduleClass}
              className="rounded-xl border border-white/10 bg-[#16181F] p-6 space-y-3"
            >
              <h2 className="font-display text-lg font-semibold text-white flex items-center gap-2">
                <Video className="h-5 w-5 text-[#F59E0B]" />
                Schedule Virtual Tutorial Class
              </h2>
              <input
                type="text"
                required
                value={vcTitle}
                onChange={(e) => setVcTitle(e.target.value)}
                placeholder="Class topic (e.g. Organic Chemistry Mechanisms)"
                className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white"
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={vcSchedule}
                  onChange={(e) => setVcSchedule(e.target.value)}
                  placeholder="Schedule (e.g. Sat · 4:00 PM WAT)"
                  className="rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2 text-xs text-white"
                />
                <input
                  type="url"
                  required
                  value={vcUrl}
                  onChange={(e) => setVcUrl(e.target.value)}
                  placeholder="Google Meet / Zoom Link"
                  className="rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#0E0F13] cursor-pointer"
              >
                Schedule Class
              </button>
            </form>

            <form
              onSubmit={handleAddMaterial}
              className="rounded-xl border border-white/10 bg-[#16181F] p-6 space-y-3"
            >
              <h2 className="font-display text-lg font-semibold text-white flex items-center gap-2">
                <FilePlus2 className="h-5 w-5 text-[#F59E0B]" />
                Upload Study Material / PDF Link
              </h2>
              <input
                type="text"
                required
                value={matTitle}
                onChange={(e) => setMatTitle(e.target.value)}
                placeholder="Material title"
                className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="url"
                required
                value={matUrl}
                onChange={(e) => setMatUrl(e.target.value)}
                placeholder="PDF or Google Drive URL"
                className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2 text-xs text-white"
              />
              <button
                type="submit"
                className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
              >
                Publish Material
              </button>
            </form>
          </div>
        </div>

        {/* Assigned Department Student List & Performance */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#16181F] p-6">
            <h2 className="font-display text-base font-semibold text-white flex items-center gap-2">
              <Users className="h-4 w-4 text-[#F59E0B]" />
              {selectedDept} Department Students ({students.length})
            </h2>
            <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
              {students.length === 0 ? (
                <p className="text-xs text-zinc-400">No students enrolled in {selectedDept} yet.</p>
              ) : (
                students.map((s) => (
                  <div key={s.uid} className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-xs">
                    <div>
                      <p className="font-semibold text-white">{s.name}</p>
                      <p className="text-zinc-400">{s.email} · {s.phone}</p>
                    </div>
                    <span className="font-mono-tabular text-[#F59E0B]">{s.memberId}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#16181F] p-6">
            <h2 className="font-display text-base font-semibold text-white">
              {selectedDept} Mock Scores & Parent Reports
            </h2>
            <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
              {attempts.length === 0 ? (
                <p className="text-xs text-zinc-400">No mock exam attempts recorded for {selectedDept} yet.</p>
              ) : (
                attempts.map((a) => (
                  <div key={a.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-xs">
                    <div>
                      <p className="font-semibold text-white">{a.studentName}</p>
                      <p className="text-zinc-400">Code: {a.accessCodeUsed || 'N/A'}</p>
                    </div>
                    <span className="font-mono-tabular font-bold text-[#F59E0B]">{a.score} / 400</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
