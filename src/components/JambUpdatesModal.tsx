import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, ExternalLink, FileCheck2, GraduationCap, Library, ShieldAlert, X } from 'lucide-react';
import { useRouter } from '../lib/router';
import { fetchLiveEducationNews, isSafeHttpUrl } from '../lib/siflService';
import type { NewsBriefingItem } from '../types/sifl';

interface JambUpdatesModalProps {
  open: boolean;
  onClose: () => void;
}

export const JambUpdatesModal: React.FC<JambUpdatesModalProps> = ({ open, onClose }) => {
  const { navigate } = useRouter();
  const [liveJambStories, setLiveJambStories] = useState<NewsBriefingItem[]>([]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetchLiveEducationNews().then((items) => {
      if (!active) return;
      const jambMatched = items.filter((item) => {
        const hay = `${item.title} ${item.summary} ${item.institution || ''}`.toLowerCase();
        return hay.includes('jamb') || hay.includes('utme') || hay.includes('admission') || hay.includes('waec');
      });
      setLiveJambStories((jambMatched.length > 0 ? jambMatched : items).slice(0, 3));
    });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      active = false;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="jamb-2027-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#F59E0B]/40 bg-[#14161D] p-6 sm:p-7 text-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 hover:text-white transition-colors cursor-pointer"
          aria-label="Close JAMB 2027 updates"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-xs font-semibold text-[#F59E0B]">
          Official Candidate Advisory · 2027 JAMB UTME &amp; Admission Policy
        </p>
        <h2
          id="jamb-2027-modal-title"
          className="mt-1.5 pr-8 font-display text-xl font-bold text-white sm:text-2xl"
        >
          Latest 2027 JAMB Exam Briefings, New Policy Rules &amp; Prescribed Literature Text
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-zinc-300">
          Review the critical 2027 JAMB UTME policy guidelines and official reading text updates before choosing subjects or sitting your CBT mock exams.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#0E0F13] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F59E0B]">
              <FileCheck2 className="h-4 w-4 shrink-0" />
              <span>2027 UTME Exam &amp; NIN Registration</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-zinc-300">
              Generate your Profile Code via SMS (<span className="font-mono-tabular text-white">NIN [space] 11-digit NIN</span> to <span className="font-mono-tabular text-white">55019</span> or <span className="font-mono-tabular text-white">66019</span>). Complete biometric registration strictly at accredited JAMB CBT centres. Expect 180 CBT questions across 4 subjects (60 English + 40 × 3 electives) in 120 minutes.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0E0F13] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F59E0B]">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>New JAMB CAPS &amp; Policy Directives</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-zinc-300">
              All candidates must verify O’Level results uploaded on JAMB CAPS before institutional screening, match subject combinations strictly to JAMB IBASS brochure standards, and meet institutional baselines (UNILAG 200+, LASU 195+, OOU 160+, YABATECH 150+).
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-[#F59E0B]/30 bg-[#1B170E] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#F59E0B]">
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>Prescribed Reading Text &amp; Literature Update</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
            Compulsory Use of English reading text: <strong className="text-white">The Lekki Headmaster</strong> by Kabir Alabi Garba, alongside the harmonized JAMB &amp; WAEC Literature-in-English drama, prose, and poetry texts. Study summaries and public e-book editions inside <strong className="text-[#F59E0B]">SIFL Library</strong>.
          </p>
        </div>

        {liveJambStories.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-[11px] font-semibold text-zinc-400">Live Wire Headlines</p>
            <div className="space-y-2">
              {liveJambStories.map((story, idx) => {
                const safeUrl = isSafeHttpUrl(story.sourceUrl);
                return safeUrl ? (
                  <a
                    key={`modal_story_${story.id}_${idx}`}
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-xs text-zinc-200 hover:border-[#F59E0B]/50 hover:text-[#F59E0B] transition-colors"
                  >
                    <span className="truncate">{story.title}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                  </a>
                ) : null;
              })}
            </div>
          </div>
        )}

        <div className="mt-5 border-t border-white/10 pt-4">
          <p className="text-xs font-semibold text-white">Learn More About JAMB New Policy &amp; Texts</p>
          <div className="mt-2.5 flex flex-wrap gap-2.5">
            <a
              href="https://ibass.jamb.gov.ng/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-2 text-xs font-semibold text-[#F59E0B] hover:bg-[#F59E0B]/20 transition-colors whitespace-nowrap shrink-0"
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>JAMB IBASS (Policy &amp; Brochure)</span>
              <ExternalLink className="h-3 w-3" />
            </a>

            <a
              href="https://www.jamb.gov.ng/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Official JAMB Portal</span>
              <ExternalLink className="h-3 w-3" />
            </a>

            <a
              href="https://news.google.com/search?q=JAMB+2027+UTME+new+policy+text+Nigeria&hl=en-NG&gl=NG&ceid=NG:en"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Read 2027 Policy News</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate('/library');
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:border-[#F59E0B]/50 hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Library className="h-4 w-4 text-[#F59E0B]" />
            <span>Open SIFL Library &amp; Free E-Books</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-5 py-2.5 text-xs font-semibold text-[#0E0F13] hover:bg-[#FFB020] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Continue to SIFL</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
