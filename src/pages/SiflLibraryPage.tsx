import React, { useEffect, useMemo, useState } from 'react';
import {
  Atom,
  BookMarked,
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  Library,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  LIBRARY_STUDY_TEXTS,
  type LiteraryStudyText,
} from '../data/libraryTexts';
import { PUBLIC_MEDIA_LIBRARIES, SEED_MATERIALS } from '../data/seedData';
import {
  SUBJECT_COMPENDIUMS,
  type SubjectCompendium,
} from '../data/subjectCompendiums';
import { WHATSAPP_DIRECT_URL, WHATSAPP_GROUP_URL } from '../lib/firebase';
import { addLibraryMaterial, fetchMaterials, isSafeHttpUrl } from '../lib/siflService';
import type { DepartmentName, MaterialItem } from '../types/sifl';

interface OpenLibraryBook {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  subject?: string[];
  cover_i?: number;
}

type SyllabusFilter = 'All' | 'Use of English' | 'Drama' | 'Prose' | 'Poetry';
type CompendiumDeptFilter = 'All' | DepartmentName;

const DEPT_TABS: Array<'All' | DepartmentName> = ['All', 'General', 'Science', 'Art', 'Commercial'];
const COMPENDIUM_TABS: Array<{ id: CompendiumDeptFilter; label: string }> = [
  { id: 'All', label: 'All 17 Subjects' },
  { id: 'Science', label: 'Science Formula Hacks' },
  { id: 'Commercial', label: 'Commercial & Accounting' },
  { id: 'Art', label: 'Art & Humanities' },
  { id: 'General', label: 'General Core' },
];
const SYLLABUS_TABS: SyllabusFilter[] = ['All', 'Use of English', 'Drama', 'Prose', 'Poetry'];

const MATERIAL_TO_STUDY_ID: Record<string, string> = {
  'mat-wounds-to-wings': 'lit-wounds-to-wings',
  'mat-lekki-headmaster': 'lit-lekki-headmaster',
  'mat-anansewa': 'lit-anansewa',
  'mat-antony-cleopatra': 'lit-antony-cleopatra',
  'mat-path-not-die': 'lit-path-does-not-die',
  'mat-redemption-road': 'lit-redemption-road',
  'mat-path-of-lucas': 'lit-path-of-lucas',
  'mat-poetry-jamb': 'lit-poetry-once-upon-time',
};

const MATERIAL_TO_COMPENDIUM_ID: Record<string, string> = {
  'mat-science-hacks': 'comp-physics',
  'mat-commercial-hacks': 'comp-accounting',
  'mat-all-syllabus': 'comp-use-of-english',
};

function matchesSyllabusTab(item: LiteraryStudyText, tab: SyllabusFilter): boolean {
  if (tab === 'All') return true;
  if (tab === 'Use of English') return item.category === 'Use of English Novel';
  if (tab === 'Drama') return item.category.includes('Drama');
  if (tab === 'Prose') return item.category.includes('Prose');
  return item.category.includes('Poetry');
}

function buildWhatsAppSubjectUrl(comp: SubjectCompendium): string {
  const msg = `Hello ${comp.whatsappTutorName}, I am a SIFL student studying ${comp.subject} in the SIFL Digital Library and would like the full class explanation for ${comp.subject}.`;
  return `https://wa.me/${comp.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}

export const SiflLibraryPage: React.FC = () => {
  const { profile } = useAuth();
  const [materials, setMaterials] = useState<MaterialItem[]>(SEED_MATERIALS);
  const [deptFilter, setDeptFilter] = useState<'All' | DepartmentName>('All');
  const [localQuery, setLocalQuery] = useState('');

  // All-Subjects Syllabus, Formula Hacks & Theory Sheet Explorer
  const [compDeptTab, setCompDeptTab] = useState<CompendiumDeptFilter>('All');
  const [compQuery, setCompQuery] = useState('');
  const [activeCompendium, setActiveCompendium] = useState<SubjectCompendium | null>(null);
  const [compModalTab, setCompModalTab] = useState<'formulas' | 'theory' | 'syllabus'>('formulas');

  // Prescribed Texts & Interactive Chapter Study Reader
  const [syllabusTab, setSyllabusTab] = useState<SyllabusFilter>('All');
  const [syllabusQuery, setSyllabusQuery] = useState('');
  const [activeStudyText, setActiveStudyText] = useState<LiteraryStudyText | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<number, boolean>>({});
  const [readerTab, setReaderTab] = useState<'chapters' | 'characters' | 'links'>('chapters');

  // Public Media Free E-Books Live Search (Open Library)
  const [ebookQuery, setEbookQuery] = useState('Shakespeare Chaucer Nigerian Literature');
  const [ebookResults, setEbookResults] = useState<OpenLibraryBook[]>([]);
  const [ebookLoading, setEbookLoading] = useState(false);
  const [ebookError, setEbookError] = useState('');
  const [hasSearchedEbooks, setHasSearchedEbooks] = useState(false);

  // Admin / Full Tutor Upload Drawer
  const canManageLibrary =
    profile?.role === 'primary_admin' ||
    profile?.role === 'partner_admin' ||
    ((profile?.role === 'tutor' || (profile?.isTutor && profile?.tutorStatus === 'approved')) &&
      profile?.tutorTier !== 'partial');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDept, setNewDept] = useState<DepartmentName>('General');
  const [newSubject, setNewSubject] = useState('Use of English');
  const [newUrl, setNewUrl] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchMaterials().then(setMaterials);
  }, []);

  useEffect(() => {
    if (!activeStudyText && !activeCompendium) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveStudyText(null);
        setActiveCompendium(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStudyText, activeCompendium]);

  const openStudyReader = (text: LiteraryStudyText) => {
    setActiveStudyText(text);
    setReaderTab('chapters');
    const initialExpanded: Record<number, boolean> = {};
    text.sections.forEach((_, idx) => {
      initialExpanded[idx] = idx < 3;
    });
    setExpandedSections(initialExpanded);
  };

  const openCompendiumModal = (
    comp: SubjectCompendium,
    initialTab: 'formulas' | 'theory' | 'syllabus' = 'formulas'
  ) => {
    setActiveCompendium(comp);
    setCompModalTab(initialTab);
  };

  const toggleAllChapters = (expand: boolean) => {
    if (!activeStudyText) return;
    const next: Record<number, boolean> = {};
    activeStudyText.sections.forEach((_, idx) => {
      next[idx] = expand;
    });
    setExpandedSections(next);
  };

  const toggleSection = (idx: number) => {
    setExpandedSections((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const filteredCompendiums = useMemo(() => {
    const q = compQuery.trim().toLowerCase();
    return SUBJECT_COMPENDIUMS.filter((item) => {
      if (compDeptTab !== 'All' && !item.departmentsList.includes(compDeptTab)) return false;
      if (!q) return true;
      return `${item.subject} ${item.department} ${item.tagline} ${item.briefing} ${item.syllabusTopics.join(' ')} ${item.formulaHacks.map((f) => `${f.name} ${f.formula}`).join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [compDeptTab, compQuery]);

  const filteredSyllabusTexts = useMemo(() => {
    const q = syllabusQuery.trim().toLowerCase();
    return LIBRARY_STUDY_TEXTS.filter((item) => {
      if (!matchesSyllabusTab(item, syllabusTab)) return false;
      if (!q) return true;
      return `${item.title} ${item.author} ${item.category} ${item.overview} ${item.themes.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [syllabusTab, syllabusQuery]);

  const searchOpenLibrary = async (queryText: string) => {
    const clean = queryText.trim();
    if (!clean) return;
    setEbookLoading(true);
    setEbookError('');
    setHasSearchedEbooks(true);
    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(clean)}&limit=8`
      );
      if (!res.ok) throw new Error('Open Library search is temporarily unreachable.');
      const json = (await res.json()) as { docs?: OpenLibraryBook[] };
      setEbookResults(Array.isArray(json.docs) ? json.docs.slice(0, 8) : []);
    } catch {
      setEbookError(
        'Could not fetch live results right now. Use any verified public e-book repository below directly.'
      );
      setEbookResults([]);
    } finally {
      setEbookLoading(false);
    }
  };

  useEffect(() => {
    searchOpenLibrary('Nigeria JAMB Literature Shakespeare Chaucer');
  }, []);

  const filteredMaterials = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    return materials.filter((item) => {
      if (deptFilter !== 'All' && item.department !== deptFilter) return false;
      if (!q) return true;
      return `${item.title} ${item.subject} ${item.department} ${item.description || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [materials, deptFilter, localQuery]);

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError('');
    setSaveMessage('');
    setSaving(true);
    try {
      const created = await addLibraryMaterial({
        title: newTitle,
        department: newDept,
        subject: newSubject,
        fileUrl: newUrl,
        description: newDesc,
        uploadedBy: profile?.name || 'SIFL Administration',
      });
      setMaterials((prev) => [created, ...prev]);
      setNewTitle('');
      setNewUrl('');
      setNewDesc('');
      setSaveMessage('Added to SIFL Library in Firestore.');
      setShowAddForm(false);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save study material.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="sifl-hero-glow min-h-screen py-12 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <section className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-[#F59E0B]">
              SIFL Academic Repository · Science Formula Hacks, Commercial Sheets, All 17 JAMB Syllabuses &amp; Literature
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              SIFL Digital Library &amp; Subject Mastery Hub
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              Study Science formula hacks and theory sheets, Commercial accounting/economics equations, all 17 JAMB subject syllabuses, and prescribed texts including <span className="font-semibold text-white">Wounds to Wings</span>—with direct WhatsApp links for full tutor class explanations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Join SIFL WhatsApp Class</span>
            </a>

            {canManageLibrary && (
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2.5 text-xs font-semibold text-[#0E0F13] hover:bg-[#FFB020] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{showAddForm ? 'Close Form' : 'Add Resource to Library'}</span>
              </button>
            )}
          </div>
        </section>

        {saveMessage && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
            {saveMessage}
          </div>
        )}

        {showAddForm && canManageLibrary && (
          <form
            onSubmit={handleAddMaterial}
            className="rounded-2xl border border-[#F59E0B]/35 bg-[#16181F] p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-bold text-white">Publish New SIFL Library Book or Guide</h2>
            {saveError && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {saveError}
              </p>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs text-zinc-400">Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Organic Chemistry Mechanisms PDF"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400">Department</label>
                <select
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value as DepartmentName)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-sm text-white"
                >
                  <option value="General">General (Universal)</option>
                  <option value="Art">Art</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Science">Science</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-400">Subject</label>
                <input
                  type="text"
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="e.g. Chemistry"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-zinc-400">Direct Resource URL (https://...)</label>
                <input
                  type="url"
                  required
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://openstax.org/..."
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400">Short Summary</label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Brief note for students..."
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#F59E0B] px-5 py-2.5 text-xs font-semibold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Publishing...' : 'Publish to SIFL Library'}
            </button>
          </form>
        )}

        {/* 1. ALL-SUBJECTS JAMB SYLLABUS, FORMULA HACKS & THEORY SHEETS */}
        <section className="space-y-6 rounded-2xl border border-[#F59E0B]/30 bg-[#16181F] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#F59E0B]">
                All 17 UTME Subjects · Science Formula Hacks, Commercial Accounting Sheets &amp; Full Briefings
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white flex items-center gap-2.5">
                <Atom className="h-6 w-6 text-[#F59E0B]" />
                <span>JAMB Syllabus Topics, Formula Hacks &amp; Theory Sheets</span>
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                Every subject is explained right inside the SIFL Library with formulas, core theory notes, syllabus topics, and CBT traps—plus a direct WhatsApp link to join our live tutor class for deeper walkthroughs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#0E0F13] p-1">
                {COMPENDIUM_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCompDeptTab(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      compDeptTab === tab.id
                        ? 'bg-[#F59E0B] text-[#0E0F13]'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={compQuery}
                  onChange={(e) => setCompQuery(e.target.value)}
                  placeholder="Search Physics, Accounting, CRS..."
                  className="rounded-lg border border-white/10 bg-[#0E0F13] py-2 pl-8 pr-3 text-xs text-white placeholder-zinc-500 focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {filteredCompendiums.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#0E0F13] p-8 text-center text-sm text-zinc-400">
              No subjects match that search query right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredCompendiums.map((comp) => {
                const whatsappUrl = buildWhatsAppSubjectUrl(comp);
                const firstFormula = comp.formulaHacks[0];
                return (
                  <article
                    key={comp.id}
                    className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0E0F13] p-5 hover:border-[#F59E0B]/50 transition-colors"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                          {comp.departmentsList.join(' · ')}
                        </span>
                        <span className="rounded border border-white/10 bg-[#16181F] px-2 py-0.5 text-[10px] font-medium text-zinc-300 whitespace-nowrap">
                          {comp.syllabusTopics.length} Topics · {comp.formulaHacks.length} Hacks
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-white">
                        {comp.subject}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-zinc-300">{comp.tagline}</p>
                      <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                        {comp.briefing}
                      </p>

                      {firstFormula && (
                        <div className="mt-3 rounded-lg border border-white/10 bg-[#16181F] px-3 py-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                            Quick Hack · {firstFormula.name}
                          </p>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-[#F59E0B]">
                            {firstFormula.formula}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-3.5 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => openCompendiumModal(comp, 'formulas')}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#F59E0B] px-3 py-2 text-xs font-semibold text-[#0E0F13] hover:bg-[#FFB020] transition-colors cursor-pointer"
                      >
                        <Calculator className="h-3.5 w-3.5" />
                        <span>Hacks &amp; Syllabus</span>
                      </button>

                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>WhatsApp Class</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* 2. Prescribed JAMB Texts (Wounds to Wings + Harmonized Texts) */}
        <section className="space-y-6 rounded-2xl border border-white/10 bg-[#16181F]/90 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#F59E0B]">
                Interactive Literature Reader · Wounds to Wings, Drama, Prose &amp; Poetry
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white flex items-center gap-2.5">
                <BookMarked className="h-6 w-6 text-[#F59E0B]" />
                <span>Prescribed Texts &amp; Chapter-by-Chapter Summaries</span>
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                Includes Samuel Adekoya’s <span className="text-zinc-200 font-medium">Wounds to Wings</span> (2027 UTME Use of English briefing), <span className="text-zinc-200 font-medium">The Lekki Headmaster</span>, Efua Sutherland, Shakespeare, Pede Hollist, Elma Shaw, Susanne Bellefeuille, and the complete Poetry selection.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#0E0F13] p-1">
                {SYLLABUS_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSyllabusTab(tab)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      syllabusTab === tab
                        ? 'bg-[#F59E0B] text-[#0E0F13]'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={syllabusQuery}
                  onChange={(e) => setSyllabusQuery(e.target.value)}
                  placeholder="Search Wounds to Wings, Okara..."
                  className="rounded-lg border border-white/10 bg-[#0E0F13] py-2 pl-8 pr-3 text-xs text-white placeholder-zinc-500 focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {filteredSyllabusTexts.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#0E0F13] p-8 text-center text-sm text-zinc-400">
              No prescribed literature texts match that filter right now.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredSyllabusTexts.map((text) => {
                const hasPublicDomainFull = text.freeLinks.some(
                  (link) => link.accessType === 'Full Free Text (Public Domain)'
                );
                return (
                  <article
                    key={text.id}
                    className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0E0F13] p-5 hover:border-[#F59E0B]/50 transition-colors"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                          {text.category}
                        </span>
                        <span className="rounded border border-white/10 bg-[#16181F] px-2 py-0.5 text-[10px] font-medium text-zinc-300 whitespace-nowrap">
                          {text.sections.length}{' '}
                          {text.category.includes('Drama')
                            ? 'Acts'
                            : text.category.includes('Poetry')
                            ? 'Parts'
                            : 'Sections'}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-white leading-snug">
                        {text.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-zinc-300">By {text.author}</p>
                      <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-zinc-400">
                        {text.overview}
                      </p>
                    </div>

                    <div className="mt-5 space-y-3 border-t border-white/10 pt-3.5">
                      <div className="flex items-center justify-between text-[11px] text-zinc-400">
                        <span className="truncate pr-2">{text.jambStatus}</span>
                        {hasPublicDomainFull && (
                          <span className="shrink-0 font-medium text-emerald-400">
                            Free Full Text
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => openStudyReader(text)}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2.5 text-xs font-semibold text-[#0E0F13] hover:bg-[#FFB020] transition-colors cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Read Study Notes &amp; Free Links</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. Public Media & Free E-Book Portals */}
        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium text-[#F59E0B]">Public Academic Media Links</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">
                Free E-Books, Open Textbooks &amp; Official Exam Media
              </h2>
            </div>
            <p className="text-xs text-zinc-400">
              All platforms open free in a new tab — zero paywall required.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PUBLIC_MEDIA_LIBRARIES.map((hub) => (
              <a
                key={hub.id}
                href={hub.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#16181F] p-5 hover:border-[#F59E0B]/60 transition-colors"
              >
                <div>
                  <p className="text-xs font-medium text-[#F59E0B]">
                    {hub.type} · {hub.highlight}
                  </p>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-white group-hover:text-[#F59E0B] transition-colors">
                    {hub.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">{hub.description}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs font-semibold text-[#F59E0B]">
                  <span className="inline-flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5" />
                    Access Free Media
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* 4. Live Open Library Free E-Books Search */}
        <section className="rounded-2xl border border-white/10 bg-[#16181F] p-6 sm:p-7 space-y-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium text-[#F59E0B]">Open Library Public Catalog</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">
                Search Millions of Free E-Books Online
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Search any textbook, Literature novel, author, or JAMB topic to open free online editions via Open Library public media.
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                searchOpenLibrary(ebookQuery);
              }}
              className="flex w-full max-w-md items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={ebookQuery}
                  onChange={(e) => setEbookQuery(e.target.value)}
                  placeholder="Search Physics, Shakespeare, Accounting..."
                  className="w-full rounded-lg border border-white/10 bg-[#0E0F13] py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={ebookLoading}
                className="rounded-lg bg-[#F59E0B] px-4 py-2.5 text-xs font-semibold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {ebookLoading ? 'Searching...' : 'Search Books'}
              </button>
            </form>
          </div>

          {ebookError && (
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
              {ebookError}
            </p>
          )}

          {ebookLoading && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((slot) => (
                <div
                  key={`skel_${slot}`}
                  className="h-36 animate-pulse rounded-xl border border-white/10 bg-[#0E0F13]"
                />
              ))}
            </div>
          )}

          {!ebookLoading && hasSearchedEbooks && ebookResults.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ebookResults.map((book, idx) => {
                const openUrl = `https://openlibrary.org${book.key}`;
                return (
                  <a
                    key={`${book.key}_${idx}`}
                    href={openUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#0E0F13] p-4 hover:border-[#F59E0B]/50 transition-colors"
                  >
                    <div className="flex gap-3">
                      {book.cover_i ? (
                        <img
                          src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`}
                          alt={book.title}
                          referrerPolicy="no-referrer"
                          className="h-16 w-12 shrink-0 rounded border border-white/10 object-cover bg-[#16181F]"
                        />
                      ) : (
                        <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded border border-white/10 bg-[#16181F] text-[#F59E0B]">
                          <BookOpen className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="line-clamp-2 font-display text-sm font-semibold text-white group-hover:text-[#F59E0B]">
                          {book.title}
                        </h3>
                        <p className="mt-1 truncate text-[11px] text-zinc-400">
                          {book.author_name?.[0] || 'Public Domain Author'}
                          {book.first_publish_year ? ` · ${book.first_publish_year}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] font-semibold text-[#F59E0B]">
                      <span>Read / Borrow Free</span>
                      <ExternalLink className="h-3 w-3" />
                    </div>
                  </a>
                );
              })}
            </div>
          )}
        </section>

        {/* 5. SIFL Departmental Library & Curated Study Packs */}
        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-medium text-[#F59E0B]">SIFL Curated Books &amp; Compendiums</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white flex items-center gap-2">
                <Library className="h-6 w-6 text-[#F59E0B]" />
                <span>Departmental Study Packs &amp; Syllabus Books</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#16181F] p-1">
                {DEPT_TABS.map((dept) => (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => setDeptFilter(dept)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      deptFilter === dept
                        ? 'bg-[#F59E0B] text-[#0E0F13]'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={localQuery}
                  onChange={(e) => setLocalQuery(e.target.value)}
                  placeholder="Filter SIFL library..."
                  className="rounded-lg border border-white/10 bg-[#16181F] py-2 pl-8 pr-3 text-xs text-white placeholder-zinc-500 focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {filteredMaterials.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#16181F] p-8 text-center text-sm text-zinc-400">
              No SIFL Library items match this department or filter query yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredMaterials.map((item, idx) => {
                const safeUrl = isSafeHttpUrl(item.fileUrl);
                const linkedStudyId = MATERIAL_TO_STUDY_ID[item.id];
                const linkedStudyText = linkedStudyId
                  ? LIBRARY_STUDY_TEXTS.find((entry) => entry.id === linkedStudyId)
                  : undefined;

                const linkedCompId = MATERIAL_TO_COMPENDIUM_ID[item.id];
                const linkedComp = linkedCompId
                  ? SUBJECT_COMPENDIUMS.find((entry) => entry.id === linkedCompId)
                  : undefined;

                return (
                  <div
                    key={`${item.id}_${idx}`}
                    className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#16181F] p-5"
                  >
                    <div>
                      <p className="text-xs font-medium text-[#F59E0B]">
                        {item.department} · {item.subject}
                      </p>
                      <h3 className="mt-1.5 font-display text-base font-semibold text-white">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                      <span className="text-[11px] text-zinc-500">
                        {item.uploadedBy || 'SIFL Academic Senate'}
                      </span>
                      <div className="flex items-center gap-3">
                        {linkedStudyText && (
                          <button
                            type="button"
                            onClick={() => openStudyReader(linkedStudyText)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>Study Summary</span>
                          </button>
                        )}
                        {linkedComp && (
                          <button
                            type="button"
                            onClick={() => openCompendiumModal(linkedComp, 'formulas')}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Calculator className="h-3.5 w-3.5" />
                            <span>Formula Hacks</span>
                          </button>
                        )}
                        {safeUrl ? (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B] hover:underline whitespace-nowrap shrink-0"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>Open Book / Guide</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
                            <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                            SIFL Desk Print
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Subject Formula Hacks, Theory Sheet & JAMB Syllabus Modal */}
      {activeCompendium && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-sm"
          onClick={() => setActiveCompendium(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="compendium-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#111319] shadow-2xl"
          >
            <div className="border-b border-white/10 bg-[#16181F] px-5 py-4 sm:px-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                    {activeCompendium.departmentsList.join(' · ')} Department Mastery Sheet
                  </span>
                  <h2
                    id="compendium-modal-title"
                    className="mt-1 font-display text-xl font-bold text-white sm:text-2xl"
                  >
                    {activeCompendium.subject} — Formula Hacks, Theory &amp; Syllabus
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-400">{activeCompendium.tagline}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveCompendium(null)}
                  aria-label="Close subject sheet"
                  className="rounded-lg border border-white/10 bg-[#0E0F13] p-2 text-zinc-400 hover:border-white/25 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCompModalTab('formulas')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    compModalTab === 'formulas'
                      ? 'bg-[#F59E0B] text-[#0E0F13]'
                      : 'border border-white/10 bg-[#0E0F13] text-zinc-300 hover:text-white'
                  }`}
                >
                  <Calculator className="h-3.5 w-3.5" />
                  <span>Formula Hacks &amp; Equations ({activeCompendium.formulaHacks.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCompModalTab('theory')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    compModalTab === 'theory'
                      ? 'bg-[#F59E0B] text-[#0E0F13]'
                      : 'border border-white/10 bg-[#0E0F13] text-zinc-300 hover:text-white'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Theory Sheet ({activeCompendium.theorySheet.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCompModalTab('syllabus')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    compModalTab === 'syllabus'
                      ? 'bg-[#F59E0B] text-[#0E0F13]'
                      : 'border border-white/10 bg-[#0E0F13] text-zinc-300 hover:text-white'
                  }`}
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>JAMB Syllabus &amp; CBT Hacks</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7 space-y-5">
              <div className="rounded-xl border border-white/10 bg-[#16181F] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                  Subject Study Briefing
                </p>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-200">
                  {activeCompendium.briefing}
                </p>
              </div>

              {compModalTab === 'formulas' && (
                <div className="space-y-3">
                  {activeCompendium.formulaHacks.map((hack, idx) => (
                    <div
                      key={`${activeCompendium.id}_hack_${idx}`}
                      className="rounded-xl border border-white/10 bg-[#16181F] p-4 space-y-2"
                    >
                      <p className="font-display text-sm font-bold text-white">{hack.name}</p>
                      <div className="rounded-lg border border-[#F59E0B]/30 bg-[#0E0F13] px-3.5 py-2.5 font-mono text-xs sm:text-sm text-[#F59E0B] break-words">
                        {hack.formula}
                      </div>
                      <p className="text-xs leading-relaxed text-zinc-300">{hack.usage}</p>
                    </div>
                  ))}
                </div>
              )}

              {compModalTab === 'theory' && (
                <div className="space-y-3">
                  {activeCompendium.theorySheet.map((note, idx) => (
                    <div
                      key={`${activeCompendium.id}_theory_${idx}`}
                      className="rounded-xl border border-white/10 bg-[#16181F] p-4 space-y-1.5"
                    >
                      <h3 className="font-display text-sm font-bold text-[#F59E0B]">
                        {note.title}
                      </h3>
                      <p className="text-xs sm:text-sm leading-relaxed text-zinc-200">
                        {note.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {compModalTab === 'syllabus' && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-white/10 bg-[#16181F] p-4">
                    <h3 className="font-display text-sm font-bold text-white">
                      Official JAMB UTME Syllabus Topics ({activeCompendium.subject})
                    </h3>
                    <ol className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs leading-relaxed text-zinc-300">
                      {activeCompendium.syllabusTopics.map((topic, idx) => (
                        <li
                          key={`${activeCompendium.id}_topic_${idx}`}
                          className="flex gap-2 rounded-lg border border-white/5 bg-[#0E0F13] px-3 py-2"
                        >
                          <span className="font-semibold text-[#F59E0B]">{idx + 1}.</span>
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
                    <h3 className="font-display text-sm font-bold text-[#F59E0B]">
                      CBT Exam Speed Tips &amp; Common Traps
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-xs sm:text-sm leading-relaxed text-zinc-200">
                      {activeCompendium.cbtSpeedTips.map((tip, idx) => (
                        <li key={`${activeCompendium.id}_tip_${idx}`} className="flex gap-2">
                          <span className="font-bold text-[#F59E0B]">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {isSafeHttpUrl(activeCompendium.freeResourceUrl) && (
                    <a
                      href={activeCompendium.freeResourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#16181F] px-4 py-3 text-xs font-semibold text-[#F59E0B] hover:border-[#F59E0B]/50 transition-colors"
                    >
                      <span>Open External Free Resource: {activeCompendium.freeResourceLabel}</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              )}

              {/* WhatsApp Full Class Explanation Footer */}
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-bold text-emerald-300">
                    Need Full Live Explanation for {activeCompendium.subject}?
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-300">
                    Message {activeCompendium.whatsappTutorName} ({activeCompendium.whatsappTutorRole}) or join the SIFL WhatsApp Class Group for voice notes, past paper breakdowns, and Q&amp;A.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={buildWhatsAppSubjectUrl(activeCompendium)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-[#0E0F13] hover:bg-emerald-400 transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Message Tutor</span>
                  </a>
                  <a
                    href={WHATSAPP_GROUP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-[#0E0F13] px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                  >
                    <span>WhatsApp Group</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Literary Study Reader Modal */}
      {activeStudyText && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-sm"
          onClick={() => setActiveStudyText(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="study-reader-title"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#111319] shadow-2xl"
          >
            {/* Reader Sticky Top Bar */}
            <div className="border-b border-white/10 bg-[#16181F] px-5 py-4 sm:px-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                    <span className="text-[#F59E0B]">{activeStudyText.category}</span>
                    <span className="text-zinc-500">·</span>
                    <span className="text-zinc-300">{activeStudyText.jambStatus}</span>
                  </div>
                  <h2
                    id="study-reader-title"
                    className="mt-1 font-display text-xl font-bold text-white sm:text-2xl"
                  >
                    {activeStudyText.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    By <span className="text-zinc-200">{activeStudyText.author}</span> · Setting:{' '}
                    {activeStudyText.setting}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveStudyText(null)}
                  aria-label="Close study reader"
                  className="rounded-lg border border-white/10 bg-[#0E0F13] p-2 text-zinc-400 hover:border-white/25 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Reader Tabs */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReaderTab('chapters')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    readerTab === 'chapters'
                      ? 'bg-[#F59E0B] text-[#0E0F13]'
                      : 'border border-white/10 bg-[#0E0F13] text-zinc-300 hover:text-white'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>
                    {activeStudyText.category.includes('Drama')
                      ? 'Act-by-Act Summary'
                      : activeStudyText.category.includes('Poetry')
                      ? 'Stanza & Poem Notes'
                      : 'Chapter & Section Briefings'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setReaderTab('characters')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    readerTab === 'characters'
                      ? 'bg-[#F59E0B] text-[#0E0F13]'
                      : 'border border-white/10 bg-[#0E0F13] text-zinc-300 hover:text-white'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Characters, Themes &amp; Devices</span>
                </button>

                <button
                  type="button"
                  onClick={() => setReaderTab('links')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    readerTab === 'links'
                      ? 'bg-[#F59E0B] text-[#0E0F13]'
                      : 'border border-white/10 bg-[#0E0F13] text-zinc-300 hover:text-white'
                  }`}
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>Exam Tips &amp; Free Read Websites</span>
                </button>
              </div>
            </div>

            {/* Reader Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7 space-y-6">
              {/* Overview Box */}
              <div className="rounded-xl border border-white/10 bg-[#16181F] p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                  Plot &amp; Syllabus Overview
                </p>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-200">
                  {activeStudyText.overview}
                </p>
              </div>

              {readerTab === 'chapters' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium text-zinc-300">
                      Showing {activeStudyText.sections.length} structured study units
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleAllChapters(true)}
                        className="rounded-md border border-white/10 bg-[#16181F] px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-[#F59E0B]/50 cursor-pointer"
                      >
                        Expand All
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleAllChapters(false)}
                        className="rounded-md border border-white/10 bg-[#16181F] px-2.5 py-1 text-[11px] font-medium text-zinc-400 hover:text-white cursor-pointer"
                      >
                        Collapse All
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {activeStudyText.sections.map((section, idx) => {
                      const isOpen = !!expandedSections[idx];
                      return (
                        <div
                          key={`${activeStudyText.id}_sec_${idx}`}
                          className="rounded-xl border border-white/10 bg-[#16181F] overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => toggleSection(idx)}
                            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                                {section.heading}
                              </span>
                              <h3 className="font-display text-sm sm:text-base font-semibold text-white">
                                {section.title}
                              </h3>
                            </div>
                            {isOpen ? (
                              <ChevronUp className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                            ) : (
                              <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400" />
                            )}
                          </button>

                          {isOpen && (
                            <div className="border-t border-white/10 bg-[#0E0F13]/70 px-4 py-3.5">
                              <p className="text-xs sm:text-sm leading-relaxed text-zinc-300">
                                {section.summary}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {readerTab === 'characters' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Key Characters &amp; Figures
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {activeStudyText.characters.map((char, idx) => (
                        <div
                          key={`${activeStudyText.id}_char_${idx}`}
                          className="rounded-xl border border-white/10 bg-[#16181F] p-4"
                        >
                          <p className="font-display text-sm font-semibold text-[#F59E0B]">
                            {char.name}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-zinc-300">{char.role}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-[#16181F] p-4">
                      <h3 className="font-display text-sm font-bold text-white">Major Themes</h3>
                      <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-zinc-300">
                        {activeStudyText.themes.map((theme, idx) => (
                          <li key={`${activeStudyText.id}_theme_${idx}`} className="flex gap-2">
                            <span className="text-[#F59E0B]">•</span>
                            <span>{theme}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#16181F] p-4">
                      <h3 className="font-display text-sm font-bold text-white">
                        Literary &amp; Poetic Devices
                      </h3>
                      <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-zinc-300">
                        {activeStudyText.literaryDevices.map((device, idx) => (
                          <li key={`${activeStudyText.id}_dev_${idx}`} className="flex gap-2">
                            <span className="text-[#F59E0B]">•</span>
                            <span>{device}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {readerTab === 'links' && (
                <div className="space-y-6">
                  <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
                    <h3 className="font-display text-sm font-bold text-[#F59E0B]">
                      High-Yield JAMB / WAEC Exam Focus Tips
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-xs sm:text-sm leading-relaxed text-zinc-200">
                      {activeStudyText.examTips.map((tip, idx) => (
                        <li key={`${activeStudyText.id}_tip_${idx}`} className="flex gap-2">
                          <span className="font-bold text-[#F59E0B]">{idx + 1}.</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Verified Free Reading Texts, Open Libraries &amp; Study Portals
                    </h3>
                    <p className="mt-1 text-xs text-zinc-400">
                      Public-domain classics open complete full text directly; copyrighted contemporary texts link to legal Open Library borrowing and free Nigerian exam portals.
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {activeStudyText.freeLinks.map((link, idx) => {
                        const safe = isSafeHttpUrl(link.url);
                        if (!safe) return null;
                        return (
                          <a
                            key={`${activeStudyText.id}_link_${idx}`}
                            href={safe}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#16181F] p-4 hover:border-[#F59E0B]/60 transition-colors"
                          >
                            <div>
                              <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                                {link.accessType}
                              </span>
                              <p className="mt-1 font-display text-sm font-semibold text-white group-hover:text-[#F59E0B]">
                                {link.label}
                              </p>
                              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                                {link.note}
                              </p>
                            </div>
                            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs font-semibold text-[#F59E0B]">
                              <span>Open Resource</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* WhatsApp Full Literature Class Explanation Bar */}
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-bold text-emerald-300">
                    Join Live WhatsApp Class Explanation for {activeStudyText.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-zinc-300">
                    Connect with Head of Arts Babajide Kingsley (Emkay) or enter the SIFL WhatsApp Class Group for full chapter tutorials and UTME questions.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={`${WHATSAPP_DIRECT_URL}?text=${encodeURIComponent(`Hello Babajide Kingsley (Emkay), I am studying "${activeStudyText.title}" in the SIFL Digital Library and need the full class explanation.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-[#0E0F13] hover:bg-emerald-400 transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Chat Tutor</span>
                  </a>
                  <a
                    href={WHATSAPP_GROUP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-[#0E0F13] px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                  >
                    <span>WhatsApp Group</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
