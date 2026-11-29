import React, { useEffect, useState } from 'react';
import { BookOpen, Building2, Calendar, Landmark, Megaphone } from 'lucide-react';
import { SEED_NEWS_BRIEFINGS } from '../data/seedData';
import { fetchPublicCatalog } from '../lib/siflService';
import type { NewsBriefingItem, NewsCategory } from '../types/sifl';

const CATEGORY_META: Record<
  NewsCategory,
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  jamb_meeting: {
    label: 'Upcoming JAMB Meetings',
    badgeClass: 'text-[#F59E0B]',
    icon: Calendar,
  },
  institution_news: {
    label: 'News from Institutions',
    badgeClass: 'text-sky-400',
    icon: Building2,
  },
  waec_syllabus: {
    label: 'WAEC Syllabus Updates',
    badgeClass: 'text-emerald-400',
    icon: BookOpen,
  },
  fg_education_news: {
    label: 'Federal Government Education News',
    badgeClass: 'text-purple-400',
    icon: Landmark,
  },
};

export const InnovationLabPage: React.FC = () => {
  const [briefings, setBriefings] = useState<NewsBriefingItem[]>(SEED_NEWS_BRIEFINGS);
  const [filter, setFilter] = useState<NewsCategory | 'all'>('all');

  useEffect(() => {
    fetchPublicCatalog().then((res) => setBriefings(res.newsBriefings));
  }, []);

  const visible =
    filter === 'all' ? briefings : briefings.filter((b) => b.category === filter);

  return (
    <div className="sifl-hero-glow min-h-screen py-12 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-white/10 pb-6">
          <div className="flex items-center gap-2 text-xs font-medium text-[#F59E0B]">
            <Megaphone className="h-4 w-4" />
            <span>SIFL Education Briefings &amp; Official Bulletins</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-white">
            JAMB Meetings, Institution News, WAEC Syllabus &amp; Federal Education Briefings
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Verified academic calendar updates maintained by SIFL Administration covering JAMB policy directives, UNILAG/LASU/YABATECH/OOU screening schedules, WAEC syllabus focus, and Federal Ministry of Education news.
          </p>
        </div>

        {/* Category Filter */}
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              filter === 'all'
                ? 'bg-[#F59E0B] text-[#0E0F13]'
                : 'border border-white/10 bg-[#16181F] text-zinc-300 hover:text-white'
            }`}
          >
            All Updates ({briefings.length})
          </button>
          {(Object.keys(CATEGORY_META) as NewsCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                filter === cat
                  ? 'bg-[#F59E0B] text-[#0E0F13]'
                  : 'border border-white/10 bg-[#16181F] text-zinc-300 hover:text-white'
              }`}
            >
              {CATEGORY_META[cat].label}
            </button>
          ))}
        </div>

        {/* Cards */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {visible.map((item) => {
            const meta = CATEGORY_META[item.category] || CATEGORY_META.jamb_meeting;
            const Icon = meta.icon;
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#16181F] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${meta.badgeClass}`}>
                      <Icon className="h-4 w-4" />
                      {meta.label}
                    </span>
                    {item.eventDate && (
                      <span className="font-mono-tabular text-[11px] text-zinc-400">
                        {item.eventDate}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 font-display text-xl font-bold text-white">{item.title}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">{item.summary}</p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-zinc-400">
                  <span>{item.institution || 'SIFL Desk'}</span>
                  <span>Published by {item.publishedBy || 'SIFL Administration'}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
