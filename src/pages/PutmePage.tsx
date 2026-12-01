import React from 'react';
import { ArrowRight, BookOpen, CalendarClock, MessageCircle, Phone } from 'lucide-react';
import { PRIMARY_CALL_PHONE, PRIMARY_WHATSAPP_PHONE, WHATSAPP_DIRECT_URL } from '../lib/firebase';
import { useRouter } from '../lib/router';

export const PutmePage: React.FC = () => {
  const { navigate } = useRouter();

  return (
    <div className="sifl-hero-glow min-h-screen py-16 text-white">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="rounded-2xl border border-[#F59E0B]/30 bg-[#16181F] p-8 sm:p-10 shadow-2xl">
          <div className="inline-flex items-center gap-2 rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-3 py-1.5 text-xs font-semibold text-[#F59E0B]">
            <CalendarClock className="h-4 w-4" />
            <span>Post-UTME Screening Portal</span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
            Post-UTME Portal Is Not Available Now
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-zinc-300">
            Post-UTME CBT mocks and university screening preparation for UNILAG, LASU, YABATECH, and OOU will open right after the current JAMB UTME cycle and official institution screening timetables are released.
          </p>

          <div className="mt-6 rounded-xl border border-white/10 bg-[#0E0F13] p-5 space-y-2 text-xs text-zinc-300">
            <p className="font-semibold text-white">What you can do right now:</p>
            <p>1. Continue completing your sequential 25 JAMB CBT Mocks on your departmental portal.</p>
            <p>2. Monitor live JAMB &amp; university screening dates in our Education News Hub.</p>
            <p>
              3. Need one-on-one admission aggregate guidance? Call{' '}
              <a href={`tel:${PRIMARY_CALL_PHONE}`} className="text-[#F59E0B] underline">
                {PRIMARY_CALL_PHONE}
              </a>{' '}
              or WhatsApp{' '}
              <a href={WHATSAPP_DIRECT_URL} target="_blank" rel="noopener noreferrer" className="text-[#F59E0B] underline">
                {PRIMARY_WHATSAPP_PHONE}
              </a>.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/mock')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-3 text-sm font-bold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              <span>Go to JAMB CBT Portal</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/news-hub')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              <span>Check Admission News</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href={WHATSAPP_DIRECT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-3 text-sm font-semibold text-emerald-300 hover:bg-emerald-950/50"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Admissions Desk</span>
            </a>
            <a
              href={`tel:${PRIMARY_CALL_PHONE}`}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-zinc-300 hover:text-white"
            >
              <Phone className="h-4 w-4 text-[#F59E0B]" />
              <span>Call Desk</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
