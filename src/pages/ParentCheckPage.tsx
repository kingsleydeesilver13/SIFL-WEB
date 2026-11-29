import React, { useState } from 'react';
import { BarChart3, ShieldCheck, Search } from 'lucide-react';
import { PRIMARY_CALL_PHONE, PRIMARY_WHATSAPP_PHONE } from '../lib/firebase';
import { fetchParentReport } from '../lib/siflService';
import type { ParentReportData } from '../types/sifl';

export const ParentCheckPage: React.FC = () => {
  const [phone, setPhone] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState<ParentReportData | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setReport(null);
    if (!phone.trim() || !accessCode.trim()) {
      setError('Enter both your ward’s registered phone number and their SIFL department access code.');
      return;
    }
    setLoading(true);
    try {
      const data = await fetchParentReport(phone, accessCode);
      if (!data) {
        setError('No matching progress record found. Verify the phone number and access code (e.g. SIFL-SCI-8392).');
      } else {
        setReport(data);
      }
    } catch {
      setError('Unable to retrieve parent progress record right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sifl-hero-glow min-h-screen py-12 text-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="rounded-2xl border border-white/10 bg-[#16181F] p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#F59E0B]" />
            <p className="text-xs font-medium text-[#F59E0B]">No Login Required · Verified Parent Access</p>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            Parent Academic Progress Check
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Enter your ward’s registered phone number and SIFL department access code to inspect attendance, practice drills, and mock score trends.
          </p>

          <form onSubmit={handleLookup} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-zinc-300">Student Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 08012345678"
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300">Department Access Code</label>
              <input
                type="text"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                placeholder="e.g. SIFL-SCI-8392"
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 font-mono-tabular text-sm text-white focus:border-[#F59E0B] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-50 cursor-pointer"
              >
                <Search className="h-4 w-4" />
                <span>{loading ? 'Verifying...' : 'Check Student Progress'}</span>
              </button>
              <span className="text-xs text-zinc-400">
                Help Desk · Calls: {PRIMARY_CALL_PHONE} · WhatsApp: {PRIMARY_WHATSAPP_PHONE}
              </span>
            </div>
          </form>

          {error && (
            <div className="mt-5 rounded-lg border border-red-500/30 bg-red-950/30 p-3.5 text-xs text-red-200">
              {error}
            </div>
          )}

          {report && (
            <div className="mt-8 border-t border-white/10 pt-6 space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-[#111218] p-4">
                  <p className="text-xs text-zinc-400">Scholar</p>
                  <p className="mt-1 font-display text-lg font-bold text-white">{report.studentFirstName}</p>
                  <p className="mt-0.5 text-xs text-[#F59E0B]">{report.departments.join(', ')}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#111218] p-4">
                  <p className="text-xs text-zinc-400">Tutorial Attendance</p>
                  <p className="mt-1 font-mono-tabular text-2xl font-bold text-white">{report.attendanceCount}</p>
                  <p className="mt-0.5 text-xs text-zinc-500">Sessions logged</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#111218] p-4">
                  <p className="text-xs text-zinc-400">Practice Drills</p>
                  <p className="mt-1 font-mono-tabular text-2xl font-bold text-white">{report.practiceCount}</p>
                  <p className="mt-0.5 text-xs text-zinc-500">Completed sets</p>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#111218] p-5">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-[#F59E0B]" />
                  <h2 className="font-display text-sm font-semibold text-white">Mock CBT Score Trajectory (/400)</h2>
                </div>
                {report.recentScores.length === 0 ? (
                  <p className="mt-4 text-xs text-zinc-400">
                    Access code issued, awaiting first completed Mock CBT exam attempt.
                  </p>
                ) : (
                  <div className="mt-4 flex items-end gap-4 h-40 pt-4">
                    {report.recentScores.map((s, idx) => {
                      const pct = Math.max(8, Math.round((s.score / 400) * 100));
                      return (
                        <div key={idx} className="flex flex-1 flex-col items-center justify-end h-full">
                          <span className="font-mono-tabular text-xs font-semibold text-[#F59E0B] mb-1">
                            {s.score}
                          </span>
                          <div
                            className="w-full max-w-[44px] rounded-t-md bg-[#F59E0B]"
                            style={{ height: `${pct}%` }}
                          />
                          <span className="mt-2 text-[10px] text-zinc-400 truncate max-w-full">
                            {s.date}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
