import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, GraduationCap, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { SiflMark } from '../components/SiflLogo';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../lib/router';
import { normalizePhoneDigits } from '../lib/siflService';
import type { DepartmentName, PrimaryDepartmentName, UserProfile } from '../types/sifl';

const SELECTABLE_PRIMARY_DEPTS: PrimaryDepartmentName[] = ['Art', 'Commercial', 'Science'];

export const AuthPage: React.FC<{ initialMode: 'login' | 'signup' | 'forgot' }> = ({ initialMode }) => {
  const {
    pendingOnboarding,
    accountNotice,
    clearAccountNotice,
    signInWithGoogle,
    completeOnboarding,
    signInWithEmail,
    signUpWithEmail,
    resetPassword,
    logout,
  } = useAuth();
  const { navigate } = useRouter();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode);
  const [accountChoice, setAccountChoice] = useState<'student' | 'tutor'>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [primaryDept, setPrimaryDept] = useState<PrimaryDepartmentName>('Science');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const redirectByRole = (userProfile: UserProfile) => {
    if (userProfile.role === 'primary_admin' || userProfile.role === 'partner_admin') {
      navigate('/admin');
    } else if (userProfile.role === 'tutor' || userProfile.isTutor) {
      navigate('/tutor');
    } else {
      navigate('/dashboard');
    }
  };

  const selectedDepartmentsForAuth: DepartmentName[] = [primaryDept, 'General'];

  const handleGoogle = async () => {
    setError('');
    setNotice('');
    clearAccountNotice();
    setBusy(true);
    try {
      const res = await signInWithGoogle(referralCode);
      if (res.profile && !res.needsOnboarding) {
        redirectByRole(res.profile);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    clearAccountNotice();
    setBusy(true);
    try {
      const cleanPhone = normalizePhoneDigits(phone);
      const created = await completeOnboarding({
        choice: accountChoice,
        departments: selectedDepartmentsForAuth,
        phone: cleanPhone,
        name: pendingOnboarding?.user.displayName || name.trim() || undefined,
        referralCode,
      });
      redirectByRole(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete setup.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    clearAccountNotice();
    setBusy(true);
    try {
      if (mode === 'forgot') {
        await resetPassword(email);
        setNotice('Password reset instructions sent to your email address.');
      } else if (mode === 'login') {
        const p = await signInWithEmail(email, password);
        if (p) redirectByRole(p);
      } else {
        const cleanPhone = normalizePhoneDigits(phone);
        const p = await signUpWithEmail({
          name,
          email,
          password,
          phone: cleanPhone,
          departments: selectedDepartmentsForAuth,
          choice: accountChoice,
          referralCode,
        });
        redirectByRole(p);
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Authentication failed.';
      if (raw.includes('operation-not-allowed')) {
        setError('Use "Continue with Google" above to sign in seamlessly.');
      } else {
        setError(raw);
      }
    } finally {
      setBusy(false);
    }
  };

  // Post-Google-Login Role Onboarding Menu
  if (pendingOnboarding) {
    return (
      <div className="sifl-hero-glow min-h-screen flex items-center justify-center px-4 py-12 text-white">
        <div className="w-full max-w-md rounded-2xl border border-[#F59E0B]/30 bg-[#16181F] p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center gap-3">
            <SiflMark className="h-7 w-auto" />
            <div>
              <p className="font-display text-base font-bold text-white">Senator Integrated Firm Limited</p>
              <p className="text-xs italic text-[#F59E0B]">...Assured Success</p>
            </div>
          </div>

          <h1 className="mt-5 font-display text-xl font-bold text-white">Choose Your SIFL Portal Role</h1>
          <p className="mt-1 text-xs text-zinc-400">
            Signed in as <span className="text-[#F59E0B]">{pendingOnboarding.user.email}</span>. Select how you are joining SIFL today:
          </p>

          <form onSubmit={handleCompleteOnboarding} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAccountChoice('student')}
                className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                  accountChoice === 'student'
                    ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-white'
                    : 'border-white/10 bg-[#0E0F13] text-zinc-400 hover:text-white'
                }`}
              >
                <GraduationCap className="h-5 w-5 text-[#F59E0B]" />
                <p className="mt-2 text-sm font-semibold">Student</p>
                <p className="mt-0.5 text-[11px] leading-snug opacity-80">
                  Instant dashboard access. No approval needed.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setAccountChoice('tutor')}
                className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                  accountChoice === 'tutor'
                    ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-white'
                    : 'border-white/10 bg-[#0E0F13] text-zinc-400 hover:text-white'
                }`}
              >
                <ShieldCheck className="h-5 w-5 text-[#F59E0B]" />
                <p className="mt-2 text-sm font-semibold">Apply as Tutor</p>
                <p className="mt-0.5 text-[11px] leading-snug opacity-80">
                  Admin approval sends Tutor Code to Notifications.
                </p>
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Select Strictly 1 Primary Department {accountChoice === 'tutor' ? 'to Teach' : ''}
              </label>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {SELECTABLE_PRIMARY_DEPTS.map((dept) => {
                  const active = primaryDept === dept;
                  return (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setPrimaryDept(dept)}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                          : 'border-white/10 bg-[#0E0F13] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {dept}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1 text-[11px] text-zinc-400">
                General Class is included automatically for every SIFL member.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Phone / WhatsApp Number <span className="text-[#F59E0B]">(Compulsory &amp; Unique)</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 08012345678"
                className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            {accountChoice === 'student' && (
              <div>
                <label className="block text-xs font-medium text-zinc-300">Referral Code (optional)</label>
                <input
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                  placeholder="e.g. SIFL-REF-KING123"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 font-mono-tabular text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            )}

            {error && <p className="text-xs text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#F59E0B] py-3 text-sm font-semibold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-50 cursor-pointer"
            >
              <span>
                {busy
                  ? 'Activating Account...'
                  : accountChoice === 'student'
                    ? 'Enter Student Portal'
                    : 'Submit Tutor Application'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => logout()}
              className="w-full text-center text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              Use a different Google account
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="sifl-hero-glow min-h-screen flex items-center justify-center px-4 py-12 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#16181F] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-3">
          <SiflMark className="h-7 w-auto" />
          <div>
            <p className="font-display text-base font-bold text-white">Senator Integrated Firm Limited</p>
            <p className="text-xs italic text-[#F59E0B]">...Assured Success</p>
          </div>
        </div>

        <h1 className="mt-6 font-display text-2xl font-bold text-white">
          {mode === 'login' && 'Sign in to SIFL Portal'}
          {mode === 'signup' && 'Create Free SIFL Account'}
          {mode === 'forgot' && 'Reset Portal Password'}
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          Sign in with Google or email — students activate instantly; tutor applicants receive admin verification & Tutor Code.
        </p>

        {accountNotice && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-950/40 p-3 text-xs text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#F59E0B] mt-0.5" />
            <span>{accountNotice}</span>
          </div>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleGoogle}
          className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-lg bg-[#F59E0B] px-4 py-3 text-sm font-semibold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-50 cursor-pointer"
        >
          <span>Continue with Google</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-[11px] text-zinc-500">or use email</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAccountChoice('student')}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                    accountChoice === 'student'
                      ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                      : 'border-white/10 bg-[#0E0F13] text-zinc-400'
                  }`}
                >
                  Student Account
                </button>
                <button
                  type="button"
                  onClick={() => setAccountChoice('tutor')}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                    accountChoice === 'tutor'
                      ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                      : 'border-white/10 bg-[#0E0F13] text-zinc-400'
                  }`}
                >
                  Apply as Tutor
                </button>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300">Full Name</label>
                <div className="relative mt-1">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Okafor Chinedu"
                    className="w-full rounded-lg border border-white/10 bg-[#0E0F13] py-2.5 pl-9 pr-3 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Phone / WhatsApp Number <span className="text-[#F59E0B]">(Compulsory &amp; Unique)</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08012345678"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Select Strictly 1 Primary Department
                </label>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {SELECTABLE_PRIMARY_DEPTS.map((dept) => {
                    const active = primaryDept === dept;
                    return (
                      <button
                        key={dept}
                        type="button"
                        onClick={() => setPrimaryDept(dept)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                            : 'border-white/10 bg-[#0E0F13] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {dept}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1 text-[11px] text-zinc-400">
                  General Class is included automatically for every SIFL member.
                </p>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-300">Email Address</label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-white/10 bg-[#0E0F13] py-2.5 pl-9 pr-3 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <label className="block text-xs font-medium text-zinc-300">Password</label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-white/10 bg-[#0E0F13] py-2.5 pl-9 pr-3 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </div>
          )}

          {mode === 'signup' && accountChoice === 'student' && (
            <div>
              <label className="block text-xs font-medium text-zinc-300">Referral Code (optional)</label>
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                placeholder="e.g. SIFL-REF-KING123"
                className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 font-mono-tabular text-sm text-white focus:border-[#F59E0B] focus:outline-none"
              />
            </div>
          )}

          {error && <p className="text-xs text-red-400">{error}</p>}
          {notice && (
            <p className="flex items-center gap-1.5 text-xs text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg border border-white/15 bg-white/5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-50 cursor-pointer"
          >
            {busy
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In with Email'
                : mode === 'signup'
                  ? accountChoice === 'tutor'
                    ? 'Submit Tutor Application'
                    : 'Register Free Student Account'
                  : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
          {mode !== 'signup' ? (
            <button type="button" onClick={() => setMode('signup')} className="hover:text-white cursor-pointer">
              Create free account
            </button>
          ) : (
            <button type="button" onClick={() => setMode('login')} className="hover:text-white cursor-pointer">
              Already registered? Sign in
            </button>
          )}
          {mode !== 'forgot' ? (
            <button type="button" onClick={() => setMode('forgot')} className="hover:text-white cursor-pointer">
              Forgot password?
            </button>
          ) : (
            <button type="button" onClick={() => setMode('login')} className="hover:text-white cursor-pointer">
              Back to sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
