import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  FileText,
  Globe,
  Library,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PUBLIC_MEDIA_LIBRARIES, SEED_MATERIALS } from '../data/seedData';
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

const DEPT_TABS: Array<'All' | DepartmentName> = ['All', 'General', 'Science', 'Art', 'Commercial'];

export const SiflLibraryPage: React.FC = () => {
  const { profile } = useAuth();
  const [materials, setMaterials] = useState<MaterialItem[]>(SEED_MATERIALS);
  const [deptFilter, setDeptFilter] = useState<'All' | DepartmentName>('All');
  const [localQuery, setLocalQuery] = useState('');

  // Public Media Free E-Books Live Search (Open Library)
  const [ebookQuery, setEbookQuery] = useState('Nigerian Literature Physics Economics');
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
        'Could not fetch live results right now. Use any verified public e-book repository above directly.'
      );
      setEbookResults([]);
    } finally {
      setEbookLoading(false);
    }
  };

  useEffect(() => {
    searchOpenLibrary('Nigeria JAMB Physics Literature Economics');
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
              SIFL Academic Repository · Free Public E-Books &amp; Open Media
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              SIFL Digital Library &amp; Public Media E-Books
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              Access SIFL department revision compendiums, 2027 JAMB policy and text study guides, plus direct connections to verified global public media platforms for free textbooks, literature classics, and video lectures.
            </p>
          </div>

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

        {/* 1. Public Media & Free E-Book Portals */}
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

        {/* 2. Live Open Library Free E-Books Search */}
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
                  placeholder="Search Physics, Shakespeare, Economics..."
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

        {/* 3. SIFL Departmental Library & JAMB 2027 Guides */}
        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-medium text-[#F59E0B]">SIFL Curated Books &amp; Compendiums</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white flex items-center gap-2">
                <Library className="h-6 w-6 text-[#F59E0B]" />
                <span>Departmental Study Packs &amp; 2027 Reading Texts</span>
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
                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                      <span className="text-[11px] text-zinc-500">
                        {item.uploadedBy || 'SIFL Academic Senate'}
                      </span>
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
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
