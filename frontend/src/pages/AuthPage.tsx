import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, Mail, User } from 'lucide-react';
import { SiflMark } from '../components/SiflLogo';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../lib/router';
import type { DepartmentName, UserProfile } from '../types/sifl';

const ALL_DEPTS: DepartmentName[] = ['Science', 'Art', 'Commercial', 'General'];

export const AuthPage: React.FC<{ initialMode: 'login' | 'signup' | 'forgot' }> = ({ initialMode }) => {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, resetPassword } = useAuth();
  const { navigate } = useRouter();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [departments, setDepartments] = useState<DepartmentName[]>(['Science']);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const redirectByRole = (userProfile: UserProfile) => {
    if (userProfile.role === 'primary_admin' || userProfile.role === 'partner_admin') {
      navigate('/admin');
    } else if (userProfile.role === 'tutor') {
      navigate('/tutor');
    } else {
      navigate('/dashboard');
    }
  };

  const toggleDept = (dept: DepartmentName) => {
    setDepartments((prev) =>
      prev.includes(dept) ? (prev.length > 1 ? prev.filter((d) => d !== dept) : prev) : [...prev, dept]
    );
  };

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      const p = await signInWithGoogle(referralCode);
      redirectByRole(p);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      if (mode === 'forgot') {
        await resetPassword(email);
        setNotice('Password reset instructions sent to your email address.');
      } else if (mode === 'login') {
        const p = await signInWithEmail(email, password);
        redirectByRole(p);
      } else {
        const p = await signUpWithEmail({
          name,
          email,
          password,
          phone,
          departments,
          referralCode,
        });
        redirectByRole(p);
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Authentication failed.';
      if (raw.includes('operation-not-allowed')) {
        setError('Use "Continue with Google" below (Email/Password sign-in can also be enabled in Firebase Console).');
      } else {
        setError(raw);
      }
    } finally {
      setBusy(false);
    }
  };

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
          {mode === 'signup' && 'Create Free Student Account'}
          {mode === 'forgot' && 'Reset Portal Password'}
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          Automatic role routing for Primary Admin, Partner Admins, Tutors, and Students.
        </p>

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
                <label className="block text-xs font-medium text-zinc-300">Phone / WhatsApp Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="080..."
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-300">Select Department(s)</label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {ALL_DEPTS.map((dept) => {
                    const active = departments.includes(dept);
                    return (
                      <button
                        key={dept}
                        type="button"
                        onClick={() => toggleDept(dept)}
                        className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                            : 'border-white/10 bg-[#0E0F13] text-zinc-400'
                        }`}
                      >
                        {dept}
                      </button>
                    );
                  })}
                </div>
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

          {mode === 'signup' && (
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
                  ? 'Register Free Account'
                  : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
          {mode !== 'signup' ? (
            <button type="button" onClick={() => setMode('signup')} className="hover:text-white cursor-pointer">
              Create free student account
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
