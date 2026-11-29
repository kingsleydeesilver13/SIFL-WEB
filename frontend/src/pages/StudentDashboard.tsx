import React, { useEffect, useState } from 'react';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import {
  Award,
  BarChart3,
  BookOpen,
  Check,
  Copy,
  DownloadCloud,
  FileText,
  KeyRound,
  LogOut,
  MessageSquare,
  MonitorPlay,
  ShieldAlert,
  Users,
  Video,
} from 'lucide-react';
import { NotificationBell } from '../components/NotificationBell';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import {
  getLocalPracticeHistory,
  getOfflineQuestions,
  isOfflinePracticeEnabled,
  saveQuestionsOffline,
  setOfflinePracticeEnabled,
} from '../lib/offlineCache';
import { useRouter } from '../lib/router';
import { fetchQuestionsByDept } from '../lib/siflService';
import type { CertificateRecord, MockAttempt } from '../types/sifl';

export const StudentDashboard: React.FC = () => {
  const { profile, firebaseUser, accessCodes, globalConfig, logout } = useAuth();
  const { navigate } = useRouter();
  const [attempts, setAttempts] = useState<MockAttempt[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [referralCount, setReferralCount] = useState(0);
  const [offlineEnabled, setOfflineEnabled] = useState(isOfflinePracticeEnabled());
  const [offlineCount, setOfflineCount] = useState(getOfflineQuestions().length);
  const [copiedKey, setCopiedKey] = useState('');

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
  }, [firebaseUser, profile]);

  if (!profile) {
    return (
      <div className="sifl-hero-glow min-h-screen flex items-center justify-center p-6 text-white">
        <div className="max-w-md rounded-2xl border border-white/10 bg-[#16181F] p-8 text-center">
          <h1 className="font-display text-xl font-bold">Student Portal Sign-In Required</h1>
          <p className="mt-2 text-sm text-zinc-400">Sign in to view your access codes, mock results, and referral rewards.</p>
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

  const practiceHistory = getLocalPracticeHistory();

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

  return (
    <div className="sifl-hero-glow min-h-screen py-8 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs text-[#F59E0B]">
              {profile.memberId} · Departments: {profile.departments.join(', ')}
            </p>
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

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Practice Space', icon: BookOpen, to: '/practice', highlight: false },
            { label: globalConfig.isMockEnabled ? 'Start JAMB Mock' : 'Mock Locked', icon: MonitorPlay, to: '/mock', highlight: true },
            { label: 'Virtual Classes', icon: Video, to: '/virtual-class', highlight: false },
            { label: 'Study Library', icon: FileText, to: '/materials', highlight: false },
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
                  No access code issued yet. Contact Primary Admin (07012385438) or refer 3 friends to unlock a bonus mock code.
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
                      {copiedKey === ac.code ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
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
                Download department questions locally so you can practise JAMB drills without mobile data.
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
                {attempts.length} attempt(s)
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
                  Launch Mock CBT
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
                        {a.department}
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
                    <p className="font-semibold text-white">Certificate · {cert.department}</p>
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
                <span>Mock CBT is currently locked by Primary Admin. Daily Practice remains open.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
