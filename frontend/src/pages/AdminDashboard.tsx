import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  Search,
  Settings2,
  ShieldCheck,
  Unlock,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { NotificationBell } from '../components/NotificationBell';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS_CONFIG, SIFL_ASSETS } from '../data/seedData';
import { db, handleFirestoreError, OperationType, PRIMARY_ADMIN_EMAIL } from '../lib/firebase';
import { useRouter } from '../lib/router';
import {
  enforceAndCreateStaffMember,
  generateDepartmentAccessCodes,
  searchUsersAcrossDepartments,
  toggleMockLock,
  updateCmsConfig,
} from '../lib/siflService';
import type {
  AccessCodeRecord,
  DepartmentName,
  HostelItem,
  ProductItem,
  SiflProject,
  UserProfile,
} from '../types/sifl';

const ALL_DEPTS: DepartmentName[] = ['Science', 'Art', 'Commercial', 'General'];

type AdminTab =
  | 'overview'
  | 'add-student'
  | 'search'
  | 'staff'
  | 'projects'
  | 'store'
  | 'cms';

export const AdminDashboard: React.FC<{ initialTab?: AdminTab }> = ({ initialTab = 'overview' }) => {
  const { profile, firebaseUser, globalConfig, logout } = useAuth();
  const { navigate } = useRouter();
  const [tab, setTab] = useState<AdminTab>(initialTab);

  // Analytics & Lists
  const [allUsers, setAllUsers] = useState<Array<UserProfile & { accessCodes: AccessCodeRecord[] }>>([]);
  const [projects, setProjects] = useState<SiflProject[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [hostels, setHostels] = useState<HostelItem[]>([]);

  // Core Feature 1: Add Student -> Dept Access Code
  const [stuName, setStuName] = useState('');
  const [stuEmail, setStuEmail] = useState('');
  const [stuPhone, setStuPhone] = useState('');
  const [stuDepts, setStuDepts] = useState<DepartmentName[]>(['Science']);
  const [generatedCodes, setGeneratedCodes] = useState<Array<{ department: DepartmentName; code: string }>>([]);

  // Core Feature 2: Smart Filter Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Array<UserProfile & { accessCodes: AccessCodeRecord[] }>>([]);

  // Staff / Limits Management (Primary Admin only)
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffRole, setStaffRole] = useState<'partner_admin' | 'tutor' | 'partner_admin_tutor'>('tutor');
  const [staffDepts, setStaffDepts] = useState<DepartmentName[]>(['Science']);

  // Store Manager
  const [prodName, setProdName] = useState('');
  const [prodCat, setProdCat] = useState('Laptops');
  const [prodPrice, setProdPrice] = useState('350000');
  const [prodSpecs, setProdSpecs] = useState('');
  const [hosName, setHosName] = useState('');
  const [hosCampus, setHosCampus] = useState('UNILAG / YABATECH');
  const [hosPrice, setHosPrice] = useState('350000');
  const [hosRoom, setHosRoom] = useState('Self-Contain Studio');

  // CMS (Primary Admin only)
  const [cmsHeadline, setCmsHeadline] = useState(globalConfig.heroHeadline);
  const [cmsSubheadline, setCmsSubheadline] = useState(globalConfig.heroSubheadline);
  const [cmsAbout, setCmsAbout] = useState(globalConfig.aboutSummary);
  const [cmsAnnouncement, setCmsAnnouncement] = useState(globalConfig.announcement);

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const isPrimaryAdmin =
    profile?.role === 'primary_admin' ||
    profile?.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL;
  const isAdmin = isPrimaryAdmin || profile?.role === 'partner_admin';

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setCmsHeadline(globalConfig.heroHeadline || '');
    setCmsSubheadline(globalConfig.heroSubheadline || '');
    setCmsAbout(globalConfig.aboutSummary || '');
    setCmsAnnouncement(globalConfig.announcement || '');
  }, [globalConfig]);

  const reloadAdminData = async () => {
    if (!isAdmin) return;
    try {
      const [usersList, projSnap, prodSnap, hosSnap] = await Promise.all([
        searchUsersAcrossDepartments(''),
        getDocs(collection(db, 'sifl_projects')),
        getDocs(collection(db, 'products')),
        getDocs(collection(db, 'hostels')),
      ]);
      setAllUsers(usersList);
      setSearchResults(usersList);
      setProjects(projSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as SiflProject[]);
      setProducts(prodSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as ProductItem[]);
      setHostels(hosSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as HostelItem[]);
    } catch {
      // handled cleanly
    }
  };

  useEffect(() => {
    reloadAdminData();
  }, [isAdmin]);

  if (!profile || !isAdmin) {
    return (
      <div className="sifl-hero-glow min-h-screen flex items-center justify-center p-6 text-white">
        <div className="max-w-md rounded-2xl border border-white/10 bg-[#16181F] p-8 text-center">
          <h1 className="font-display text-xl font-bold">Admin Console Access Restricted</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Sign in with Primary Admin ({PRIMARY_ADMIN_EMAIL}) or a Partner Admin account.
          </p>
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

  const handleAddStudentAndCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    setGeneratedCodes([]);
    if (!firebaseUser) return;
    setBusy(true);
    try {
      const res = await generateDepartmentAccessCodes({
        name: stuName,
        email: stuEmail,
        phone: stuPhone,
        departments: stuDepts,
        createdByUid: firebaseUser.uid,
      });
      setGeneratedCodes(res.codes);
      setFeedback(`Student ${stuName} (${res.memberId}) enrolled and notified in Realtime.`);
      setStuName('');
      setStuEmail('');
      setStuPhone('');
      await reloadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate access codes.');
    } finally {
      setBusy(false);
    }
  };

  const handleSearch = async (val: string) => {
    setSearchQuery(val);
    const results = await searchUsersAcrossDepartments(val);
    setSearchResults(results);
  };

  const handleToggleMock = async () => {
    if (!isPrimaryAdmin) return;
    setError('');
    setFeedback('');
    await toggleMockLock(!globalConfig.isMockEnabled, profile.email);
    setFeedback(`Mock CBT Portal is now ${!globalConfig.isMockEnabled ? 'UNLOCKED' : 'LOCKED'}.`);
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    if (!isPrimaryAdmin) {
      setError('Only Primary Admin can create Partner Admins or Tutors.');
      return;
    }
    setBusy(true);
    const resolvedRole = staffRole === 'tutor' ? 'tutor' : 'partner_admin';
    const isAlsoTutor = staffRole === 'tutor' || staffRole === 'partner_admin_tutor';
    try {
      await enforceAndCreateStaffMember({
        name: staffName,
        email: staffEmail,
        phone: staffPhone,
        role: resolvedRole,
        isTutor: isAlsoTutor,
        departments: staffDepts,
      });
      const label =
        staffRole === 'partner_admin_tutor'
          ? 'Partner Admin + Tutor'
          : resolvedRole.replace('_', ' ');
      setFeedback(`Created ${label} account for ${staffName}.`);
      setStaffName('');
      setStaffEmail('');
      setStaffPhone('');
      await reloadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Role limit exceeded.');
    } finally {
      setBusy(false);
    }
  };

  const handleProjectDecision = async (projectId: string, status: 'approved' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'sifl_projects', projectId), {
        status,
        updatedAt: serverTimestamp(),
      });
      setFeedback(`Project marked as ${status}.`);
      await reloadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `sifl_projects/${projectId}`);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'products'), {
        name: prodName.trim(),
        category: prodCat,
        priceNaira: Number(prodPrice) || 0,
        specs: prodSpecs.trim(),
        imageUrl: SIFL_ASSETS.gadgetsImg,
        inStock: true,
        createdAt: serverTimestamp(),
      });
      setProdName('');
      setProdSpecs('');
      setFeedback('Product added to SIFL Store.');
      await reloadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'products');
    }
  };

  const handleAddHostel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'hostels'), {
        name: hosName.trim(),
        campus: hosCampus,
        pricePerYearNaira: Number(hosPrice) || 0,
        roomType: hosRoom,
        amenities: 'Verified water, security & study desk',
        imageUrl: SIFL_ASSETS.hostelImg,
        available: true,
        createdAt: serverTimestamp(),
      });
      setHosName('');
      setFeedback('Hostel listing published.');
      await reloadAdminData();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'hostels');
    }
  };

  const handleSaveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPrimaryAdmin) return;
    await updateCmsConfig(
      {
        heroHeadline: cmsHeadline,
        heroSubheadline: cmsSubheadline,
        aboutSummary: cmsAbout,
        announcement: cmsAnnouncement,
      },
      profile.email
    );
    setFeedback('CMS Homepage write-ups and announcement saved live.');
  };

  const studentUsers = allUsers.filter((u) => u.role === 'student');
  const partnerAdmins = allUsers.filter((u) => u.role === 'partner_admin');
  const tutors = allUsers.filter((u) => u.role === 'tutor' || u.isTutor === true);

  return (
    <div className="sifl-hero-glow min-h-screen py-8 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-medium text-[#F59E0B]">
              {isPrimaryAdmin ? 'Primary Admin Console · Babajide Kingsley Emkay' : 'Partner Admin Console'}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              SIFL Command & Management Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <NotificationBell />
            <button
              type="button"
              onClick={() => navigate('/tutor')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#16181F] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:text-white cursor-pointer"
            >
              Tutor Console
            </button>
            {isPrimaryAdmin && (
              <button
                type="button"
                onClick={handleToggleMock}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                  globalConfig.isMockEnabled
                    ? 'border border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                    : 'border border-amber-500/40 bg-amber-950/40 text-amber-300'
                }`}
              >
                {globalConfig.isMockEnabled ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                <span>Mock CBT: {globalConfig.isMockEnabled ? 'UNLOCKED' : 'LOCKED'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => logout().then(() => navigate('/'))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#16181F] px-3.5 py-2 text-xs text-zinc-300 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Analytics' },
            { id: 'add-student', label: 'Add Student & Dept Code' },
            { id: 'search', label: 'Smart Filter Search' },
            { id: 'staff', label: 'Team & Role Limits' },
            { id: 'projects', label: 'Approve Projects' },
            { id: 'store', label: 'Gadgets & Hostels' },
            { id: 'cms', label: 'Primary Admin CMS' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id as AdminTab);
                if (item.id === 'add-student') navigate('/primary-admin/add-student');
              }}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                tab === item.id
                  ? 'bg-[#F59E0B] text-[#0E0F13]'
                  : 'border border-white/10 bg-[#16181F] text-zinc-300 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {feedback && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-3.5 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-950/30 p-3.5 text-xs text-red-200">
            <XCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* TAB: OVERVIEW ANALYTICS */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                <p className="text-xs text-zinc-400">Total Students</p>
                <p className="mt-2 font-mono-tabular text-2xl font-bold text-white">{studentUsers.length}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                <p className="text-xs text-zinc-400">Partner Admins (Hard Limit 5)</p>
                <p className="mt-2 font-mono-tabular text-2xl font-bold text-[#F59E0B]">
                  {partnerAdmins.length} / 5
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                <p className="text-xs text-zinc-400">Department Tutors</p>
                <p className="mt-2 font-mono-tabular text-2xl font-bold text-white">{tutors.length}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                <p className="text-xs text-zinc-400">Pending Projects</p>
                <p className="mt-2 font-mono-tabular text-2xl font-bold text-white">
                  {projects.filter((p) => p.status === 'pending').length}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {DEPARTMENTS_CONFIG.map((dept) => {
                const deptStu = studentUsers.filter((s) => s.departments?.includes(dept.id)).length;
                const deptTut = tutors.filter((t) => t.departments?.includes(dept.id)).length;
                return (
                  <div key={dept.id} className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                    <p className="font-mono-tabular text-xs text-[#F59E0B]">SIFL-{dept.code}</p>
                    <h3 className="mt-1 font-display text-base font-semibold text-white">{dept.id}</h3>
                    <p className="mt-3 text-xs text-zinc-300">
                      Students: <span className="font-mono-tabular font-bold">{deptStu}</span>
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Tutors: <span className="font-mono-tabular font-bold">{deptTut} / 3</span>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB: ADD STUDENT & GENERATE DEPT ACCESS CODE (/primary-admin/add-student) */}
        {tab === 'add-student' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleAddStudentAndCode}
              className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <UserPlus className="h-5 w-5 text-[#F59E0B]" />
                <h2 className="font-display text-lg font-semibold text-white">
                  Enroll Student & Generate Dept Access Code
                </h2>
              </div>
              <p className="text-xs text-zinc-400">
                Generates a unique SIFL-DEPT-XXXX access code per selected department and triggers a Realtime notification to both student and Primary Admin.
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-300">Student Full Name</label>
                  <input
                    type="text"
                    required
                    value={stuName}
                    onChange={(e) => setStuName(e.target.value)}
                    placeholder="e.g. Okafor Chinedu"
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={stuPhone}
                    onChange={(e) => setStuPhone(e.target.value)}
                    placeholder="08012345678"
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300">Student Email</label>
                <input
                  type="email"
                  required
                  value={stuEmail}
                  onChange={(e) => setStuEmail(e.target.value)}
                  placeholder="student@gmail.com"
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300">Departments (Multi-Select)</label>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {ALL_DEPTS.map((dept) => {
                    const active = stuDepts.includes(dept);
                    return (
                      <button
                        key={dept}
                        type="button"
                        onClick={() =>
                          setStuDepts((prev) =>
                            prev.includes(dept)
                              ? prev.length > 1
                                ? prev.filter((d) => d !== dept)
                                : prev
                              : [...prev, dept]
                          )
                        }
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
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

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-5 py-3 text-sm font-semibold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-50 cursor-pointer"
              >
                <KeyRound className="h-4 w-4" />
                <span>{busy ? 'Generating Codes...' : 'Generate Access Code & Notify'}</span>
              </button>
            </form>

            <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#16181F] p-6">
              <h3 className="font-display text-base font-semibold text-white">Generated Access Codes</h3>
              {generatedCodes.length === 0 ? (
                <p className="mt-3 text-xs text-zinc-400">
                  Submit the student enrollment form to issue department codes like <span className="font-mono-tabular text-zinc-200">SIFL-SCI-8392</span>.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {generatedCodes.map((c) => (
                    <div
                      key={c.code}
                      className="rounded-xl border border-[#F59E0B]/40 bg-[#1B170D] p-4"
                    >
                      <p className="text-xs text-zinc-400">{c.department} Department</p>
                      <p className="mt-1 font-mono-tabular text-xl font-bold text-[#F59E0B]">{c.code}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: SMART FILTER SEARCH */}
        {tab === 'search' && (
          <div className="rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Smart Filter Search Across Departments
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Search instantly by Phone, Email, Name, Member ID, or Access Code.
              </p>
            </div>
            <div className="relative max-w-lg">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Type phone, email, name, or SIFL-SCI..."
                className="w-full rounded-lg border border-white/10 bg-[#0E0F13] py-2.5 pl-10 pr-4 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-zinc-400">
                  <tr>
                    <th className="py-3 pr-4">Member ID</th>
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Phone / Email</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3 pr-4">Departments</th>
                    <th className="py-3">Access Codes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {searchResults.map((u) => (
                    <tr key={u.uid} className="hover:bg-white/[0.02]">
                      <td className="py-3 pr-4 font-mono-tabular text-[#F59E0B]">{u.memberId || u.uid.slice(0, 8)}</td>
                      <td className="py-3 pr-4 font-semibold text-white">{u.name}</td>
                      <td className="py-3 pr-4 text-zinc-300">
                        {u.phone || '—'}
                        <br />
                        <span className="text-zinc-500">{u.email}</span>
                      </td>
                      <td className="py-3 pr-4 text-zinc-300">
                        {u.role === 'partner_admin' && u.isTutor ? 'partner_admin + tutor' : u.role}
                      </td>
                      <td className="py-3 pr-4 text-zinc-300">{(u.departments || []).join(', ')}</td>
                      <td className="py-3 font-mono-tabular text-[#F59E0B]">
                        {u.accessCodes.length > 0 ? u.accessCodes.map((c) => c.code).join(', ') : 'None'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: STAFF & HARD LIMITS */}
        {tab === 'staff' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateStaff}
              className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#F59E0B]" />
                <h2 className="font-display text-lg font-semibold text-white">
                  Create Partner Admin or Tutor (Hard Limits Enforced)
                </h2>
              </div>
              <p className="text-xs text-zinc-400">
                1 Primary Admin only · Max 5 Partner Admins · Max 3 Tutors per Department.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input type="text" required value={staffName} onChange={(e) => setStaffName(e.target.value)} placeholder="Full Name" className="rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white" />
                <input type="tel" required value={staffPhone} onChange={(e) => setStaffPhone(e.target.value)} placeholder="Phone" className="rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white" />
              </div>
              <input type="email" required value={staffEmail} onChange={(e) => setStaffEmail(e.target.value)} placeholder="Staff Google Email" className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white" />

              <select
                value={staffRole}
                onChange={(e) => setStaffRole(e.target.value as 'partner_admin' | 'tutor' | 'partner_admin_tutor')}
                className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white"
              >
                <option value="tutor">Department Tutor (Max 3 per dept)</option>
                <option value="partner_admin">Partner Admin (Max 5 total)</option>
                <option value="partner_admin_tutor">Both: Partner Admin + Department Tutor</option>
              </select>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {ALL_DEPTS.map((d) => {
                  const active = staffDepts.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() =>
                        setStaffDepts((prev) =>
                          prev.includes(d)
                            ? prev.length > 1
                              ? prev.filter((x) => x !== d)
                              : prev
                            : [...prev, d]
                        )
                      }
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                        active ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]' : 'border-white/10 bg-[#0E0F13] text-zinc-400'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                disabled={busy || !isPrimaryAdmin}
                className="rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0E0F13] disabled:opacity-50 cursor-pointer"
              >
                {isPrimaryAdmin ? 'Assign Role with Limit Check' : 'Primary Admin Only'}
              </button>
            </form>

            <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-3">
              <h3 className="font-display text-base font-semibold text-white">Active Staff Directory</h3>
              {Array.from(new Map([...partnerAdmins, ...tutors].map((st) => [st.uid, st])).values()).map((st) => (
                <div key={st.uid} className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0E0F13] px-4 py-3 text-xs">
                  <div>
                    <p className="font-semibold text-white">{st.name}</p>
                    <p className="text-zinc-400">{st.email} · {(st.departments || []).join(', ')}</p>
                  </div>
                  <span className="font-mono-tabular text-[#F59E0B]">
                    {st.role === 'partner_admin' && st.isTutor ? 'partner_admin + tutor' : st.role}
                  </span>
                </div>
              ))}
              {partnerAdmins.length === 0 && tutors.length === 0 && (
                <p className="text-xs text-zinc-400">No Partner Admins or Tutors assigned yet.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB: INNOVATION LAB APPROVALS */}
        {tab === 'projects' && (
          <div className="rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white">Innovation Lab Project Queue</h2>
            {projects.length === 0 ? (
              <p className="text-xs text-zinc-400">No student projects in queue.</p>
            ) : (
              <div className="space-y-3">
                {projects.map((p) => (
                  <div key={p.id} className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0E0F13] p-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs text-[#F59E0B]">
                        {p.department} · {p.studentName} · Status: {p.status}
                      </p>
                      <h3 className="mt-1 font-display text-base font-semibold text-white">{p.title}</h3>
                      <p className="mt-1 text-xs text-zinc-400">{p.description}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleProjectDecision(p.id, 'approved')}
                        className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleProjectDecision(p.id, 'rejected')}
                        className="rounded-lg border border-red-500/40 px-3 py-2 text-xs font-semibold text-red-300 cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: STORE PRODUCTS & HOSTELS */}
        {tab === 'store' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <form onSubmit={handleAddProduct} className="rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-white">Add Gadget ({products.length})</h2>
              <input type="text" required value={prodName} onChange={(e) => setProdName(e.target.value)} placeholder="Laptop or Phone Name" className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white" />
              <div className="grid grid-cols-2 gap-3">
                <select value={prodCat} onChange={(e) => setProdCat(e.target.value)} className="rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-xs text-white">
                  <option value="Laptops">Laptops</option>
                  <option value="Smartphones">Smartphones</option>
                  <option value="Accessories">Accessories</option>
                </select>
                <input type="number" required value={prodPrice} onChange={(e) => setProdPrice(e.target.value)} placeholder="Price (₦)" className="rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 font-mono-tabular text-xs text-white" />
              </div>
              <input type="text" required value={prodSpecs} onChange={(e) => setProdSpecs(e.target.value)} placeholder="Specifications (RAM, Storage, Condition)" className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2 text-xs text-white" />
              <button type="submit" className="rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#0E0F13] cursor-pointer">
                Add Product
              </button>
            </form>

            <form onSubmit={handleAddHostel} className="rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-white">Add Hostel Listing ({hostels.length})</h2>
              <input type="text" required value={hosName} onChange={(e) => setHosName(e.target.value)} placeholder="Hostel Name & Street" className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required value={hosCampus} onChange={(e) => setHosCampus(e.target.value)} placeholder="Campus (UNILAG / LASU)" className="rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-xs text-white" />
                <input type="number" required value={hosPrice} onChange={(e) => setHosPrice(e.target.value)} placeholder="Annual Rent (₦)" className="rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 font-mono-tabular text-xs text-white" />
              </div>
              <input type="text" required value={hosRoom} onChange={(e) => setHosRoom(e.target.value)} placeholder="Room Type" className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2 text-xs text-white" />
              <button type="submit" className="rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#0E0F13] cursor-pointer">
                Publish Hostel
              </button>
            </form>
          </div>
        )}

        {/* TAB: PRIMARY ADMIN CMS */}
        {tab === 'cms' && (
          <form onSubmit={handleSaveCms} className="rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-4 max-w-3xl">
            <div className="flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-[#F59E0B]" />
              <h2 className="font-display text-lg font-semibold text-white">
                Primary Admin Live Homepage CMS
              </h2>
            </div>
            <p className="text-xs text-zinc-400">
              Only {PRIMARY_ADMIN_EMAIL} can modify homepage announcements, headlines, and about copy without code changes.
            </p>
            <div>
              <label className="block text-xs font-medium text-zinc-300">Top Announcement Banner</label>
              <input type="text" value={cmsAnnouncement} onChange={(e) => setCmsAnnouncement(e.target.value)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300">Hero Headline</label>
              <input type="text" value={cmsHeadline} onChange={(e) => setCmsHeadline(e.target.value)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300">Hero Subheadline</label>
              <textarea rows={2} value={cmsSubheadline} onChange={(e) => setCmsSubheadline(e.target.value)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white" />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300">About SIFL Write-Up</label>
              <textarea rows={3} value={cmsAbout} onChange={(e) => setCmsAbout(e.target.value)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white" />
            </div>
            <button
              type="submit"
              disabled={!isPrimaryAdmin}
              className="rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0E0F13] disabled:opacity-50 cursor-pointer"
            >
              {isPrimaryAdmin ? 'Publish CMS Changes Live' : 'Restricted to Primary Admin'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
