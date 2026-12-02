import React, { useEffect, useMemo, useState } from 'react';
import { addDoc, collection, getDocs, onSnapshot, serverTimestamp } from 'firebase/firestore';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  LogOut,
  Newspaper,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Unlock,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react';
import { NotificationBell } from '../components/NotificationBell';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS_CONFIG, SEED_NEWS_BRIEFINGS, SIFL_ASSETS } from '../data/seedData';
import {
  db,
  handleFirestoreError,
  isTransientFirestoreOfflineError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from '../lib/firebase';
import { useRouter } from '../lib/router';
import {
  adminRemoveExtraDepartments,
  adminResetStudentJambCombo,
  approveOrPromoteTutor,
  approveStudentAccessCode,
  auditParticipantIntegrity,
  cleanupIntegrityIssue,
  deleteNewsBriefing,
  enforceAndCreateStaffMember,
  extractPrimaryDepartments,
  fetchOrCreatePrimaryAdminMockCode,
  generateDepartmentAccessCodes,
  markStudentStanding,
  normalizePhoneDigits,
  PRIMARY_DEPARTMENTS,
  rejectTutorApplication,
  removeStaffRole,
  removeStudentPermanently,
  resendStudentAccessCode,
  rotatePrimaryAdminMockCode,
  saveNewsBriefing,
  syncAllMembersGeneralDepartment,
  toggleMockLock,
  updateCmsConfig,
  updateStudentAdminLocks,
  type IntegrityIssue,
} from '../lib/siflService';
import type {
  AccessCodeRecord,
  DepartmentName,
  HostelItem,
  NewsBriefingItem,
  NewsCategory,
  PrimaryDepartmentName,
  ProductItem,
  StaffInviteItem,
  UserProfile,
} from '../types/sifl';

const ALL_DEPTS: DepartmentName[] = ['Science', 'Art', 'Commercial', 'General'];

type StudentSortOption =
  | 'newest'
  | 'oldest'
  | 'with_code'
  | 'best'
  | 'disqualified'
  | 'up_to_date'
  | 'az'
  | 'za';

function getCreatedTimestampMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  if (typeof val === 'object') {
    const obj = val as { toMillis?: () => number; seconds?: number };
    if (typeof obj.toMillis === 'function') return obj.toMillis();
    if (typeof obj.seconds === 'number') return obj.seconds * 1000;
  }
  return 0;
}

const NEWS_CATEGORIES: Array<{ id: NewsCategory; label: string }> = [
  { id: 'jamb_meeting', label: 'Upcoming JAMB Meetings' },
  { id: 'institution_news', label: 'News from Institutions' },
  { id: 'waec_syllabus', label: 'WAEC Syllabus Updates' },
  { id: 'fg_education_news', label: 'Federal Govt Education News' },
];

type AdminTab =
  | 'overview'
  | 'add-student'
  | 'search'
  | 'staff'
  | 'news'
  | 'store'
  | 'cms';

export const AdminDashboard: React.FC<{ initialTab?: AdminTab }> = ({ initialTab = 'overview' }) => {
  const { profile, firebaseUser, globalConfig, notifications, markNotificationRead, logout } = useAuth();
  const { navigate } = useRouter();
  const [tab, setTab] = useState<AdminTab>(initialTab);

  // Analytics & Lists (live-synced with Firestore)
  const [rawUsers, setRawUsers] = useState<UserProfile[]>([]);
  const [rawAccessCodes, setRawAccessCodes] = useState<AccessCodeRecord[]>([]);
  const [staffInvites, setStaffInvites] = useState<StaffInviteItem[]>([]);
  const [confirmRemoveKey, setConfirmRemoveKey] = useState<string | null>(null);
  const [newsItems, setNewsItems] = useState<NewsBriefingItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [hostels, setHostels] = useState<HostelItem[]>([]);

  // Core Feature 1: Add Student -> Single Primary Dept + automatic General
  const [stuName, setStuName] = useState('');
  const [stuEmail, setStuEmail] = useState('');
  const [stuPhone, setStuPhone] = useState('');
  const [stuPrimaryDept, setStuPrimaryDept] = useState<PrimaryDepartmentName>('Science');
  const [generatedCodes, setGeneratedCodes] = useState<Array<{ department: DepartmentName; code: string }>>([]);

  // Core Feature 2: Smart Filter Search, Dept Filter, Sort Controls & Selected Dept Chip
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState<'all' | PrimaryDepartmentName>('all');
  const [sortBy, setSortBy] = useState<StudentSortOption>('newest');
  const [activeDeptRemoveTarget, setActiveDeptRemoveTarget] = useState<string | null>(null);

  // Integrity Audit & Real-Time New Member Popup State
  const [auditReport, setAuditReport] = useState<{
    realStudentsCount: number;
    realStaffCount: number;
    issues: IntegrityIssue[];
    missingGeneralUids: string[];
  } | null>(null);
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [auditing, setAuditing] = useState(false);

  // Staff / Tutor Approvals & Creation
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffRole, setStaffRole] = useState<'partner_admin' | 'tutor' | 'partner_admin_tutor'>('tutor');
  const [staffDepts, setStaffDepts] = useState<DepartmentName[]>(['Science']);

  // News & Briefings Hub CMS
  const [newsCategory, setNewsCategory] = useState<NewsCategory>('jamb_meeting');
  const [newsTitle, setNewsTitle] = useState('');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsInstitution, setNewsInstitution] = useState('');
  const [newsDate, setNewsDate] = useState('');

  // Store Manager
  const [prodName, setProdName] = useState('');
  const [prodCat, setProdCat] = useState('Laptops');
  const [prodPrice, setProdPrice] = useState('350000');
  const [prodSpecs, setProdSpecs] = useState('');
  const [hosName, setHosName] = useState('');
  const [hosCampus, setHosCampus] = useState('UNILAG / YABATECH');
  const [hosPrice, setHosPrice] = useState('350000');
  const [hosRoom, setHosRoom] = useState('Self-Contain Studio');

  // Homepage Write-ups CMS (All Admins)
  const [cmsHeadline, setCmsHeadline] = useState(globalConfig.heroHeadline);
  const [cmsSubheadline, setCmsSubheadline] = useState(globalConfig.heroSubheadline);
  const [cmsAbout, setCmsAbout] = useState(globalConfig.aboutSummary);
  const [cmsAnnouncement, setCmsAnnouncement] = useState(globalConfig.announcement);

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [primaryAdminCode, setPrimaryAdminCode] = useState('');
  const [rotatingAdminCode, setRotatingAdminCode] = useState(false);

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

  const cleanRealUsers = useMemo(
    () => rawUsers.filter((u) => !u.uid.startsWith('stu_') && !u.uid.startsWith('staff_')),
    [rawUsers]
  );

  const allUsers = useMemo(() => {
    const codesByEmail = new Map<string, AccessCodeRecord[]>();
    rawAccessCodes.forEach((rec) => {
      const key = (rec.studentEmail || '').toLowerCase();
      const arr = codesByEmail.get(key) || [];
      arr.push(rec);
      codesByEmail.set(key, arr);
    });
    return cleanRealUsers.map((u) => ({
      ...u,
      accessCodes: codesByEmail.get((u.email || '').toLowerCase()) || [],
    }));
  }, [cleanRealUsers, rawAccessCodes]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = allUsers.filter((u) => {
      if (deptFilter !== 'all') {
        const hasDept = Array.isArray(u.departments) && u.departments.includes(deptFilter);
        if (!hasDept) return false;
      }
      if (!q) return true;
      const hay = `${u.memberId || ''} ${u.name || ''} ${u.email || ''} ${u.phone || ''} ${u.profileCode || ''} ${u.regNumber || ''} ${(u.departments || []).join(' ')} ${(u.jambSubjects || []).join(' ')} ${u.accessCodes.map((c) => c.code).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return getCreatedTimestampMs(b.createdAt) - getCreatedTimestampMs(a.createdAt);
        case 'oldest':
          return getCreatedTimestampMs(a.createdAt) - getCreatedTimestampMs(b.createdAt);
        case 'with_code': {
          const codeDiff = (b.accessCodes.length > 0 ? 1 : 0) - (a.accessCodes.length > 0 ? 1 : 0);
          if (codeDiff !== 0) return codeDiff;
          return (a.name || '').localeCompare(b.name || '');
        }
        case 'best': {
          const bestDiff = (b.isBestStudent ? 1 : 0) - (a.isBestStudent ? 1 : 0);
          if (bestDiff !== 0) return bestDiff;
          return (a.name || '').localeCompare(b.name || '');
        }
        case 'disqualified': {
          const disqDiff = (b.disqualified ? 1 : 0) - (a.disqualified ? 1 : 0);
          if (disqDiff !== 0) return disqDiff;
          return (a.name || '').localeCompare(b.name || '');
        }
        case 'up_to_date': {
          const bCount = Array.isArray(b.completedMocks) ? b.completedMocks.length : 0;
          const aCount = Array.isArray(a.completedMocks) ? a.completedMocks.length : 0;
          if (bCount !== aCount) return bCount - aCount;
          return (a.name || '').localeCompare(b.name || '');
        }
        case 'az':
          return (a.name || '').localeCompare(b.name || '');
        case 'za':
          return (b.name || '').localeCompare(a.name || '');
        default:
          return 0;
      }
    });
    return sorted;
  }, [allUsers, searchQuery, deptFilter, sortBy]);

  const reloadAdminData = async () => {
    if (!isAdmin) return;
    try {
      const [newsSnap, prodSnap, hosSnap] = await Promise.all([
        getDocs(collection(db, 'sifl_news')),
        getDocs(collection(db, 'products')),
        getDocs(collection(db, 'hostels')),
      ]);
      setNewsItems(
        newsSnap.empty
          ? SEED_NEWS_BRIEFINGS
          : (newsSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as NewsBriefingItem[])
      );
      setProducts(prodSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as ProductItem[]);
      setHostels(hosSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as HostelItem[]);
    } catch {
      // handled cleanly
    }
  };

  const runIntegrityCheck = async (autoOpenIfIssues = false) => {
    if (!isAdmin) return;
    setAuditing(true);
    try {
      const report = await auditParticipantIntegrity();
      setAuditReport(report);
      if (autoOpenIfIssues && report.issues.length > 0) {
        setAuditModalOpen(true);
      }
    } catch {
      // handled gracefully
    } finally {
      setAuditing(false);
    }
  };

  useEffect(() => {
    reloadAdminData();
    if (!isAdmin) return;

    runIntegrityCheck(true);

    if (isPrimaryAdmin && profile?.email) {
      fetchOrCreatePrimaryAdminMockCode(profile.email)
        .then(setPrimaryAdminCode)
        .catch(() => {});
    }

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        setRawUsers(snap.docs.map((d) => ({ ...(d.data() as UserProfile), uid: d.id })));
      },
      (err) => {
        if (!isTransientFirestoreOfflineError(err)) {
          handleFirestoreError(err, OperationType.LIST, 'users');
        }
      }
    );

    const unsubCodes = onSnapshot(
      collection(db, 'accessCodes'),
      (snap) => {
        setRawAccessCodes(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as AccessCodeRecord[]);
      },
      (err) => {
        if (!isTransientFirestoreOfflineError(err)) {
          handleFirestoreError(err, OperationType.LIST, 'accessCodes');
        }
      }
    );

    const unsubInvites = onSnapshot(
      collection(db, 'staffInvites'),
      (snap) => {
        setStaffInvites(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as StaffInviteItem[]);
      },
      (err) => {
        if (!isTransientFirestoreOfflineError(err)) {
          handleFirestoreError(err, OperationType.LIST, 'staffInvites');
        }
      }
    );

    return () => {
      unsubUsers();
      unsubCodes();
      unsubInvites();
    };
  }, [isAdmin, isPrimaryAdmin, profile?.email]);

  if (!profile || !isAdmin) {
    return (
      <div className="sifl-hero-glow min-h-screen flex items-center justify-center p-6 text-white">
        <div className="max-w-md rounded-2xl border border-white/10 bg-[#16181F] p-8 text-center">
          <h1 className="font-display text-xl font-bold">Admin Console Access Restricted</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Sign in with an authorized SIFL Administrator account to continue.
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
      const cleanPhone = normalizePhoneDigits(stuPhone);
      const res = await generateDepartmentAccessCodes({
        name: stuName,
        email: stuEmail,
        phone: cleanPhone,
        departments: [stuPrimaryDept],
        createdByUid: firebaseUser.uid,
      });
      setGeneratedCodes(res.codes);
      setFeedback(
        `Student ${stuName} (${res.memberId}) enrolled in ${stuPrimaryDept} + General and notified in Realtime.`
      );
      setStuName('');
      setStuEmail('');
      setStuPhone('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate access codes.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveStudent = async (student: UserProfile) => {
    const key = `stu_del:${student.uid}`;
    if (confirmRemoveKey !== key) {
      setConfirmRemoveKey(key);
      return;
    }
    setConfirmRemoveKey(null);
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      await removeStudentPermanently(student);
      await runIntegrityCheck(false);
      setFeedback(
        `Permanently deleted ${student.name} (${student.email}) from SIFL and Firestore. They must log in or create an account again to rejoin.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to permanently remove student.');
    } finally {
      setBusy(false);
    }
  };

  const handleApproveCode = async (codeRecord: AccessCodeRecord) => {
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      await approveStudentAccessCode(codeRecord);
      setFeedback(`Approved Access Code ${codeRecord.code} for ${codeRecord.studentName}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to approve access code.');
    } finally {
      setBusy(false);
    }
  };

  const handleResendCode = async (student: UserProfile, previousCode?: AccessCodeRecord) => {
    if (!firebaseUser) return;
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      const fresh = await resendStudentAccessCode({
        student,
        previousCode,
        adminUid: firebaseUser.uid,
      });
      setFeedback(`Re-sent fresh Access Code ${fresh} to ${student.name}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to re-send access code.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveExtraDept = async (
    student: UserProfile,
    deptToRemove: PrimaryDepartmentName
  ) => {
    const primaries = extractPrimaryDepartments(student.departments);
    const keepPrimary = primaries.find((d) => d !== deptToRemove);
    if (!keepPrimary) return;
    setActiveDeptRemoveTarget(null);
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      await adminRemoveExtraDepartments({ student, keepPrimary });
      await runIntegrityCheck(false);
      setFeedback(
        `Removed ${deptToRemove} from ${student.name}. Standardized strictly to ${keepPrimary} + General.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove department.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetCombo = async (student: UserProfile) => {
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      await adminResetStudentJambCombo(student);
      setFeedback(`Reset JAMB Subject Combination for ${student.name}. Student can now re-select subjects.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset subject combination.');
    } finally {
      setBusy(false);
    }
  };

  const handleCleanupIssue = async (issue: IntegrityIssue) => {
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      await cleanupIntegrityIssue(issue);
      await runIntegrityCheck(false);
      setFeedback(`Cleaned broken/orphaned record: ${issue.label}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove orphaned record.');
    } finally {
      setBusy(false);
    }
  };

  const handleSyncGeneralAll = async () => {
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      const updatedCount = await syncAllMembersGeneralDepartment();
      await runIntegrityCheck(false);
      setFeedback(`Synced universal General Class to ${updatedCount} existing member(s).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sync General department.');
    } finally {
      setBusy(false);
    }
  };

  const handleSearch = (val: string) => {
    setSearchQuery(val);
  };

  const handleToggleMock = async () => {
    setError('');
    setFeedback('');
    await toggleMockLock(!globalConfig.isMockEnabled, profile.email);
    setFeedback(`Mock CBT Portal is now ${!globalConfig.isMockEnabled ? 'UNLOCKED' : 'LOCKED'}.`);
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');

    const resolvedRole = staffRole === 'tutor' ? 'tutor' : 'partner_admin';
    if (resolvedRole === 'partner_admin' && !isPrimaryAdmin) {
      setError('Only the account creator can add Partner Admins.');
      return;
    }

    setBusy(true);
    const isAlsoTutor = staffRole === 'tutor' || staffRole === 'partner_admin_tutor';
    try {
      const res = await enforceAndCreateStaffMember({
        name: staffName,
        email: staffEmail,
        phone: staffPhone,
        role: resolvedRole,
        isTutor: isAlsoTutor,
        departments: staffDepts,
        createdByUid: firebaseUser?.uid,
      });
      const loginHint = res.awaitingFirstLogin
        ? ` Ask them to click "Continue with Google" using ${staffEmail.trim().toLowerCase()} — it will activate automatically on first login.`
        : ' Activated live on their existing profile.';
      setFeedback(
        res.bankFullFallback
          ? `${staffName} assigned as Partial Tutor (${res.tutorCode}) because the 3-tutor full department bank is full.${loginHint}`
          : `Assigned ${staffName} (${res.tutorCode || resolvedRole}).${loginHint}`
      );
      setStaffName('');
      setStaffEmail('');
      setStaffPhone('');
      await reloadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to assign role.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveStaff = async (params: {
    targetUser?: UserProfile;
    invite?: StaffInviteItem;
    removeMode: 'tutor' | 'admin' | 'all';
  }) => {
    const key = `${params.targetUser?.uid || params.invite?.id}:${params.removeMode}`;
    if (confirmRemoveKey !== key) {
      setConfirmRemoveKey(key);
      return;
    }
    setConfirmRemoveKey(null);
    setError('');
    setFeedback('');
    try {
      await removeStaffRole(params);
      const targetName = params.targetUser?.name || params.invite?.name || 'Staff member';
      setFeedback(
        params.removeMode === 'admin'
          ? `Removed Partner Admin access for ${targetName}.`
          : params.removeMode === 'tutor'
            ? `Removed Tutor access for ${targetName}.`
            : `Removed all staff roles for ${targetName}.`
      );
      await reloadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove staff role.');
    }
  };

  const handleApproveTutor = async (applicant: UserProfile) => {
    setError('');
    setFeedback('');
    try {
      const res = await approveOrPromoteTutor({ targetUser: applicant });
      setFeedback(
        res.bankFullFallback
          ? `Full tutor bank reached — ${applicant.name} approved as Partial Tutor (${res.tutorCode}) & notified.`
          : `${applicant.name} approved as Full Tutor! Tutor Code (${res.tutorCode}) sent to their Notifications.`
      );
      await reloadAdminData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to approve tutor.');
    }
  };

  const handleRejectTutor = async (applicant: UserProfile) => {
    setError('');
    setFeedback('');
    await rejectTutorApplication(applicant);
    setFeedback(`${applicant.name}'s tutor application was declined.`);
    await reloadAdminData();
  };

  const handleToggleStudentLock = async (
    student: UserProfile,
    field: 'profileCodeLocked' | 'regNumberLocked' | 'realJambScoreUnlocked'
  ) => {
    setError('');
    const nextVal = !Boolean(student[field]);
    await updateStudentAdminLocks({
      studentUid: student.uid,
      [field]: nextVal,
    });
    setFeedback(`Updated lock state for ${student.name}.`);
    await reloadAdminData();
  };

  const handleToggleStanding = async (
    student: UserProfile,
    field: 'disqualified' | 'isBestStudent'
  ) => {
    setError('');
    const nextVal = !Boolean(student[field]);
    await markStudentStanding({
      studentUid: student.uid,
      [field]: nextVal,
    });
    setFeedback(
      field === 'isBestStudent'
        ? `${student.name} ${nextVal ? 'marked as BEST Student' : 'removed from BEST Student list'}.`
        : `${student.name} ${nextVal ? 'disqualified from Mock CBT' : 'reinstated for Mock CBT'}.`
    );
    await reloadAdminData();
  };

  const handlePublishNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    await saveNewsBriefing({
      category: newsCategory,
      title: newsTitle,
      summary: newsSummary,
      institution: newsInstitution,
      eventDate: newsDate,
      publishedBy: profile.name,
    });
    setNewsTitle('');
    setNewsSummary('');
    setNewsInstitution('');
    setNewsDate('');
    setFeedback('Education Briefing published live to News & Briefings Hub.');
    await reloadAdminData();
  };

  const handleDeleteNews = async (id: string) => {
    await deleteNewsBriefing(id);
    setFeedback('Briefing removed.');
    await reloadAdminData();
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
    await updateCmsConfig(
      {
        heroHeadline: cmsHeadline,
        heroSubheadline: cmsSubheadline,
        aboutSummary: cmsAbout,
        announcement: cmsAnnouncement,
      },
      profile.email
    );
    setFeedback('Homepage write-ups and announcement published live.');
  };

  const studentUsers = allUsers.filter((u) => u.role === 'student');
  const pendingTutors = allUsers.filter((u) => u.tutorStatus === 'pending');
  const partnerAdmins = allUsers.filter((u) => u.role === 'partner_admin');
  const tutors = allUsers.filter((u) => u.role === 'tutor' || u.isTutor === true);
  const unreadNewMemberNotif = notifications.find((n) => !n.read && n.type === 'new_member');

  return (
    <div className="sifl-hero-glow min-h-screen py-8 text-white">
      {/* Real-Time New Member Popup Notification */}
      {unreadNewMemberNotif && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border-2 border-[#F59E0B] bg-[#16181F] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-[#F59E0B]">
                <Sparkles className="h-5 w-5" />
                <h2 className="font-display text-lg font-bold text-white">
                  New Member Registered Live
                </h2>
              </div>
              <button
                type="button"
                onClick={() => markNotificationRead(unreadNewMemberNotif.id)}
                className="rounded-lg p-1 text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Dismiss"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm font-semibold text-white">{unreadNewMemberNotif.title}</p>
            <p className="text-xs leading-relaxed text-zinc-300">{unreadNewMemberNotif.message}</p>
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  markNotificationRead(unreadNewMemberNotif.id);
                  setTab('search');
                }}
                className="flex-1 rounded-lg bg-[#F59E0B] py-2.5 text-xs font-bold text-[#0E0F13] hover:bg-[#FFB020] cursor-pointer"
              >
                Review in Students Console
              </button>
              <button
                type="button"
                onClick={() => markNotificationRead(unreadNewMemberNotif.id)}
                className="rounded-lg border border-white/15 px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Firestore Participant & Log Integrity Audit Popup Modal */}
      {auditModalOpen && auditReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-amber-500/50 bg-[#16181F] p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-[#F59E0B]" />
                  Participant &amp; Firestore Log Integrity Audit
                </h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Real Firestore Users: <strong className="text-white">{auditReport.realStudentsCount}</strong> students · <strong className="text-white">{auditReport.realStaffCount}</strong> staff · Flagged anomalies: <strong className="text-[#F59E0B]">{auditReport.issues.length}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAuditModalOpen(false)}
                className="rounded-lg p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {auditReport.issues.length === 0 ? (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-xs text-emerald-200">
                  All Firestore participant records, access codes, phone locks, and mock logs are clean and synchronized.
                </div>
              ) : (
                auditReport.issues.map((issue) => (
                  <div
                    key={issue.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-[#0E0F13] p-3.5 text-xs sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold text-white">{issue.label}</p>
                      <p className="mt-0.5 text-zinc-400">{issue.detail}</p>
                    </div>
                    {issue.kind === 'multi_department_student' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAuditModalOpen(false);
                          setTab('search');
                        }}
                        className="rounded-lg bg-[#F59E0B] px-3 py-1.5 text-[11px] font-bold text-[#0E0F13] shrink-0 cursor-pointer"
                      >
                        Resolve in Console
                      </button>
                    ) : issue.kind !== 'missing_phone_student' ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleCleanupIssue(issue)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 px-3 py-1.5 text-[11px] font-semibold text-red-300 hover:bg-red-950/40 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete Record
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setAuditModalOpen(false);
                          setTab('search');
                        }}
                        className="rounded-lg border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-zinc-200 shrink-0 cursor-pointer"
                      >
                        Inspect Student
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
              {auditReport.missingGeneralUids.length > 0 ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSyncGeneralAll}
                  className="rounded-lg border border-[#F59E0B]/50 bg-[#1B170D] px-3.5 py-2 text-xs font-semibold text-[#F59E0B] cursor-pointer"
                >
                  Sync General Class to {auditReport.missingGeneralUids.length} Member(s)
                </button>
              ) : (
                <span className="text-[11px] text-emerald-400">All users belong to General Class</span>
              )}
              <button
                type="button"
                onClick={() => setAuditModalOpen(false)}
                className="rounded-lg bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Neutral Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-medium text-[#F59E0B]">
              SIFL Administration · {profile.name}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              SIFL Command &amp; Management Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <NotificationBell />
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#16181F] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:text-white cursor-pointer"
            >
              Student Console
            </button>
            <button
              type="button"
              onClick={() => navigate('/tutor')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#16181F] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:text-white cursor-pointer"
            >
              Tutor Console
            </button>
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
            { id: 'search', label: 'Students & Lock Controls' },
            {
              id: 'staff',
              label: pendingTutors.length > 0 ? `Tutors & Approvals (${pendingTutors.length})` : 'Tutors & Staff',
            },
            { id: 'news', label: 'JAMB & Education News' },
            { id: 'store', label: 'Gadgets & Hostels' },
            { id: 'cms', label: 'Homepage Write-Ups CMS' },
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
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#16181F] px-5 py-3.5">
              <div className="text-xs text-zinc-300">
                <strong className="text-white">Firestore Sync Monitor:</strong>{' '}
                {auditReport
                  ? `${auditReport.realStudentsCount} active student(s) · ${auditReport.issues.length} integrity flag(s)`
                  : 'Scanning Firestore participants & logs...'}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={auditing}
                  onClick={() => {
                    runIntegrityCheck(false).then(() => setAuditModalOpen(true));
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                    auditReport && auditReport.issues.length > 0
                      ? 'bg-[#F59E0B] text-[#0E0F13]'
                      : 'border border-white/15 bg-[#0E0F13] text-white'
                  }`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {auditing
                    ? 'Auditing...'
                    : `Inspect Audit (${auditReport?.issues.length || 0})`}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                <p className="text-xs text-zinc-400">Real Firestore Students</p>
                <p className="mt-2 font-mono-tabular text-2xl font-bold text-white">{studentUsers.length}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                <p className="text-xs text-zinc-400">Pending Tutor Applications</p>
                <p className="mt-2 font-mono-tabular text-2xl font-bold text-[#F59E0B]">
                  {pendingTutors.length}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                <p className="text-xs text-zinc-400">Approved Tutors</p>
                <p className="mt-2 font-mono-tabular text-2xl font-bold text-white">{tutors.length}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                <p className="text-xs text-zinc-400">Briefings &amp; News Items</p>
                <p className="mt-2 font-mono-tabular text-2xl font-bold text-white">{newsItems.length}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {DEPARTMENTS_CONFIG.map((dept) => {
                const deptStu = studentUsers.filter((s) => s.departments?.includes(dept.id)).length;
                const deptFullTut = tutors.filter(
                  (t) => t.departments?.includes(dept.id) && t.tutorTier !== 'partial'
                ).length;
                const deptPartialTut = tutors.filter(
                  (t) => t.departments?.includes(dept.id) && t.tutorTier === 'partial'
                ).length;
                return (
                  <div key={dept.id} className="rounded-xl border border-white/10 bg-[#16181F] p-5">
                    <p className="font-mono-tabular text-xs text-[#F59E0B]">SIFL-{dept.code}</p>
                    <h3 className="mt-1 font-display text-base font-semibold text-white">{dept.id}</h3>
                    <p className="mt-3 text-xs text-zinc-300">
                      Students: <span className="font-mono-tabular font-bold">{deptStu}</span>
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">
                      Full Tutors: <span className="font-mono-tabular font-bold">{deptFullTut} / 3</span>
                      {deptPartialTut > 0 ? ` (+${deptPartialTut} partial)` : ''}
                    </p>
                  </div>
                );
              })}
            </div>

            {isPrimaryAdmin && (
              <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#1B170D] p-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#F59E0B]">
                    Primary Admin Master Mock Access Code
                  </p>
                  <p className="mt-1 font-mono-tabular text-2xl font-bold text-white">
                    {primaryAdminCode || 'Generating...'}
                  </p>
                  <p className="mt-1 text-xs text-zinc-300">
                    Exclusive to Primary Admin: enter this code in JAMB CBT to open any department mock (Science, Art, Commercial, or General). Student access codes stay strictly locked to their own department.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={!primaryAdminCode}
                    onClick={() => {
                      navigator.clipboard?.writeText(primaryAdminCode).catch(() => {});
                      setFeedback(`Copied Primary Admin Access Code: ${primaryAdminCode}`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0E0F13] px-3.5 py-2 text-xs font-semibold text-white hover:border-white/30 cursor-pointer whitespace-nowrap"
                  >
                    <Copy className="h-3.5 w-3.5 text-[#F59E0B]" />
                    Copy Code
                  </button>
                  <button
                    type="button"
                    disabled={rotatingAdminCode}
                    onClick={async () => {
                      if (!profile?.email) return;
                      setRotatingAdminCode(true);
                      setError('');
                      try {
                        const fresh = await rotatePrimaryAdminMockCode(profile.email);
                        setPrimaryAdminCode(fresh);
                        setFeedback(`Primary Admin Master Access Code rotated to ${fresh}.`);
                      } catch (err) {
                        setError(err instanceof Error ? err.message : 'Unable to rotate code.');
                      } finally {
                        setRotatingAdminCode(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#F59E0B] px-3.5 py-2 text-xs font-bold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {rotatingAdminCode ? 'Rotating...' : 'New Code'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: ADD STUDENT & GENERATE DEPT ACCESS CODE */}
        {tab === 'add-student' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleAddStudentAndCode}
              className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <UserPlus className="h-5 w-5 text-[#F59E0B]" />
                <h2 className="font-display text-lg font-semibold text-white">
                  Enroll Student &amp; Generate Dept Access Code
                </h2>
              </div>
              <p className="text-xs text-zinc-400">
                Generates a unique SIFL-DEPT-XXXX access code per selected department and triggers a Realtime notification to the student.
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
                <label className="block text-xs font-medium text-zinc-300">
                  Primary Department (Strictly 1 + Universal General Class)
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {PRIMARY_DEPARTMENTS.map((dept) => {
                    const active = stuPrimaryDept === dept;
                    return (
                      <button
                        key={dept}
                        type="button"
                        onClick={() => setStuPrimaryDept(dept)}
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
                <p className="mt-1 text-[11px] text-zinc-400">
                  General Class is automatically added alongside {stuPrimaryDept}.
                </p>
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

        {/* TAB: SMART FILTER SEARCH, ACCESS CODE APPROVALS & STUDENT LOCKS */}
        {tab === 'search' && (
          <div className="rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Student Search, Department Cleanup, Access Codes &amp; JAMB Locks
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Filter by department, sort records, approve or re-send Access Codes, remove duplicate primary departments, reset locked JAMB Subject Combinations, and control Profile Code / Reg No / Score (2).
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1 max-w-lg">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Type phone, email, name, profile code, or SIFL-SCI..."
                  className="w-full rounded-lg border border-white/10 bg-[#0E0F13] py-2.5 pl-10 pr-4 text-sm text-white focus:border-[#F59E0B] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'Art', 'Science', 'Commercial'] as const).map((df) => (
                  <button
                    key={df}
                    type="button"
                    onClick={() => setDeptFilter(df)}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold cursor-pointer ${
                      deptFilter === df
                        ? 'bg-[#F59E0B] text-[#0E0F13]'
                        : 'border border-white/10 bg-[#0E0F13] text-zinc-300 hover:text-white'
                    }`}
                  >
                    {df === 'all' ? 'All Depts' : df}
                  </button>
                ))}

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as StudentSortOption)}
                  aria-label="Sort students"
                  className="rounded-lg border border-white/15 bg-[#0E0F13] px-3 py-2 text-xs font-semibold text-white focus:border-[#F59E0B] focus:outline-none"
                >
                  <option value="newest">Sort: Newest</option>
                  <option value="oldest">Sort: Oldest</option>
                  <option value="with_code">Sort: With Access Code</option>
                  <option value="best">Sort: Best Student</option>
                  <option value="disqualified">Sort: Disqualified</option>
                  <option value="up_to_date">Sort: Up to Date with Mocks</option>
                  <option value="az">Sort: A – Z</option>
                  <option value="za">Sort: Z – A</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-zinc-400">
                  <tr>
                    <th className="py-3 pr-4">Scholar / Contact</th>
                    <th className="py-3 pr-4">Role / Depts &amp; Access Codes</th>
                    <th className="py-3 pr-4">Profile / Reg / Subjects / Scores</th>
                    <th className="py-3 pr-4">Field Locks (Admin)</th>
                    <th className="py-3">Standing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {searchResults.map((u) => {
                    const userPrimaries = extractPrimaryDepartments(u.departments);
                    const hasDuplicateDepts = u.role === 'student' && userPrimaries.length > 1;
                    return (
                      <tr key={u.uid} className="hover:bg-white/[0.02] align-top">
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-white">{u.name}</p>
                          <p className="font-mono-tabular text-[#F59E0B]">{u.memberId || u.uid.slice(0, 8)}</p>
                          <p className="text-zinc-400">{u.phone || '—'} · {u.email}</p>
                          <p className="text-[11px] text-zinc-500 mt-0.5">
                            Mocks: {Array.isArray(u.completedMocks) ? u.completedMocks.length : 0}/25
                          </p>
                        </td>
                        <td className="py-3 pr-4 text-zinc-300 space-y-2">
                          <p className="font-semibold">
                            {u.role === 'partner_admin' && u.isTutor ? 'partner_admin + tutor' : u.role}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {userPrimaries.map((pd) => {
                              const chipKey = `${u.uid}:${pd}`;
                              const expanded = activeDeptRemoveTarget === chipKey;
                              return (
                                <div key={pd} className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={!hasDuplicateDepts}
                                    onClick={() =>
                                      hasDuplicateDepts &&
                                      setActiveDeptRemoveTarget(expanded ? null : chipKey)
                                    }
                                    className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                                      hasDuplicateDepts
                                        ? 'border border-amber-500/60 bg-amber-950/40 text-amber-200 cursor-pointer'
                                        : 'border border-white/10 bg-[#0E0F13] text-zinc-300 cursor-default'
                                    }`}
                                    title={hasDuplicateDepts ? 'Click to show REMOVE option' : undefined}
                                  >
                                    {pd}
                                  </button>
                                  {hasDuplicateDepts && expanded && (
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => handleRemoveExtraDept(u, pd)}
                                      className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-red-500 cursor-pointer"
                                    >
                                      REMOVE
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                            {u.departments?.includes('General') && (
                              <span className="rounded border border-white/10 bg-[#0E0F13] px-2 py-0.5 text-[11px] text-zinc-400">
                                General
                              </span>
                            )}
                          </div>
                          {hasDuplicateDepts && (
                            <p className="text-[10px] text-amber-400">
                              Duplicate depts detected — click a badge to REMOVE extra.
                            </p>
                          )}

                          {/* Access Code Badges + Approve / Resend */}
                          <div className="space-y-1.5 pt-1">
                            {u.accessCodes.length > 0 ? (
                              u.accessCodes.map((c) => {
                                const isActiveApproved = c.active && c.adminApproved !== false && c.studentStatus !== 'rejected';
                                const statusLabel = isActiveApproved
                                  ? 'Active'
                                  : c.studentStatus === 'rejected'
                                    ? 'Rejected by Student'
                                    : c.studentStatus === 'accepted'
                                      ? 'Accepted · Needs Approval'
                                      : 'Pending Student';
                                return (
                                  <div key={c.code} className="rounded-lg border border-white/10 bg-[#0E0F13] p-2 space-y-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-mono-tabular font-bold text-[#F59E0B]">{c.code}</span>
                                      <span
                                        className={`text-[10px] font-semibold ${
                                          isActiveApproved
                                            ? 'text-emerald-400'
                                            : c.studentStatus === 'rejected'
                                              ? 'text-red-400'
                                              : 'text-amber-300'
                                        }`}
                                      >
                                        {statusLabel}
                                      </span>
                                    </div>
                                    {u.role === 'student' && (
                                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                                        {!isActiveApproved && (
                                          <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() => handleApproveCode(c)}
                                            className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-emerald-500 cursor-pointer"
                                          >
                                            Approve Code
                                          </button>
                                        )}
                                        <button
                                          type="button"
                                          disabled={busy}
                                          onClick={() => handleResendCode(u, c)}
                                          className="rounded border border-amber-500/40 px-2 py-0.5 text-[10px] font-semibold text-[#F59E0B] hover:bg-amber-950/30 cursor-pointer"
                                        >
                                          Resend New Code
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                );
                              })
                            ) : u.role === 'student' ? (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleResendCode(u)}
                                className="rounded border border-[#F59E0B]/40 px-2.5 py-1 text-[10px] font-semibold text-[#F59E0B] hover:bg-[#F59E0B]/10 cursor-pointer"
                              >
                                Issue / Send Access Code
                              </button>
                            ) : null}
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-zinc-300 space-y-1">
                          <p>Profile: <span className="font-mono-tabular text-white">{u.profileCode || '—'}</span></p>
                          <p>Reg No: <span className="font-mono-tabular text-white">{u.regNumber || '—'}</span></p>
                          <p>
                            Score (1): <strong className="text-[#F59E0B]">{u.expectedJambScore ?? '—'}</strong> ·
                            Score (2): <strong className="text-emerald-400">{u.realJambScore ?? '—'}</strong>
                          </p>
                          <div className="pt-1">
                            <p className="text-[11px] text-zinc-400">
                              Subjects:{' '}
                              <span className="text-zinc-200">
                                {Array.isArray(u.jambSubjects) && u.jambSubjects.length > 0
                                  ? u.jambSubjects.join(', ')
                                  : 'Not locked yet'}
                              </span>
                            </p>
                            {u.role === 'student' && u.subjectComboLocked && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleResetCombo(u)}
                                className="mt-1 inline-flex items-center gap-1 rounded border border-amber-500/40 px-2 py-0.5 text-[10px] font-semibold text-[#F59E0B] hover:bg-amber-950/30 cursor-pointer"
                              >
                                <RotateCcw className="h-2.5 w-2.5" />
                                Remove / Reset Combo
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          {u.role === 'student' ? (
                            <div className="flex flex-col gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleStudentLock(u, 'profileCodeLocked')}
                                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                                  u.profileCodeLocked
                                    ? 'bg-amber-950/50 border border-amber-500/40 text-amber-300'
                                    : 'bg-white/5 border border-white/10 text-zinc-300'
                                }`}
                              >
                                {u.profileCodeLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                                Profile Code: {u.profileCodeLocked ? 'Locked' : 'Open'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleStudentLock(u, 'regNumberLocked')}
                                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                                  u.regNumberLocked
                                    ? 'bg-amber-950/50 border border-amber-500/40 text-amber-300'
                                    : 'bg-white/5 border border-white/10 text-zinc-300'
                                }`}
                              >
                                {u.regNumberLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                                Reg No: {u.regNumberLocked ? 'Locked' : 'Open'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleStudentLock(u, 'realJambScoreUnlocked')}
                                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                                  u.realJambScoreUnlocked
                                    ? 'bg-emerald-950/50 border border-emerald-500/40 text-emerald-300'
                                    : 'bg-white/5 border border-white/10 text-zinc-300'
                                }`}
                              >
                                {u.realJambScoreUnlocked ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                                Score (2): {u.realJambScoreUnlocked ? 'Open' : 'Locked'}
                              </button>
                            </div>
                          ) : (
                            <span className="text-zinc-500">—</span>
                          )}
                        </td>
                        <td className="py-3">
                          {u.role === 'student' ? (
                            <div className="flex flex-col gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleStanding(u, 'isBestStudent')}
                                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                                  u.isBestStudent
                                    ? 'bg-[#F59E0B]/20 border border-[#F59E0B] text-[#F59E0B]'
                                    : 'bg-white/5 border border-white/10 text-zinc-300'
                                }`}
                              >
                                <Star className="h-3 w-3" />
                                {u.isBestStudent ? 'BEST Student' : 'Mark BEST'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleStanding(u, 'disqualified')}
                                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                                  u.disqualified
                                    ? 'bg-red-950/50 border border-red-500/40 text-red-300'
                                    : 'bg-white/5 border border-white/10 text-zinc-300'
                                }`}
                              >
                                <Ban className="h-3 w-3" />
                                {u.disqualified ? 'Disqualified' : 'Disqualify'}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleRemoveStudent(u)}
                                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold cursor-pointer disabled:opacity-50 ${
                                  confirmRemoveKey === `stu_del:${u.uid}`
                                    ? 'bg-red-600 text-white'
                                    : 'border border-red-500/40 text-red-300 hover:bg-red-950/30'
                                }`}
                              >
                                <Trash2 className="h-3 w-3" />
                                {confirmRemoveKey === `stu_del:${u.uid}` ? 'Confirm Delete Permanently?' : 'Remove Permanently'}
                              </button>
                            </div>
                          ) : (
                            <span className="text-zinc-500">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: TUTOR APPROVALS, CREATION & STAFF DIRECTORY */}
        {tab === 'staff' && (
          <div className="space-y-6">
            {/* Pending Tutor Applications Queue (Any Admin can Approve) */}
            <div className="rounded-2xl border border-amber-500/30 bg-[#16181F] p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-white">
                Pending Tutor Applications ({pendingTutors.length})
              </h2>
              {pendingTutors.length === 0 ? (
                <p className="text-xs text-zinc-400">
                  No pending tutor applications. When users choose &ldquo;Apply as Tutor&rdquo; after signing in with Google, they appear here for Admin approval.
                </p>
              ) : (
                <div className="space-y-3">
                  {pendingTutors.map((app) => (
                    <div
                      key={app.uid}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#0E0F13] p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">{app.name}</p>
                        <p className="text-xs text-zinc-400">
                          {app.email} · {app.phone || 'No phone'} · Requested: <span className="text-[#F59E0B]">{(app.departments || []).join(', ')}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleApproveTutor(app)}
                          className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
                        >
                          Approve &amp; Send Tutor Code
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectTutor(app)}
                          className="rounded-lg border border-red-500/40 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-950/30 cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateStaff}
                className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#F59E0B]" />
                  <h2 className="font-display text-lg font-semibold text-white">
                    {isPrimaryAdmin ? 'Add Tutor or Partner Admin' : 'Add Department Tutor'}
                  </h2>
                </div>
                <p className="text-xs text-zinc-400">
                  Max 3 Full Tutors per department (extra tutors automatically enter Partial Tutor mode for Practice Questions).
                  {!isPrimaryAdmin && ' Partner Admin creation is restricted to the founder account.'}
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
                  <option value="tutor">Department Tutor (Auto-issues Tutor Code)</option>
                  {isPrimaryAdmin && (
                    <>
                      <option value="partner_admin">Partner Admin (Max 5 total)</option>
                      <option value="partner_admin_tutor">Both: Partner Admin + Department Tutor</option>
                    </>
                  )}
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
                  disabled={busy}
                  className="rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0E0F13] disabled:opacity-50 cursor-pointer"
                >
                  {busy ? 'Assigning...' : 'Add Staff & Issue Code'}
                </button>
              </form>

              <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-white">
                    Active Staff &amp; Pending-Login Invites
                  </h3>
                  <span className="text-[11px] text-zinc-400">
                    Click Remove twice to confirm
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400">
                  Staff added before signing up appear under &ldquo;Awaiting First Google Sign-In&rdquo; and activate automatically the moment they sign in with Google using that email.
                </p>

                <div className="space-y-2.5 max-h-[28rem] overflow-y-auto pr-1">
                  {Array.from(new Map([...partnerAdmins, ...tutors].map((st) => [st.uid, st])).values()).map((st) => {
                    const hasAdmin = st.role === 'partner_admin';
                    const hasTutor = st.role === 'tutor' || Boolean(st.isTutor);
                    const removeTutorKey = `${st.uid}:tutor`;
                    const removeAdminKey = `${st.uid}:admin`;
                    return (
                      <div
                        key={st.uid}
                        className="flex flex-col gap-2.5 rounded-lg border border-white/10 bg-[#0E0F13] px-4 py-3 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-white">{st.name}</p>
                            <p className="text-zinc-400">
                              {st.email} · {(st.departments || []).join(', ')}
                            </p>
                            {st.tutorCode && (
                              <p className="font-mono-tabular text-[11px] text-[#F59E0B] mt-0.5">
                                Code: {st.tutorCode} ({st.tutorTier === 'partial' ? 'Partial Tutor' : 'Full Tutor'})
                              </p>
                            )}
                          </div>
                          <span className="font-mono-tabular text-[#F59E0B] shrink-0">
                            {hasAdmin && hasTutor ? 'partner_admin + tutor' : st.role}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 border-t border-white/5 pt-2">
                          {hasTutor && (
                            <button
                              type="button"
                              onClick={() => handleRemoveStaff({ targetUser: st, removeMode: 'tutor' })}
                              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                confirmRemoveKey === removeTutorKey
                                  ? 'bg-red-600 text-white'
                                  : 'border border-red-500/40 text-red-300 hover:bg-red-950/30'
                              }`}
                            >
                              <Trash2 className="h-3 w-3" />
                              {confirmRemoveKey === removeTutorKey ? 'Confirm Remove Tutor?' : 'Remove Tutor'}
                            </button>
                          )}
                          {hasAdmin && isPrimaryAdmin && (
                            <button
                              type="button"
                              onClick={() => handleRemoveStaff({ targetUser: st, removeMode: 'admin' })}
                              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                confirmRemoveKey === removeAdminKey
                                  ? 'bg-red-600 text-white'
                                  : 'border border-red-500/40 text-red-300 hover:bg-red-950/30'
                              }`}
                            >
                              <Trash2 className="h-3 w-3" />
                              {confirmRemoveKey === removeAdminKey ? 'Confirm Remove Admin?' : 'Remove Admin'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {staffInvites.map((inv) => {
                    const isAdminInvite = inv.role === 'partner_admin';
                    const canCancel = isPrimaryAdmin || !isAdminInvite;
                    const cancelAllKey = `${inv.id}:all`;
                    return (
                      <div
                        key={`inv-${inv.id}`}
                        className="flex flex-col gap-2 rounded-lg border border-amber-500/30 bg-[#18150D] px-4 py-3 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-white">
                              {inv.name}{' '}
                              <span className="ml-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-[#F59E0B]">
                                Awaiting First Google Sign-In
                              </span>
                            </p>
                            <p className="text-zinc-400">
                              {inv.email} · {(inv.departments || []).join(', ')}
                            </p>
                            {inv.tutorCode && (
                              <p className="font-mono-tabular text-[11px] text-[#F59E0B] mt-0.5">
                                Reserved Code: {inv.tutorCode} ({inv.tutorTier === 'partial' ? 'Partial Tutor' : 'Full Tutor'})
                              </p>
                            )}
                          </div>
                          <span className="font-mono-tabular text-[#F59E0B] shrink-0">
                            {isAdminInvite && inv.isTutor ? 'partner_admin + tutor' : inv.role}
                          </span>
                        </div>

                        {canCancel && (
                          <div className="flex flex-wrap items-center gap-2 border-t border-white/5 pt-2">
                            <button
                              type="button"
                              onClick={() => handleRemoveStaff({ invite: inv, removeMode: 'all' })}
                              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                confirmRemoveKey === cancelAllKey
                                  ? 'bg-red-600 text-white'
                                  : 'border border-red-500/40 text-red-300 hover:bg-red-950/30'
                              }`}
                            >
                              <Trash2 className="h-3 w-3" />
                              {confirmRemoveKey === cancelAllKey ? 'Confirm Cancel Invite?' : 'Cancel / Remove Invite'}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {partnerAdmins.length === 0 && tutors.length === 0 && staffInvites.length === 0 && (
                    <p className="text-xs text-zinc-400">No Partner Admins or Tutors assigned yet.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: EDUCATION NEWS & JAMB BRIEFINGS HUB CMS */}
        {tab === 'news' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handlePublishNews}
              className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <Newspaper className="h-5 w-5 text-[#F59E0B]" />
                <h2 className="font-display text-lg font-semibold text-white">
                  Publish Education Briefing
                </h2>
              </div>
              <select
                value={newsCategory}
                onChange={(e) => setNewsCategory(e.target.value as NewsCategory)}
                className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white"
              >
                {NEWS_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={newsTitle}
                onChange={(e) => setNewsTitle(e.target.value)}
                placeholder="Briefing Headline (e.g. UNILAG Post-UTME Date Announced)"
                className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newsInstitution}
                  onChange={(e) => setNewsInstitution(e.target.value)}
                  placeholder="Body/School (e.g. JAMB, WAEC, UNILAG)"
                  className="rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={newsDate}
                  onChange={(e) => setNewsDate(e.target.value)}
                  placeholder="Date / Cycle"
                  className="rounded-lg border border-white/10 bg-[#0E0F13] px-3 py-2 text-xs text-white"
                />
              </div>
              <textarea
                rows={4}
                required
                value={newsSummary}
                onChange={(e) => setNewsSummary(e.target.value)}
                placeholder="Full summary for students and parents..."
                className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[#F59E0B] py-2.5 text-sm font-semibold text-[#0E0F13] cursor-pointer"
              >
                Publish Briefing Live
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-3">
              <h3 className="font-display text-base font-semibold text-white">
                Published Briefings &amp; News ({newsItems.length})
              </h3>
              <div className="space-y-3 max-h-[480px] overflow-y-auto">
                {newsItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#0E0F13] p-4 text-xs"
                  >
                    <div>
                      <p className="text-[#F59E0B] font-semibold">
                        {NEWS_CATEGORIES.find((c) => c.id === item.category)?.label} · {item.institution || 'SIFL'}
                      </p>
                      <h4 className="mt-1 font-display text-sm font-bold text-white">{item.title}</h4>
                      <p className="mt-1 text-zinc-400 leading-relaxed">{item.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteNews(item.id)}
                      className="rounded-lg border border-red-500/30 p-2 text-red-300 hover:bg-red-950/30 shrink-0 cursor-pointer"
                      aria-label="Delete briefing"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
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

        {/* TAB: HOMEPAGE WRITE-UPS CMS (ALL ADMINS) */}
        {tab === 'cms' && (
          <form onSubmit={handleSaveCms} className="rounded-2xl border border-white/10 bg-[#16181F] p-6 space-y-4 max-w-3xl">
            <div className="flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-[#F59E0B]" />
              <h2 className="font-display text-lg font-semibold text-white">
                SIFL Administration Live Homepage CMS
              </h2>
            </div>
            <p className="text-xs text-zinc-400">
              Any authorized SIFL Administrator can adjust homepage announcements, headlines, and about write-ups live.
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
              className="rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0E0F13] cursor-pointer"
            >
              Publish CMS Changes Live
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
