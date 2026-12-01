import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Megaphone, Newspaper } from 'lucide-react';
import { SEED_NEWS_BRIEFINGS } from '../data/seedData';
import { useRouter } from '../lib/router';
import { fetchLiveEducationNews, isSafeHttpUrl } from '../lib/siflService';
import type { NewsBriefingItem } from '../types/sifl';

interface FloatingNewsTickerProps {
  onOpenJambUpdates: () => void;
}

const STATIC_2027_HEADLINES: NewsBriefingItem[] = [
  {
    id: 'jamb-2027-policy-headline',
    category: 'jamb_meeting',
    title: '2027 JAMB UTME Update: NIN Profile Code, Mandatory CAPS O’Level Upload & IBASS Subject Check',
    summary: 'Review official 2027 UTME registration steps, new CAPS compliance policy, and prescribed texts.',
    institution: 'JAMB Policy Desk',
    eventDate: '2027 Cohort',
    sourceUrl: 'https://ibass.jamb.gov.ng/',
    publishedBy: 'JAMB IBASS',
  },
  {
    id: 'jamb-2027-text-headline',
    category: 'jamb_meeting',
    title: 'JAMB Compulsory Reading Text: The Lekki Headmaster & Harmonized Literature Texts in SIFL Library',
    summary: 'Open curated chapter guides and free public e-books inside the new SIFL Library.',
    institution: 'SIFL Senate Library',
    eventDate: '2027 Syllabus',
    sourceUrl: 'https://www.jamb.gov.ng/',
    publishedBy: 'JAMB Official',
  },
];

export const FloatingNewsTicker: React.FC<FloatingNewsTickerProps> = ({ onOpenJambUpdates }) => {
  const { path, navigate } = useRouter();
  const [headlines, setHeadlines] = useState<NewsBriefingItem[]>(() => [
    ...STATIC_2027_HEADLINES,
    ...SEED_NEWS_BRIEFINGS,
  ]);

  useEffect(() => {
    let active = true;
    fetchLiveEducationNews().then((liveItems) => {
      if (!active || liveItems.length === 0) return;
      const merged = [...STATIC_2027_HEADLINES, ...liveItems];
      const seen = new Set<string>();
      const unique = merged.filter((item) => {
        const key = item.title.trim().toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      setHeadlines(unique.slice(0, 12));
    });
    return () => {
      active = false;
    };
  }, []);

  const repeatedHeadlines = useMemo(() => [...headlines, ...headlines], [headlines]);

  if (path === '/mock') {
    return null;
  }

  return (
    <div className="border-b border-[#F59E0B]/25 bg-[#12141B]/95 backdrop-blur-md md:sticky md:top-16 md:z-30 print:hidden">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenJambUpdates}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#F59E0B] px-2.5 py-1 text-[11px] font-bold text-[#0E0F13] hover:bg-[#FFB020] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Megaphone className="h-3.5 w-3.5" />
          <span>2027 JAMB Updates</span>
        </button>

        <div className="sifl-marquee relative flex-1 overflow-hidden">
          <div className="sifl-marquee-track items-center gap-8">
            {repeatedHeadlines.map((item, idx) => {
              const safeUrl = isSafeHttpUrl(item.sourceUrl);
              const label = `${item.institution ? `${item.institution}: ` : ''}${item.title}`;
              if (safeUrl) {
                return (
                  <a
                    key={`ticker_${item.id}_${idx}`}
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-200 hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Newspaper className="h-3.5 w-3.5 text-[#F59E0B] shrink-0" />
                    <span>{label}</span>
                    <ExternalLink className="h-3 w-3 text-zinc-400 shrink-0" />
                    <span className="ml-4 text-zinc-600" aria-hidden="true">
                      /
                    </span>
                  </a>
                );
              }
              return (
                <button
                  key={`ticker_${item.id}_${idx}`}
                  type="button"
                  onClick={() => navigate('/news-hub')}
                  className="inline-flex items-center gap-1.5 text-xs text-zinc-200 hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Newspaper className="h-3.5 w-3.5 text-[#F59E0B] shrink-0" />
                  <span>{label}</span>
                  <span className="ml-4 text-zinc-600" aria-hidden="true">
                    /
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/library')}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-zinc-100 hover:border-[#F59E0B]/60 hover:text-[#F59E0B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="h-3.5 w-3.5 text-[#F59E0B]" />
          <span>SIFL Library</span>
        </button>
      </div>
    </div>
  );
};
