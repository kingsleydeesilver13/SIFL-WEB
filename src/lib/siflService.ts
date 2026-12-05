import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentReference,
} from 'firebase/firestore';
import {
  DEFAULT_CONFIG,
  DEPARTMENTS_CONFIG,
  SEED_HOSTELS,
  SEED_KNOWLEDGE_BASE,
  SEED_MATERIALS,
  SEED_NEWS_BRIEFINGS,
  SEED_PRODUCTS,
  SEED_QUESTIONS,
  SEED_SERVICES,
  SEED_VIRTUAL_CLASSES,
} from '../data/seedData';
import {
  db,
  handleFirestoreError,
  isTransientFirestoreOfflineError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from './firebase';

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out`)), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}
import type {
  AccessCodeRecord,
  CertificateRecord,
  DepartmentName,
  GlobalConfig,
  HostelItem,
  KnowledgeBaseItem,
  MaterialItem,
  MockAttempt,
  NewsBriefingItem,
  NewsCategory,
  ParentReportData,
  PrimaryDepartmentName,
  ProductItem,
  QuestionItem,
  SiflService,
  StaffInviteItem,
  TutorTier,
  UserProfile,
  UserRole,
  VirtualClass,
} from '../types/sifl';

export const PRIMARY_DEPARTMENTS: PrimaryDepartmentName[] = ['Science', 'Art', 'Commercial'];

const DEPT_PREFIX: Record<DepartmentName, string> = {
  Science: 'SCI',
  Art: 'ART',
  Commercial: 'COM',
  General: 'GEN',
};

export function isSafeHttpUrl(raw?: string): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function extractPrimaryDepartments(depts?: DepartmentName[]): PrimaryDepartmentName[] {
  if (!Array.isArray(depts)) return [];
  return Array.from(
    new Set(
      depts.filter((d): d is PrimaryDepartmentName => d === 'Science' || d === 'Art' || d === 'Commercial')
    )
  );
}

export function normalizeSinglePrimaryDepartments(
  primary: PrimaryDepartmentName
): DepartmentName[] {
  return [primary, 'General'];
}

export function appendGeneralDepartment(
  depts?: DepartmentName[],
  fallbackPrimary: PrimaryDepartmentName = 'Science'
): DepartmentName[] {
  const primaries = extractPrimaryDepartments(depts);
  if (primaries.length === 0) {
    return [fallbackPrimary, 'General'];
  }
  return [...primaries, 'General'];
}

export function sanitizeId(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

export function normalizePhoneDigitsSafe(raw?: string): string {
  if (!raw) return '';
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('234') && digits.length === 13) {
    digits = `0${digits.slice(3)}`;
  }
  return digits;
}

export function normalizePhoneDigits(raw: string): string {
  const digits = normalizePhoneDigitsSafe(raw);
  if (digits.length < 10 || digits.length > 15) {
    throw new Error('A valid compulsory phone number (10–15 digits, e.g. 08012345678) is required.');
  }
  return digits;
}

export async function claimUniquePhoneNumber(params: {
  phone: string;
  uid: string;
  email: string;
  previousPhone?: string;
}): Promise<string> {
  const phoneDigits = normalizePhoneDigits(params.phone);
  const cleanEmail = params.email.trim().toLowerCase().slice(0, 160);
  const regRef = doc(db, 'phoneRegistry', phoneDigits);

  let snap;
  try {
    snap = await getDoc(regRef);
  } catch (err) {
    const code = (err as { code?: string })?.code || '';
    const msg = err instanceof Error ? err.message : String(err);
    if (code === 'permission-denied' || msg.toLowerCase().includes('insufficient permissions')) {
      throw new Error('This phone number is already registered to another SIFL account. One person cannot hold two accounts.');
    }
    handleFirestoreError(err, OperationType.GET, `phoneRegistry/${phoneDigits}`);
  }

  if (snap.exists()) {
    const existing = snap.data() as { uid?: string; email?: string };
    if (existing.uid && existing.uid !== params.uid) {
      throw new Error('This phone number is already registered to another SIFL account. One person cannot hold two accounts.');
    }
  } else {
    try {
      await setDoc(regRef, {
        phone: phoneDigits,
        uid: params.uid,
        email: cleanEmail,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      const msg = err instanceof Error ? err.message : String(err);
      if (code === 'permission-denied' || msg.toLowerCase().includes('insufficient permissions')) {
        throw new Error('This phone number is already registered to another SIFL account. One person cannot hold two accounts.');
      }
      handleFirestoreError(err, OperationType.CREATE, `phoneRegistry/${phoneDigits}`);
    }
  }

  const prevDigits = normalizePhoneDigitsSafe(params.previousPhone);
  if (prevDigits && prevDigits !== phoneDigits && prevDigits.length >= 10 && prevDigits.length <= 15) {
    try {
      const prevRef = doc(db, 'phoneRegistry', prevDigits);
      const prevSnap = await getDoc(prevRef);
      if (prevSnap.exists() && prevSnap.data()?.uid === params.uid) {
        await deleteDoc(prevRef);
      }
    } catch {
      // Non-fatal cleanup of previous phone slot
    }
  }

  return phoneDigits;
}

export function buildParentReportKey(phone: string, accessCode: string): string {
  const digits = phone.replace(/\D/g, '').slice(-10);
  const code = accessCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  return sanitizeId(`rep_${digits}_${code}`);
}

export function makeReferralCode(name: string, uid?: string): string {
  const clean = name.replace(/[^a-zA-Z]/g, '').slice(0, 4).toUpperCase() || 'KING';
  const suffix = uid
    ? uid.replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase()
    : Math.floor(1000 + Math.random() * 9000).toString();
  return `SIFL-REF-${clean}${suffix}`;
}

export function generateTutorCode(tier: TutorTier): string {
  const prefix = tier === 'partial' ? 'SIFL-PTUT' : 'SIFL-TUT';
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

export async function notifyEmail(to: string, subject: string, html: string) {
  try {
    await fetch('/api/notify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, html }),
    });
  } catch {
    // Graceful fallback: Realtime Firestore notifications are primary
  }
}

export async function seedPlatformIfNeeded(adminUid: string, adminEmail: string) {
  if (adminEmail.toLowerCase() !== PRIMARY_ADMIN_EMAIL) return;
  try {
    const cfgSnap = await getDoc(doc(db, 'config', 'global'));
    if (cfgSnap.exists()) return;

    const batch = writeBatch(db);
    batch.set(doc(db, 'config', 'global'), {
      ...DEFAULT_CONFIG,
      updatedBy: adminEmail,
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'admins', adminUid), {
      uid: adminUid,
      email: adminEmail.toLowerCase(),
      name: 'Babajide Kingsley (Emkay)',
      role: 'primary_admin',
      createdAt: serverTimestamp(),
    });

    for (const d of DEPARTMENTS_CONFIG) {
      batch.set(doc(db, 'departments', d.id), d);
    }
    for (const s of SEED_SERVICES) {
      const { id, ...serviceData } = s;
      batch.set(doc(db, 'sifl_services', id), { ...serviceData, updatedAt: serverTimestamp() });
    }
    for (const p of SEED_PRODUCTS) {
      const { id, ...productData } = p;
      batch.set(doc(db, 'products', id), { ...productData, createdAt: serverTimestamp() });
    }
    for (const h of SEED_HOSTELS) {
      const { id, ...hostelData } = h;
      batch.set(doc(db, 'hostels', id), { ...hostelData, createdAt: serverTimestamp() });
    }
    for (const kb of SEED_KNOWLEDGE_BASE) {
      const { id, ...kbData } = kb;
      batch.set(doc(db, 'knowledgeBase', id), { ...kbData, updatedAt: serverTimestamp() });
    }
    for (const item of SEED_NEWS_BRIEFINGS) {
      const { id, ...newsData } = item;
      batch.set(doc(db, 'sifl_news', id), { ...newsData, createdAt: serverTimestamp() });
    }
    for (const vc of SEED_VIRTUAL_CLASSES) {
      const { id, ...classData } = vc;
      batch.set(doc(db, 'virtualClasses', id), { ...classData, createdBy: adminUid, createdAt: serverTimestamp() });
    }
    for (const m of SEED_MATERIALS) {
      const { id, ...materialData } = m;
      batch.set(doc(db, 'materials', id), { ...materialData, uploadedBy: adminUid, createdAt: serverTimestamp() });
    }
    for (const q of SEED_QUESTIONS) {
      const { id, ...questionData } = q;
      batch.set(doc(db, 'questions', id), { ...questionData, createdBy: adminUid, createdAt: serverTimestamp() });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_platform');
  }
}

export async function fetchGlobalConfig(): Promise<GlobalConfig> {
  try {
    const snap = await getDoc(doc(db, 'config', 'global'));
    if (snap.exists()) {
      return snap.data() as GlobalConfig;
    }
    return DEFAULT_CONFIG;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export async function fetchPublicCatalog() {
  try {
    const [servicesSnap, productsSnap, hostelsSnap, newsSnap, kbSnap] = await Promise.all([
      getDocs(collection(db, 'sifl_services')),
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'hostels')),
      getDocs(collection(db, 'sifl_news')),
      getDocs(collection(db, 'knowledgeBase')),
    ]);

    const services = servicesSnap.empty
      ? SEED_SERVICES
      : (servicesSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as SiflService[]).sort((a, b) => a.order - b.order);

    const products = productsSnap.empty
      ? SEED_PRODUCTS
      : (productsSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as ProductItem[]);

    const hostels = hostelsSnap.empty
      ? SEED_HOSTELS
      : (hostelsSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as HostelItem[]);

    const newsBriefings = newsSnap.empty
      ? SEED_NEWS_BRIEFINGS
      : (newsSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as NewsBriefingItem[]);

    const knowledgeBase = kbSnap.empty
      ? SEED_KNOWLEDGE_BASE
      : (kbSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as KnowledgeBaseItem[]);

    return { services, products, hostels, newsBriefings, knowledgeBase };
  } catch {
    return {
      services: SEED_SERVICES,
      products: SEED_PRODUCTS,
      hostels: SEED_HOSTELS,
      newsBriefings: SEED_NEWS_BRIEFINGS,
      knowledgeBase: SEED_KNOWLEDGE_BASE,
    };
  }
}

const FALLBACK_EXTERNAL_NEWS: NewsBriefingItem[] = [
  {
    id: 'ext_jamb_portal',
    category: 'jamb_meeting',
    title: 'JAMB Official Portal: UTME Registration, CAPS & Policy Updates',
    summary: 'Open the official Joint Admissions and Matriculation Board portal for live UTME announcements, brochure guidelines, and CAPS admission status.',
    institution: 'JAMB Official',
    eventDate: 'Live Portal',
    sourceUrl: 'https://www.jamb.gov.ng/',
    publishedBy: 'JAMB Portal Feed',
  },
  {
    id: 'ext_punch_edu',
    category: 'fg_education_news',
    title: 'Punch Education: Nigerian Universities, JAMB & WAEC Headlines',
    summary: 'Follow verified national coverage of Federal Ministry of Education directives, university senate schedules, and examination briefings.',
    institution: 'Punch Nigeria',
    eventDate: 'Live Feed',
    sourceUrl: 'https://punchng.com/topics/education/',
    publishedBy: 'Punch Education',
  },
  {
    id: 'ext_vanguard_edu',
    category: 'institution_news',
    title: 'Vanguard Education: Campus Screening & Post-UTME Announcements',
    summary: 'Track breaking tertiary institution admission updates across UNILAG, LASU, OOU, YABATECH, and federal colleges.',
    institution: 'Vanguard NG',
    eventDate: 'Live Feed',
    sourceUrl: 'https://www.vanguardngr.com/category/education/',
    publishedBy: 'Vanguard Education',
  },
  {
    id: 'ext_gnews_jamb',
    category: 'waec_syllabus',
    title: 'Google News: Latest JAMB, WAEC & Tertiary Admission Coverage',
    summary: 'Browse real-time syndicated news reports on 2027 UTME preparations, cut-off mark meetings, and SSCE syllabus updates.',
    institution: 'Google News',
    eventDate: 'Syndicated',
    sourceUrl: 'https://news.google.com/search?q=JAMB+Nigeria+education+university&hl=en-NG&gl=NG&ceid=NG:en',
    publishedBy: 'News Wire',
  },
];

export async function fetchLiveEducationNews(): Promise<NewsBriefingItem[]> {
  try {
    const res = await fetch('/api/education-news');
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return FALLBACK_EXTERNAL_NEWS;
    }
    const payload = (await res.json()) as { items?: NewsBriefingItem[] };
    if (!Array.isArray(payload.items) || payload.items.length === 0) {
      return FALLBACK_EXTERNAL_NEWS;
    }
    const seenIds = new Set<string>();
    return payload.items
      .filter((item) => Boolean(item.title))
      .map((item, idx) => {
        const baseId = item.id || `rss_item_${idx}`;
        const uniqueId = seenIds.has(baseId) ? `${baseId}_${idx}` : baseId;
        seenIds.add(uniqueId);
        return {
          ...item,
          id: uniqueId,
          sourceUrl: isSafeHttpUrl(item.sourceUrl),
        };
      });
  } catch {
    return FALLBACK_EXTERNAL_NEWS;
  }
}

export async function saveNewsBriefing(
  params: {
    id?: string;
    category: NewsCategory;
    title: string;
    summary: string;
    institution?: string;
    eventDate?: string;
    sourceUrl?: string;
    publishedBy: string;
  }
) {
  const payload = {
    category: params.category,
    title: params.title.trim().slice(0, 200),
    summary: params.summary.trim().slice(0, 2500),
    institution: (params.institution || '').trim().slice(0, 160),
    eventDate: (params.eventDate || '').trim().slice(0, 120),
    sourceUrl: (params.sourceUrl || '').trim().slice(0, 500),
    publishedBy: params.publishedBy.trim().slice(0, 120),
  };

  try {
    if (params.id) {
      await updateDoc(doc(db, 'sifl_news', params.id), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      return params.id;
    }
    const created = await addDoc(collection(db, 'sifl_news'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, params.id ? OperationType.UPDATE : OperationType.CREATE, 'sifl_news');
  }
}

export async function deleteNewsBriefing(newsId: string) {
  try {
    await deleteDoc(doc(db, 'sifl_news', newsId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `sifl_news/${newsId}`);
  }
}

export async function fetchQuestionsByDept(dept?: DepartmentName): Promise<QuestionItem[]> {
  const fallback = () =>
    dept
      ? SEED_QUESTIONS.filter((q) => q.department === dept || q.department === 'General')
      : SEED_QUESTIONS;
  try {
    const qRef = dept
      ? query(collection(db, 'questions'), where('department', 'in', [dept, 'General']))
      : collection(db, 'questions');
    const snap = await withTimeout(getDocs(qRef), 2200, 'fetchQuestionsByDept');
    if (snap.empty) {
      return fallback();
    }
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as QuestionItem[];
  } catch {
    return fallback();
  }
}

export async function fetchVirtualClasses(): Promise<VirtualClass[]> {
  try {
    const snap = await getDocs(collection(db, 'virtualClasses'));
    if (snap.empty) return SEED_VIRTUAL_CLASSES;
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as VirtualClass[];
  } catch {
    return SEED_VIRTUAL_CLASSES;
  }
}

export async function fetchMaterials(): Promise<MaterialItem[]> {
  try {
    const snap = await getDocs(collection(db, 'materials'));
    if (snap.empty) return SEED_MATERIALS;
    const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as MaterialItem[];
    const seenTitles = new Set(remote.map((m) => m.title.trim().toLowerCase()));
    const combined = [...remote];
    for (const seed of SEED_MATERIALS) {
      if (!seenTitles.has(seed.title.trim().toLowerCase())) {
        combined.push(seed);
      }
    }
    return combined;
  } catch {
    return SEED_MATERIALS;
  }
}

export async function addLibraryMaterial(params: {
  title: string;
  department: DepartmentName;
  subject: string;
  fileUrl: string;
  description?: string;
  uploadedBy?: string;
}): Promise<MaterialItem> {
  const safeUrl = isSafeHttpUrl(params.fileUrl);
  if (!safeUrl) {
    throw new Error('Please enter a valid http:// or https:// book or media URL.');
  }
  const title = params.title.trim().slice(0, 160);
  if (title.length < 3) {
    throw new Error('Material title must be at least 3 characters.');
  }
  const subject = params.subject.trim().slice(0, 80) || 'General Studies';
  const description = (params.description || '').trim().slice(0, 600);
  const uploadedBy = (params.uploadedBy || 'SIFL Administration').trim().slice(0, 120);

  try {
    const ref = await addDoc(collection(db, 'materials'), {
      title,
      department: params.department,
      subject,
      fileUrl: safeUrl.slice(0, 500),
      description,
      uploadedBy,
      createdAt: serverTimestamp(),
    });
    return {
      id: ref.id,
      title,
      department: params.department,
      subject,
      fileUrl: safeUrl,
      description,
      uploadedBy,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'materials');
  }
}

export async function generateDepartmentAccessCodes(params: {
  name: string;
  email: string;
  phone: string;
  departments: DepartmentName[];
  createdByUid: string;
}): Promise<{ codes: Array<{ department: DepartmentName; code: string }>; memberId: string }> {
  const cleanEmail = params.email.trim().toLowerCase();
  const cleanPhone = normalizePhoneDigits(params.phone);
  const codes: Array<{ department: DepartmentName; code: string }> = [];

  try {
    // 1. Check phoneRegistry uniqueness against another email
    const phoneRegSnap = await getDoc(doc(db, 'phoneRegistry', cleanPhone));
    if (phoneRegSnap.exists()) {
      const regEmail = String(phoneRegSnap.data()?.email || '').toLowerCase();
      if (regEmail && regEmail !== cleanEmail) {
        throw new Error(
          `Phone number ${cleanPhone} is already registered to ${regEmail}. One person cannot register twice.`
        );
      }
    }

    // 2. Check existing users and accessCodes for duplicate phone under a different email
    const [allUsersSnap, allCodesSnap] = await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'accessCodes')),
    ]);

    const phoneOwnerUser = allUsersSnap.docs.find((d) => {
      const uEmail = String(d.data()?.email || '').toLowerCase();
      const uPhone = normalizePhoneDigitsSafe(String(d.data()?.phone || ''));
      return uPhone === cleanPhone && uEmail && uEmail !== cleanEmail;
    });
    if (phoneOwnerUser) {
      throw new Error(
        `Phone number ${cleanPhone} already belongs to ${phoneOwnerUser.data()?.name || phoneOwnerUser.data()?.email}. One person cannot hold two accounts.`
      );
    }

    const phoneOwnerCode = allCodesSnap.docs.find((d) => {
      const cEmail = String(d.data()?.studentEmail || '').toLowerCase();
      const cPhone = normalizePhoneDigitsSafe(String(d.data()?.studentPhone || ''));
      return cPhone === cleanPhone && cEmail && cEmail !== cleanEmail;
    });
    if (phoneOwnerCode) {
      throw new Error(
        `Phone number ${cleanPhone} already has an access code assigned to ${phoneOwnerCode.data()?.studentEmail}.`
      );
    }

    const primaryOnly = extractPrimaryDepartments(params.departments);
    const chosenDepts: DepartmentName[] = primaryOnly.length > 0 ? primaryOnly : ['Science'];
    const targetPrimary = chosenDepts[0] as PrimaryDepartmentName;

    // 3. Only attach to a real existing user doc (do NOT create duplicate stu_ placeholder docs)
    const existingRealDoc = allUsersSnap.docs.find(
      (d) =>
        String(d.data()?.email || '').toLowerCase() === cleanEmail &&
        !d.id.startsWith('stu_') &&
        !d.id.startsWith('staff_')
    );

    let existingUid = '';
    let memberId = 'Pending Sign-Up';

    if (existingRealDoc) {
      existingUid = existingRealDoc.id;
      memberId = String(existingRealDoc.data().memberId || `SIFL-${Math.floor(100000 + Math.random() * 900000)}`);
      await claimUniquePhoneNumber({
        phone: cleanPhone,
        uid: existingUid,
        email: cleanEmail,
        previousPhone: String(existingRealDoc.data().phone || ''),
      });
      const updatedDepts = normalizeSinglePrimaryDepartments(targetPrimary);
      await updateDoc(existingRealDoc.ref, {
        name: params.name.trim(),
        phone: cleanPhone,
        departments: updatedDepts,
        updatedAt: serverTimestamp(),
      });
    }

    const batch = writeBatch(db);
    for (const dept of chosenDepts) {
      const prefix = DEPT_PREFIX[dept] || 'GEN';
      const code = `SIFL-${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
      batch.set(doc(db, 'accessCodes', code), {
        code,
        department: dept,
        studentName: params.name.trim(),
        studentEmail: cleanEmail,
        studentPhone: cleanPhone,
        studentUid: existingUid,
        active: true,
        adminApproved: true,
        studentStatus: 'accepted',
        resentCount: 0,
        usedCount: 0,
        createdBy: params.createdByUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const repKey = buildParentReportKey(cleanPhone, code);
      batch.set(doc(db, 'parentReports', repKey), {
        studentFirstName: params.name.trim().split(' ')[0],
        departments: [dept, 'General'],
        attendanceCount: 1,
        practiceCount: 0,
        recentScores: [],
        updatedAt: serverTimestamp(),
      });

      codes.push({ department: dept, code });
    }

    const summary = codes.map((c) => `${c.department}: ${c.code}`).join(' | ');
    batch.set(doc(collection(db, 'notifications')), {
      ...(existingUid ? { recipientUid: existingUid } : {}),
      recipientEmail: cleanEmail,
      title: 'Mock Access Code Issued',
      message: `Your department mock access code(s): ${summary}`,
      type: 'access_code',
      read: false,
      createdAt: serverTimestamp(),
    });

    batch.set(doc(collection(db, 'notifications')), {
      recipientEmail: PRIMARY_ADMIN_EMAIL,
      title: `Student Enrolled: ${params.name.trim()}`,
      message: `Generated ${summary} for ${cleanEmail} (${cleanPhone}).`,
      type: 'admin_audit',
      read: false,
      createdAt: serverTimestamp(),
    });

    await batch.commit();

    await Promise.all([
      notifyEmail(
        cleanEmail,
        'Your SIFL Mock Exam Access Code',
        `<p>Hello ${params.name},</p><p>Your SIFL department mock access code(s): <strong>${summary}</strong></p>`
      ),
      notifyEmail(
        PRIMARY_ADMIN_EMAIL,
        `[SIFL] Access Code Issued for ${params.name}`,
        `<p>Member ID: ${memberId}<br/>Codes: <strong>${summary}</strong><br/>Email: ${cleanEmail} | Phone: ${cleanPhone}</p>`
      ),
    ]);

    return { codes, memberId };
  } catch (error) {
    if (error instanceof Error && (error.message.includes('registered') || error.message.includes('Phone number') || error.message.includes('compulsory'))) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, 'accessCodes');
  }
}

export async function removeStudentPermanently(student: UserProfile): Promise<void> {
  const cleanEmail = (student.email || '').trim().toLowerCase();
  if (
    student.role === 'primary_admin' ||
    student.role === 'partner_admin' ||
    cleanEmail === PRIMARY_ADMIN_EMAIL
  ) {
    throw new Error('Administrator accounts cannot be removed via student deletion.');
  }
  if (student.role !== 'student') {
    throw new Error('Remove Tutor/Staff permissions first before permanently deleting this account.');
  }

  const refsMap = new Map<string, DocumentReference<unknown>>();
  const addRef = (ref: DocumentReference<unknown>) => {
    refsMap.set(ref.path, ref);
  };

  addRef(doc(db, 'users', student.uid));

  try {
    // Clean up phone registry slot(s) owned by this student
    const candidateDigits = Array.from(
      new Set([
        normalizePhoneDigitsSafe(student.phone),
        (student.phone || '').replace(/\D/g, ''),
      ].filter((d) => d.length >= 10 && d.length <= 15))
    );
    for (const digits of candidateDigits) {
      const regRef = doc(db, 'phoneRegistry', digits);
      const regSnap = await getDoc(regRef);
      if (regSnap.exists()) {
        const regData = regSnap.data();
        if (regData?.uid === student.uid || String(regData?.email || '').toLowerCase() === cleanEmail) {
          addRef(regRef);
        }
      }
    }

    const [
      codesByUid,
      codesByEmail,
      attemptsSnap,
      certsSnap,
      notifByUid,
      notifByEmail,
      ticketsSnap,
      projectsSnap,
      refAsReferred,
      refAsReferrer,
      refCodeDocs,
    ] = await Promise.all([
      getDocs(query(collection(db, 'accessCodes'), where('studentUid', '==', student.uid))),
      cleanEmail
        ? getDocs(query(collection(db, 'accessCodes'), where('studentEmail', '==', cleanEmail)))
        : Promise.resolve(null),
      getDocs(query(collection(db, 'mockAttempts'), where('userId', '==', student.uid))),
      getDocs(query(collection(db, 'certificates'), where('userId', '==', student.uid))),
      getDocs(query(collection(db, 'notifications'), where('recipientUid', '==', student.uid))),
      cleanEmail
        ? getDocs(query(collection(db, 'notifications'), where('recipientEmail', '==', cleanEmail)))
        : Promise.resolve(null),
      getDocs(query(collection(db, 'supportTickets'), where('userId', '==', student.uid))),
      getDocs(query(collection(db, 'sifl_projects'), where('studentUid', '==', student.uid))),
      getDocs(query(collection(db, 'referrals'), where('referredUid', '==', student.uid))),
      getDocs(query(collection(db, 'referrals'), where('referrerUid', '==', student.uid))),
      getDocs(query(collection(db, 'referralCodes'), where('referrerUid', '==', student.uid))),
    ]);

    const addSnapDocs = (snap: Awaited<ReturnType<typeof getDocs>> | null) => {
      if (!snap) return;
      snap.forEach((d) => addRef(d.ref));
    };

    const handleCodeDoc = (d: { ref: DocumentReference<unknown>; data: () => Record<string, unknown> }) => {
      addRef(d.ref);
      const data = d.data();
      const cPhone = String(data.studentPhone || student.phone || '');
      const cCode = String(data.code || '');
      if (cPhone && cCode) {
        addRef(doc(db, 'parentReports', buildParentReportKey(cPhone, cCode)));
      }
    };

    codesByUid.forEach(handleCodeDoc);
    codesByEmail?.forEach(handleCodeDoc);
    addSnapDocs(attemptsSnap);
    addSnapDocs(certsSnap);
    addSnapDocs(notifByUid);
    addSnapDocs(notifByEmail);
    addSnapDocs(ticketsSnap);
    addSnapDocs(projectsSnap);
    addSnapDocs(refAsReferred);
    addSnapDocs(refAsReferrer);
    addSnapDocs(refCodeDocs);

    if (student.referralCode && /^[a-zA-Z0-9_-]{1,128}$/.test(student.referralCode)) {
      addRef(doc(db, 'referralCodes', student.referralCode));
    }

    const refs = Array.from(refsMap.values());
    for (let i = 0; i < refs.length; i += 400) {
      const batch = writeBatch(db);
      refs.slice(i, i + 400).forEach((r) => batch.delete(r));
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${student.uid}`);
  }
}

export async function searchUsersAcrossDepartments(queryText: string): Promise<
  Array<UserProfile & { accessCodes: AccessCodeRecord[] }>
> {
  const q = queryText.trim().toLowerCase();
  try {
    const [usersSnap, codesSnap] = await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'accessCodes')),
    ]);

    const codesByEmail = new Map<string, AccessCodeRecord[]>();
    codesSnap.forEach((d) => {
      const rec = { id: d.id, ...d.data() } as AccessCodeRecord;
      const key = (rec.studentEmail || '').toLowerCase();
      const arr = codesByEmail.get(key) || [];
      arr.push(rec);
      codesByEmail.set(key, arr);
    });

    const all = usersSnap.docs.map((d) => {
      const user = { ...(d.data() as UserProfile), uid: d.id };
      const codes = codesByEmail.get((user.email || '').toLowerCase()) || [];
      return { ...user, accessCodes: codes };
    });

    if (!q) return all;
    return all.filter((u) => {
      const hay = `${u.memberId || ''} ${u.name || ''} ${u.email || ''} ${u.phone || ''} ${u.profileCode || ''} ${u.regNumber || ''} ${(u.departments || []).join(' ')} ${u.accessCodes.map((c) => c.code).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function fetchStaffInvites(): Promise<StaffInviteItem[]> {
  try {
    const snap = await getDocs(collection(db, 'staffInvites'));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as StaffInviteItem[];
  } catch {
    return [];
  }
}

export async function enforceAndCreateStaffMember(params: {
  name: string;
  email: string;
  phone: string;
  role: Extract<UserRole, 'partner_admin' | 'tutor'>;
  isTutor?: boolean;
  departments: DepartmentName[];
  createdByUid?: string;
}): Promise<{
  uid: string;
  memberId: string;
  tutorCode?: string;
  tutorTier?: TutorTier;
  bankFullFallback?: boolean;
  awaitingFirstLogin?: boolean;
}> {
  const cleanName = params.name.trim().slice(0, 120);
  const cleanEmail = params.email.trim().toLowerCase().slice(0, 160);
  const cleanPhone = params.phone.trim().slice(0, 40);
  const grantTutor = params.role === 'tutor' || Boolean(params.isTutor);

  if (cleanName.length < 2) {
    throw new Error('Staff name must be at least 2 characters.');
  }
  if (!cleanEmail.includes('@')) {
    throw new Error('Please provide a valid staff email address.');
  }
  if (cleanEmail === PRIMARY_ADMIN_EMAIL) {
    throw new Error('Cannot overwrite the founder administrator account.');
  }

  let usersSnap;
  let invitesSnap;
  try {
    [usersSnap, invitesSnap] = await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'staffInvites')),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }

  const allUsers = usersSnap.docs.map((d) => ({ ...(d.data() as UserProfile), uid: d.id }));
  const allInvites = invitesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StaffInviteItem, 'id'>) }));

  const combinedStaff = [
    ...allUsers.map((u) => ({
      email: (u.email || '').toLowerCase(),
      role: u.role,
      isTutor: Boolean(u.isTutor),
      tutorTier: u.tutorTier,
      tutorStatus: u.tutorStatus,
      departments: u.departments || [],
    })),
    ...allInvites
      .filter((inv) => !allUsers.some((u) => (u.email || '').toLowerCase() === inv.email.toLowerCase()))
      .map((inv) => ({
        email: inv.email.toLowerCase(),
        role: inv.role as UserRole,
        isTutor: Boolean(inv.isTutor),
        tutorTier: inv.tutorTier,
        tutorStatus: inv.tutorStatus,
        departments: inv.departments || [],
      })),
  ];

  if (params.role === 'partner_admin') {
    const partnerCount = combinedStaff.filter(
      (u) => u.role === 'partner_admin' && u.email !== cleanEmail
    ).length;
    if (partnerCount >= 5) {
      throw new Error('Hard Limit Reached: Maximum 5 Partner Admins allowed on SIFL.');
    }
  }

  let assignedTier: TutorTier = 'full';
  let bankFullFallback = false;

  if (grantTutor) {
    for (const dept of params.departments) {
      const deptFullTutors = combinedStaff.filter(
        (u) =>
          (u.role === 'tutor' || u.isTutor === true) &&
          u.tutorTier !== 'partial' &&
          u.tutorStatus !== 'rejected' &&
          u.email !== cleanEmail &&
          Array.isArray(u.departments) &&
          u.departments.includes(dept)
      ).length;
      if (deptFullTutors >= 3) {
        assignedTier = 'partial';
        bankFullFallback = true;
        break;
      }
    }
  }

  // Real logged-in user docs have Firebase Auth UIDs (not legacy staff_/stu_ placeholders)
  const existingRealDoc = usersSnap.docs.find(
    (d) =>
      (d.data().email || '').toLowerCase() === cleanEmail &&
      !d.id.startsWith('staff_') &&
      !d.id.startsWith('stu_')
  );
  const existingInvite = allInvites.find((inv) => inv.email.toLowerCase() === cleanEmail);

  const memberId = String(
    existingRealDoc?.data()?.memberId ||
      existingInvite?.memberId ||
      `SIFL-${Math.floor(100000 + Math.random() * 900000)}`
  ).slice(0, 40);

  const tutorCode = grantTutor
    ? String(existingRealDoc?.data()?.tutorCode || existingInvite?.tutorCode || generateTutorCode(assignedTier))
    : undefined;

  const tutorFields = grantTutor
    ? {
        tutorStatus: assignedTier === 'partial' ? ('partial' as const) : ('approved' as const),
        tutorTier: assignedTier,
        tutorCode,
      }
    : {
        tutorStatus: 'none' as const,
        tutorCode: '',
      };

  let targetUid = cleanEmail;
  let awaitingFirstLogin = false;

  if (existingRealDoc) {
    targetUid = existingRealDoc.id;
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        name: cleanName,
        phone: cleanPhone,
        role: params.role,
        isTutor: grantTutor,
        departments: params.departments,
        ...tutorFields,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
    }

    if (params.role === 'partner_admin') {
      try {
        await setDoc(doc(db, 'admins', targetUid), {
          uid: targetUid,
          email: cleanEmail,
          name: cleanName,
          role: 'partner_admin',
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `admins/${targetUid}`);
      }
    }
  } else {
    // Person hasn't logged in yet -> create/update pre-login StaffInvite keyed by email
    awaitingFirstLogin = true;
    const invitePayload: Record<string, unknown> = {
      memberId,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      role: params.role,
      isTutor: grantTutor,
      departments: params.departments,
      ...tutorFields,
      updatedAt: serverTimestamp(),
    };
    if (params.createdByUid) {
      invitePayload.createdBy = params.createdByUid;
    }

    try {
      if (existingInvite) {
        await updateDoc(doc(db, 'staffInvites', cleanEmail), invitePayload);
      } else {
        await setDoc(doc(db, 'staffInvites', cleanEmail), {
          ...invitePayload,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `staffInvites/${cleanEmail}`);
    }
  }

  const roleLabel =
    params.role === 'partner_admin' && grantTutor
      ? 'Partner Admin & Tutor'
      : params.role === 'partner_admin'
      ? 'Partner Admin'
      : bankFullFallback
      ? 'Partial Tutor (Practice Questions Only)'
      : 'Department Tutor';

  try {
    if (grantTutor && tutorCode) {
      await addDoc(collection(db, 'notifications'), {
        ...(existingRealDoc ? { recipientUid: targetUid } : {}),
        recipientEmail: cleanEmail,
        title: bankFullFallback
          ? 'Welcome to SIFL — Partial Tutor Access Granted'
          : 'Welcome to SIFL Faculty! Tutor Code Issued',
        message: bankFullFallback
          ? `Welcome ${cleanName}! The 3-tutor bank in ${params.departments.join(', ')} is currently full, so you have been granted Partial Tutor access (Code: ${tutorCode}). You can set and publish Practice Questions.`
          : `Welcome to SIFL Faculty, ${cleanName}! Your Tutor account for ${params.departments.join(', ')} is active. Your official Tutor Code is: ${tutorCode}.`,
        type: 'tutor_approved',
        read: false,
        createdAt: serverTimestamp(),
      });
    }

    await addDoc(collection(db, 'notifications'), {
      recipientEmail: PRIMARY_ADMIN_EMAIL,
      title: `Staff Added: ${roleLabel}`,
      message: `${cleanName} (${cleanEmail}) assigned as ${roleLabel} to ${params.departments.join(', ')}.`,
      type: 'admin_audit',
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'notifications');
  }

  await notifyEmail(
    PRIMARY_ADMIN_EMAIL,
    `[SIFL] Staff Role Assigned: ${cleanName}`,
    `<p>${cleanName} (${cleanEmail}) was added as <strong>${roleLabel}</strong> for ${params.departments.join(', ')}.</p>`
  );

  return {
    uid: targetUid,
    memberId,
    tutorCode,
    tutorTier: assignedTier,
    bankFullFallback,
    awaitingFirstLogin,
  };
}

export async function removeStaffRole(params: {
  targetUser?: UserProfile;
  invite?: StaffInviteItem;
  removeMode: 'tutor' | 'admin' | 'all';
}) {
  const { targetUser, invite, removeMode } = params;

  if (invite) {
    const cleanEmail = invite.email.toLowerCase();
    try {
      const shouldDeleteInvite =
        removeMode === 'all' ||
        (removeMode === 'admin' && !invite.isTutor) ||
        (removeMode === 'tutor' && invite.role === 'tutor');

      if (shouldDeleteInvite) {
        await deleteDoc(doc(db, 'staffInvites', invite.id));
      } else if (removeMode === 'tutor') {
        await updateDoc(doc(db, 'staffInvites', invite.id), {
          isTutor: false,
          tutorStatus: 'none',
          tutorCode: '',
          updatedAt: serverTimestamp(),
        });
      } else if (removeMode === 'admin') {
        await updateDoc(doc(db, 'staffInvites', invite.id), {
          role: 'tutor',
          isTutor: true,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `staffInvites/${cleanEmail}`);
    }
    return;
  }

  if (!targetUser) return;
  const cleanEmail = (targetUser.email || '').toLowerCase();
  if (cleanEmail === PRIMARY_ADMIN_EMAIL || targetUser.role === 'primary_admin') {
    throw new Error('The Primary Admin account cannot be removed.');
  }

  const isLegacyPlaceholder = targetUser.uid.startsWith('staff_');

  try {
    const removingAdmin = removeMode === 'admin' || removeMode === 'all';
    const removingTutor = removeMode === 'tutor' || removeMode === 'all';

    if (removingAdmin) {
      try {
        await deleteDoc(doc(db, 'admins', targetUser.uid));
      } catch {
        // Admin registry doc might not exist if legacy/already deleted
      }
    }

    if (isLegacyPlaceholder && removeMode === 'all') {
      await deleteDoc(doc(db, 'users', targetUser.uid));
      return;
    }

    const keepAdmin = targetUser.role === 'partner_admin' && !removingAdmin;
    const keepTutor = Boolean(targetUser.isTutor || targetUser.role === 'tutor') && !removingTutor;

    const nextRole: UserRole = keepAdmin ? 'partner_admin' : keepTutor ? 'tutor' : 'student';

    const updates: Record<string, unknown> = {
      role: nextRole,
      isTutor: keepTutor,
      updatedAt: serverTimestamp(),
    };

    if (removingTutor) {
      updates.tutorStatus = 'none';
      updates.tutorCode = '';
    }

    await updateDoc(doc(db, 'users', targetUser.uid), updates);

    await addDoc(collection(db, 'notifications'), {
      recipientUid: targetUser.uid,
      recipientEmail: cleanEmail,
      title: removingAdmin && removingTutor
        ? 'Staff Roles Updated'
        : removingAdmin
          ? 'Partner Admin Access Removed'
          : 'Tutor Access Removed',
      message:
        nextRole === 'student'
          ? `Hello ${targetUser.name}, your staff permissions on SIFL have been removed. Your account remains active as a Student.`
          : `Hello ${targetUser.name}, your SIFL permissions were updated (Current role: ${nextRole === 'partner_admin' ? 'Partner Admin' : 'Department Tutor'}).`,
      type: 'admin_audit',
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUser.uid}`);
  }
}

export async function approveOrPromoteTutor(params: {
  targetUser: UserProfile;
  departments?: DepartmentName[];
  forcePartial?: boolean;
}): Promise<{ tutorCode: string; tutorTier: TutorTier; bankFullFallback: boolean }> {
  const { targetUser } = params;
  const depts = params.departments?.length ? params.departments : targetUser.departments;

  let usersSnap;
  try {
    usersSnap = await getDocs(collection(db, 'users'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }

  const allUsers = usersSnap.docs.map((d) => d.data() as UserProfile);
  let assignedTier: TutorTier = params.forcePartial ? 'partial' : 'full';
  let bankFullFallback = Boolean(params.forcePartial);

  if (!params.forcePartial) {
    for (const dept of depts) {
      const fullCount = allUsers.filter(
        (u) =>
          u.uid !== targetUser.uid &&
          (u.role === 'tutor' || u.isTutor === true) &&
          u.tutorTier !== 'partial' &&
          u.tutorStatus !== 'rejected' &&
          Array.isArray(u.departments) &&
          u.departments.includes(dept)
      ).length;
      if (fullCount >= 3) {
        assignedTier = 'partial';
        bankFullFallback = true;
        break;
      }
    }
  }

  const tutorCode = generateTutorCode(assignedTier);
  const nextRole: UserRole =
    targetUser.role === 'partner_admin' || targetUser.role === 'primary_admin'
      ? targetUser.role
      : 'tutor';

  try {
    await updateDoc(doc(db, 'users', targetUser.uid), {
      role: nextRole,
      isTutor: true,
      departments: depts,
      tutorStatus: assignedTier === 'partial' ? 'partial' : 'approved',
      tutorTier: assignedTier,
      tutorCode,
      updatedAt: serverTimestamp(),
    });

    await addDoc(collection(db, 'notifications'), {
      recipientUid: targetUser.uid,
      recipientEmail: targetUser.email.toLowerCase(),
      title: bankFullFallback
        ? 'Welcome to SIFL — Partial Tutor Activated'
        : 'Welcome to SIFL Faculty! Your Tutor Code Is Ready',
      message: bankFullFallback
        ? `Hello ${targetUser.name}, welcome to SIFL! Because the full tutor bank (3 per department) for ${depts.join(', ')} is currently full, you have been approved as a Partial Tutor. Your Tutor Code is ${tutorCode}. You can upload Practice Questions anytime.`
        : `Welcome to SIFL Faculty, ${targetUser.name}! Your Tutor application for ${depts.join(', ')} has been approved. Your official Tutor Code is: ${tutorCode}.`,
      type: 'tutor_approved',
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUser.uid}`);
  }

  return { tutorCode, tutorTier: assignedTier, bankFullFallback };
}

export async function rejectTutorApplication(targetUser: UserProfile) {
  try {
    await updateDoc(doc(db, 'users', targetUser.uid), {
      role: 'student',
      isTutor: false,
      tutorStatus: 'rejected',
      updatedAt: serverTimestamp(),
    });
    await addDoc(collection(db, 'notifications'), {
      recipientUid: targetUser.uid,
      recipientEmail: targetUser.email.toLowerCase(),
      title: 'Tutor Application Update',
      message: `Hello ${targetUser.name}, your tutor application was not approved at this time. Your Student Portal access remains active.`,
      type: 'tutor_rejected',
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUser.uid}`);
  }
}

export async function markStudentStanding(params: {
  studentUid: string;
  disqualified?: boolean;
  isBestStudent?: boolean;
}) {
  const updates: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (typeof params.disqualified === 'boolean') updates.disqualified = params.disqualified;
  if (typeof params.isBestStudent === 'boolean') updates.isBestStudent = params.isBestStudent;
  try {
    await updateDoc(doc(db, 'users', params.studentUid), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${params.studentUid}`);
  }
}

export async function updateStudentAdminLocks(params: {
  studentUid: string;
  profileCodeLocked?: boolean;
  regNumberLocked?: boolean;
  realJambScoreUnlocked?: boolean;
}) {
  const updates: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (typeof params.profileCodeLocked === 'boolean') updates.profileCodeLocked = params.profileCodeLocked;
  if (typeof params.regNumberLocked === 'boolean') updates.regNumberLocked = params.regNumberLocked;
  if (typeof params.realJambScoreUnlocked === 'boolean') updates.realJambScoreUnlocked = params.realJambScoreUnlocked;
  try {
    await updateDoc(doc(db, 'users', params.studentUid), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${params.studentUid}`);
  }
}

export async function toggleMockLock(isMockEnabled: boolean, adminEmail: string) {
  try {
    await setDoc(
      doc(db, 'config', 'global'),
      {
        isMockEnabled,
        updatedBy: adminEmail,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    await addDoc(collection(db, 'notifications'), {
      recipientEmail: PRIMARY_ADMIN_EMAIL,
      title: `Mock CBT ${isMockEnabled ? 'Unlocked' : 'Locked'}`,
      message: `SIFL Administration (${adminEmail}) set Mock CBT = ${isMockEnabled ? 'OPEN' : 'LOCKED'}.`,
      type: 'mock_lock',
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'config/global');
  }
}

export async function updateCmsConfig(fields: Partial<GlobalConfig>, adminEmail: string) {
  try {
    await setDoc(
      doc(db, 'config', 'global'),
      {
        ...fields,
        updatedBy: adminEmail,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'config/global');
  }
}

export async function trackReferralSignup(referralCode: string, newUserUid: string, newUserEmail: string) {
  const cleanCode = referralCode.trim().toUpperCase();
  if (!cleanCode) return { tracked: false, rewardGranted: false };

  try {
    const codeRef = doc(db, 'referralCodes', cleanCode);
    const codeSnap = await getDoc(codeRef);
    if (!codeSnap.exists()) return { tracked: false, rewardGranted: false };

    const data = codeSnap.data();
    const referrerUid = String(data.referrerUid || '');
    if (!referrerUid || referrerUid === newUserUid) {
      return { tracked: false, rewardGranted: false };
    }

    const nextCount = Number(data.referralCount || 0) + 1;
    const rewardGranted = nextCount % 3 === 0;

    await addDoc(collection(db, 'referrals'), {
      referrerUid,
      referralCode: cleanCode,
      referredEmail: newUserEmail.toLowerCase(),
      referredUid: newUserUid,
      rewardGranted,
      createdAt: serverTimestamp(),
    });

    await updateDoc(codeRef, {
      referralCount: nextCount,
      updatedAt: serverTimestamp(),
    });

    if (rewardGranted) {
      try {
        await addDoc(collection(db, 'notifications'), {
          recipientEmail: PRIMARY_ADMIN_EMAIL,
          title: '3-Friend Referral Milestone Reached',
          message: `Referrer ${referrerUid} reached ${nextCount} referrals with code ${cleanCode}.`,
          type: 'referral_reward',
          read: false,
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking
      }
    }

    return { tracked: true, rewardGranted, count: nextCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'referrals');
  }
}

export async function fetchOrCreatePrimaryAdminMockCode(adminEmail: string): Promise<string> {
  if (adminEmail.trim().toLowerCase() !== PRIMARY_ADMIN_EMAIL) {
    throw new Error('Only the Primary Admin can access the Master Admin Mock Code.');
  }
  const ref = doc(db, 'primaryAdminSettings', 'mockAccess');
  try {
    const snap = await getDoc(ref);
    if (snap.exists() && typeof snap.data()?.adminMockCode === 'string') {
      return snap.data().adminMockCode as string;
    }
    const newCode = `SIFL-ADM-${Math.floor(100000 + Math.random() * 900000)}`;
    await setDoc(ref, {
      adminMockCode: newCode,
      updatedBy: PRIMARY_ADMIN_EMAIL,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'primaryAdminSettings/mockAccess');
  }
}

export async function rotatePrimaryAdminMockCode(adminEmail: string): Promise<string> {
  if (adminEmail.trim().toLowerCase() !== PRIMARY_ADMIN_EMAIL) {
    throw new Error('Only the Primary Admin can rotate the Master Admin Mock Code.');
  }
  const ref = doc(db, 'primaryAdminSettings', 'mockAccess');
  const newCode = `SIFL-ADM-${Math.floor(100000 + Math.random() * 900000)}`;
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        adminMockCode: newCode,
        updatedBy: PRIMARY_ADMIN_EMAIL,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        adminMockCode: newCode,
        updatedBy: PRIMARY_ADMIN_EMAIL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return newCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'primaryAdminSettings/mockAccess');
  }
}

export async function resolveAccessCodeForMock(params: {
  codeInput: string;
  userEmail: string;
  userUid: string;
  isPrimaryAdmin: boolean;
  requestedDepartment?: DepartmentName;
}): Promise<{
  valid: boolean;
  resolvedDepartment?: DepartmentName;
  isAdminMasterCode?: boolean;
  codeRecord?: AccessCodeRecord;
  error?: string;
}> {
  const cleanCode = params.codeInput.trim().toUpperCase();
  const cleanEmail = params.userEmail.trim().toLowerCase();
  if (!cleanCode) {
    return { valid: false, error: 'Enter your Access Code to continue.' };
  }

  // Only the Primary Admin can unlock any department using the Primary Admin Master Access Code
  if (cleanCode.startsWith('SIFL-ADM-')) {
    if (!params.isPrimaryAdmin || cleanEmail !== PRIMARY_ADMIN_EMAIL) {
      return {
        valid: false,
        error: 'The Admin Master Access Code can only be used by the Primary Admin.',
      };
    }
    try {
      const snap = await withTimeout(
        getDoc(doc(db, 'primaryAdminSettings', 'mockAccess')),
        4500,
        'primaryAdminSettings lookup'
      );
      const storedCode = snap.exists() ? String(snap.data()?.adminMockCode || '').toUpperCase() : '';
      if (!storedCode || storedCode !== cleanCode) {
        return {
          valid: false,
          error: 'Primary Admin Access Code does not match the active Admin Master Code.',
        };
      }
      return {
        valid: true,
        isAdminMasterCode: true,
        resolvedDepartment: params.requestedDepartment || 'Science',
      };
    } catch (error) {
      if (
        isTransientFirestoreOfflineError(error) ||
        (error instanceof Error && error.message.includes('timed out'))
      ) {
        return {
          valid: false,
          error: 'Network connection is slow or offline while checking the Admin Master Code. Please retry.',
        };
      }
      handleFirestoreError(error, OperationType.GET, 'primaryAdminSettings/mockAccess');
    }
  }

  try {
    const codeRef = doc(db, 'accessCodes', cleanCode);
    let snap;
    try {
      snap = await withTimeout(getDoc(codeRef), 4500, 'accessCode lookup');
    } catch (readErr) {
      const code = (readErr as { code?: string })?.code || '';
      const msg = readErr instanceof Error ? readErr.message : String(readErr);
      if (code === 'permission-denied' || msg.toLowerCase().includes('insufficient permissions')) {
        return {
          valid: false,
          error: 'Access denied: this access code is invalid or assigned to another student.',
        };
      }
      if (isTransientFirestoreOfflineError(readErr) || msg.includes('timed out')) {
        return {
          valid: false,
          error: 'Unable to reach SIFL servers to verify your access code. Check your internet connection and retry.',
        };
      }
      throw readErr;
    }

    if (!snap.exists()) {
      return {
        valid: false,
        error: 'Access code not found. Please check your code or contact SIFL Desk.',
      };
    }

    const data = { id: snap.id, ...snap.data() } as AccessCodeRecord;
    if (data.studentStatus === 'rejected') {
      return {
        valid: false,
        error: 'You rejected this access code. Request a fresh code from SIFL Administration.',
      };
    }
    if (!data.active || data.adminApproved === false) {
      return {
        valid: false,
        error:
          data.studentStatus === 'pending'
            ? 'Open your Student Dashboard and accept your Access Code, then await Admin approval.'
            : 'This access code is awaiting Admin approval in Student Lock & Console.',
      };
    }

    // Strict ownership enforcement for non-Primary-Admin accounts
    if (
      !params.isPrimaryAdmin &&
      data.studentEmail &&
      data.studentEmail.toLowerCase() !== cleanEmail
    ) {
      return {
        valid: false,
        error: 'This access code is assigned to another student email.',
      };
    }

    // Strictly lock department to the access code's own department (no cross-department bypass)
    try {
      await updateDoc(codeRef, {
        studentUid: data.studentUid || params.userUid,
        usedCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Non-fatal if studentUid/usedCount update is skipped during admin preview
    }

    return {
      valid: true,
      isAdminMasterCode: false,
      resolvedDepartment: data.department,
      codeRecord: data,
    };
  } catch (error) {
    if (
      isTransientFirestoreOfflineError(error) ||
      (error instanceof Error && error.message.includes('timed out'))
    ) {
      return {
        valid: false,
        error: 'Network timeout while verifying your access code. Please try again.',
      };
    }
    handleFirestoreError(error, OperationType.GET, `accessCodes/${cleanCode}`);
  }
}

export async function saveMockAttemptAndParentReport(params: {
  user: UserProfile;
  department: DepartmentName;
  mockNumber: number;
  accessCodeUsed: string;
  score: number;
  totalQuestions: number;
  subjectScores: Record<string, { correct: number; total: number }>;
  tabSwitches: number;
  autoSubmitted: boolean;
}) {
  try {
    const attemptRef = await addDoc(collection(db, 'mockAttempts'), {
      userId: params.user.uid,
      studentName: params.user.name,
      department: params.department,
      mockNumber: params.mockNumber,
      accessCodeUsed: params.accessCodeUsed,
      score: params.score,
      totalQuestions: params.totalQuestions,
      subjectScores: params.subjectScores,
      tabSwitches: params.tabSwitches,
      autoSubmitted: params.autoSubmitted,
      createdAt: serverTimestamp(),
    });

    await updateDoc(doc(db, 'users', params.user.uid), {
      completedMocks: arrayUnion(params.mockNumber),
      updatedAt: serverTimestamp(),
    });

    const dateStr = new Date().toISOString().split('T')[0];
    if (params.user.phone && params.accessCodeUsed) {
      const repKey = buildParentReportKey(params.user.phone, params.accessCodeUsed);
      const repRef = doc(db, 'parentReports', repKey);
      const repSnap = await getDoc(repRef);
      const prevScores = repSnap.exists() && Array.isArray(repSnap.data().recentScores)
        ? repSnap.data().recentScores
        : [];
      const updatedScores = [
        ...prevScores,
        {
          date: `${dateStr} (M${params.mockNumber})`,
          score: params.score,
          department: params.department,
          mockNumber: params.mockNumber,
        },
      ].slice(-25);

      await setDoc(
        repRef,
        {
          studentFirstName: params.user.name.split(' ')[0],
          departments: params.user.departments,
          attendanceCount: (params.user.attendanceCount || 0) + 1,
          practiceCount: (params.user.practiceCount || 0) + 1,
          recentScores: updatedScores,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }

    await addDoc(collection(db, 'notifications'), {
      recipientEmail: PRIMARY_ADMIN_EMAIL,
      title: `Mock #${params.mockNumber} Completed: ${params.user.name}`,
      message: `${params.department} Mock ${params.mockNumber} Score: ${params.score}/400 (Tab switches: ${params.tabSwitches}).`,
      type: 'mock_attempt',
      read: false,
      createdAt: serverTimestamp(),
    });

    return attemptRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'mockAttempts');
  }
}

export async function issueCertificate(params: {
  userId: string;
  studentName: string;
  department: DepartmentName;
  mockNumber: number;
  isBestStudent?: boolean;
  score: number;
  maxScore?: number;
}): Promise<CertificateRecord> {
  const certificateId = `SIFL-CERT-${Date.now().toString(36).toUpperCase()}`;
  const issuedDate = new Date().toISOString().split('T')[0];
  const record: Omit<CertificateRecord, 'id'> = {
    certificateId,
    userId: params.userId,
    studentName: params.studentName,
    department: params.department,
    mockNumber: params.mockNumber,
    isBestStudent: Boolean(params.isBestStudent),
    score: params.score,
    maxScore: params.maxScore || 400,
    issuedDate,
    signedBy: 'SIFL Administration · Senators Integrated Firm Limited',
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'certificates', certificateId), record);
    return { id: certificateId, ...record };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `certificates/${certificateId}`);
  }
}

export async function fetchParentReport(phone: string, accessCode: string): Promise<ParentReportData | null> {
  const repKey = buildParentReportKey(phone, accessCode);
  try {
    const snap = await getDoc(doc(db, 'parentReports', repKey));
    if (!snap.exists()) return null;
    return snap.data() as ParentReportData;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `parentReports/${repKey}`);
  }
}

export async function fetchStudentMockLeaderboard(department: DepartmentName): Promise<MockAttempt[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'mockAttempts'), where('department', '==', department), orderBy('score', 'desc'), limit(10))
    );
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as MockAttempt[];
  } catch {
    return [];
  }
}

export async function issuePendingSignupAccessCode(params: {
  uid: string;
  name: string;
  email: string;
  phone: string;
  primaryDepartment: PrimaryDepartmentName;
}): Promise<string> {
  const cleanEmail = params.email.trim().toLowerCase();
  const cleanPhone = normalizePhoneDigitsSafe(params.phone);
  const prefix = DEPT_PREFIX[params.primaryDepartment] || 'SCI';
  const code = `SIFL-${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

  try {
    await setDoc(doc(db, 'accessCodes', code), {
      code,
      department: params.primaryDepartment,
      studentName: params.name.trim().slice(0, 120) || 'SIFL Scholar',
      studentEmail: cleanEmail,
      studentPhone: cleanPhone,
      studentUid: params.uid,
      active: false,
      adminApproved: false,
      studentStatus: 'pending',
      resentCount: 0,
      usedCount: 0,
      createdBy: params.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (cleanPhone.length >= 10) {
      const repKey = buildParentReportKey(cleanPhone, code);
      await setDoc(
        doc(db, 'parentReports', repKey),
        {
          studentFirstName: (params.name || 'Scholar').trim().split(' ')[0],
          departments: [params.primaryDepartment, 'General'],
          attendanceCount: 1,
          practiceCount: 0,
          recentScores: [],
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ).catch(() => {});
    }

    await addDoc(collection(db, 'notifications'), {
      recipientEmail: PRIMARY_ADMIN_EMAIL,
      title: `New Member Joined: ${params.name.trim()}`,
      message: `${params.name.trim()} (${cleanEmail}, ${cleanPhone || 'No phone'}) registered in ${params.primaryDepartment} + General. Issued pending code ${code}.`,
      type: 'new_member',
      read: false,
      createdAt: serverTimestamp(),
    }).catch(() => {});

    return code;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `accessCodes/${code}`);
  }
}

export async function respondToAccessCode(params: {
  codeId: string;
  status: 'accepted' | 'rejected';
  studentName: string;
  studentEmail: string;
  department: DepartmentName;
}) {
  try {
    await updateDoc(doc(db, 'accessCodes', params.codeId), {
      studentStatus: params.status,
      updatedAt: serverTimestamp(),
    });

    await addDoc(collection(db, 'notifications'), {
      recipientEmail: PRIMARY_ADMIN_EMAIL,
      title:
        params.status === 'accepted'
          ? `Access Code Accepted: ${params.studentName}`
          : `Access Code Rejected: ${params.studentName}`,
      message:
        params.status === 'accepted'
          ? `${params.studentName} (${params.studentEmail}) accepted code ${params.codeId} (${params.department}). Approve it in Student Lock & Console.`
          : `${params.studentName} (${params.studentEmail}) rejected code ${params.codeId} (${params.department}). Re-send a fresh code from Admin Console.`,
      type: params.status === 'accepted' ? 'access_code_accepted' : 'access_code_rejected',
      read: false,
      createdAt: serverTimestamp(),
    }).catch(() => {});
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `accessCodes/${params.codeId}`);
  }
}

export async function approveStudentAccessCode(codeRecord: AccessCodeRecord) {
  try {
    await updateDoc(doc(db, 'accessCodes', codeRecord.code), {
      active: true,
      adminApproved: true,
      studentStatus: 'accepted',
      updatedAt: serverTimestamp(),
    });

    await addDoc(collection(db, 'notifications'), {
      ...(codeRecord.studentUid ? { recipientUid: codeRecord.studentUid } : {}),
      recipientEmail: codeRecord.studentEmail.toLowerCase(),
      title: 'Access Code Approved & Active',
      message: `Your ${codeRecord.department} Mock Access Code (${codeRecord.code}) has been approved by SIFL Administration and is ready for JAMB CBT Mock.`,
      type: 'access_code',
      read: false,
      createdAt: serverTimestamp(),
    }).catch(() => {});
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `accessCodes/${codeRecord.code}`);
  }
}

export async function resendStudentAccessCode(params: {
  student: UserProfile;
  previousCode?: AccessCodeRecord;
  adminUid: string;
}): Promise<string> {
  const primaries = extractPrimaryDepartments(params.student.departments);
  const dept: PrimaryDepartmentName = primaries[0] || 'Science';
  const prefix = DEPT_PREFIX[dept] || 'SCI';
  const freshCode = `SIFL-${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
  const nextCount = Number(params.previousCode?.resentCount || 0) + 1;
  const cleanEmail = params.student.email.trim().toLowerCase();
  const cleanPhone = normalizePhoneDigitsSafe(params.student.phone);

  try {
    const batch = writeBatch(db);
    if (params.previousCode?.code) {
      batch.delete(doc(db, 'accessCodes', params.previousCode.code));
    }
    batch.set(doc(db, 'accessCodes', freshCode), {
      code: freshCode,
      department: dept,
      studentName: params.student.name,
      studentEmail: cleanEmail,
      studentPhone: cleanPhone,
      studentUid: params.student.uid,
      active: false,
      adminApproved: false,
      studentStatus: 'pending',
      resentCount: nextCount,
      usedCount: 0,
      createdBy: params.adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(collection(db, 'notifications')), {
      recipientUid: params.student.uid,
      recipientEmail: cleanEmail,
      title: 'New Access Code Sent by Admin',
      message: `SIFL Administration issued a fresh ${dept} access code: ${freshCode}. Open your Student Dashboard to accept it.`,
      type: 'access_code',
      read: false,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
    return freshCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `accessCodes/${freshCode}`);
  }
}

export async function resolveStudentDepartments(
  uid: string,
  chosenPrimary: PrimaryDepartmentName
): Promise<DepartmentName[]> {
  const nextDepts = normalizeSinglePrimaryDepartments(chosenPrimary);
  try {
    await updateDoc(doc(db, 'users', uid), {
      departments: nextDepts,
      updatedAt: serverTimestamp(),
    });
    return nextDepts;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function adminRemoveExtraDepartments(params: {
  student: UserProfile;
  keepPrimary: PrimaryDepartmentName;
}): Promise<DepartmentName[]> {
  const nextDepts = normalizeSinglePrimaryDepartments(params.keepPrimary);
  try {
    await updateDoc(doc(db, 'users', params.student.uid), {
      departments: nextDepts,
      jambSubjects: [],
      subjectComboLocked: false,
      updatedAt: serverTimestamp(),
    });
    await addDoc(collection(db, 'notifications'), {
      recipientUid: params.student.uid,
      recipientEmail: params.student.email.toLowerCase(),
      title: 'Department Standardized by Admin',
      message: `Your account has been standardized to strictly ${params.keepPrimary} + General. Please re-select your JAMB subject combination on your dashboard.`,
      type: 'admin_audit',
      read: false,
      createdAt: serverTimestamp(),
    }).catch(() => {});
    return nextDepts;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${params.student.uid}`);
  }
}

export async function adminResetStudentJambCombo(student: UserProfile) {
  try {
    await updateDoc(doc(db, 'users', student.uid), {
      jambSubjects: [],
      subjectComboLocked: false,
      updatedAt: serverTimestamp(),
    });
    await addDoc(collection(db, 'notifications'), {
      recipientUid: student.uid,
      recipientEmail: student.email.toLowerCase(),
      title: 'JAMB Subject Combination Reset',
      message: 'SIFL Administration unlocked your JAMB Subject Combination so you can choose your 3 electives again on your Student Dashboard.',
      type: 'admin_audit',
      read: false,
      createdAt: serverTimestamp(),
    }).catch(() => {});
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${student.uid}`);
  }
}

export interface IntegrityIssue {
  id: string;
  kind:
    | 'legacy_user_doc'
    | 'multi_department_student'
    | 'missing_phone_student'
    | 'orphan_access_code'
    | 'orphan_mock_attempt'
    | 'orphan_phone_registry';
  label: string;
  detail: string;
  targetCollection: 'users' | 'accessCodes' | 'mockAttempts' | 'phoneRegistry';
  docId: string;
}

export async function auditParticipantIntegrity(): Promise<{
  realStudentsCount: number;
  realStaffCount: number;
  issues: IntegrityIssue[];
  missingGeneralUids: string[];
}> {
  try {
    const [usersSnap, codesSnap, attemptsSnap, phoneSnap] = await Promise.all([
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'accessCodes')),
      getDocs(collection(db, 'mockAttempts')),
      getDocs(collection(db, 'phoneRegistry')),
    ]);

    const realUserIds = new Set<string>();
    const realUserEmails = new Set<string>();
    let realStudentsCount = 0;
    let realStaffCount = 0;
    const issues: IntegrityIssue[] = [];
    const missingGeneralUids: string[] = [];

    usersSnap.forEach((d) => {
      const data = d.data() as UserProfile;
      const isLegacy = d.id.startsWith('stu_') || d.id.startsWith('staff_');
      if (isLegacy) {
        issues.push({
          id: `legacy:${d.id}`,
          kind: 'legacy_user_doc',
          label: `Legacy placeholder record: ${data.name || d.id}`,
          detail: `${data.email || 'No email'} · Doc ID "${d.id}" has no Firebase Auth UID.`,
          targetCollection: 'users',
          docId: d.id,
        });
        return;
      }

      realUserIds.add(d.id);
      if (data.email) realUserEmails.add(data.email.toLowerCase());

      if (data.role === 'student') {
        realStudentsCount += 1;
        const primaries = extractPrimaryDepartments(data.departments);
        if (primaries.length > 1) {
          issues.push({
            id: `multidept:${d.id}`,
            kind: 'multi_department_student',
            label: `Multiple primary departments: ${data.name}`,
            detail: `Enrolled in ${primaries.join(', ')}. Must choose 1 primary department + General.`,
            targetCollection: 'users',
            docId: d.id,
          });
        }
        const digits = normalizePhoneDigitsSafe(data.phone);
        if (digits.length < 10) {
          issues.push({
            id: `nophone:${d.id}`,
            kind: 'missing_phone_student',
            label: `Missing valid phone: ${data.name}`,
            detail: `${data.email} has invalid/missing compulsory phone number (${data.phone || 'empty'}).`,
            targetCollection: 'users',
            docId: d.id,
          });
        }
      } else {
        realStaffCount += 1;
      }

      if (data.role !== 'primary_admin' && (!Array.isArray(data.departments) || !data.departments.includes('General'))) {
        missingGeneralUids.push(d.id);
      }
    });

    codesSnap.forEach((d) => {
      const data = d.data() as AccessCodeRecord;
      const uid = String(data.studentUid || '');
      const email = String(data.studentEmail || '').toLowerCase();
      const matched = (uid && realUserIds.has(uid)) || (email && realUserEmails.has(email));
      if (!matched) {
        issues.push({
          id: `orphcode:${d.id}`,
          kind: 'orphan_access_code',
          label: `Orphaned Access Code: ${data.code}`,
          detail: `Assigned to ${data.studentName || 'Unknown'} (${email || 'no email'}) who does not exist in Firestore users.`,
          targetCollection: 'accessCodes',
          docId: d.id,
        });
      }
    });

    attemptsSnap.forEach((d) => {
      const data = d.data() as MockAttempt;
      if (!data.userId || !realUserIds.has(data.userId)) {
        issues.push({
          id: `orphatt:${d.id}`,
          kind: 'orphan_mock_attempt',
          label: `Orphaned Mock Log: ${data.studentName || 'Unknown'}`,
          detail: `Mock #${data.mockNumber || '?'} (${data.score}/400) references deleted/missing user ${data.userId || 'none'}.`,
          targetCollection: 'mockAttempts',
          docId: d.id,
        });
      }
    });

    phoneSnap.forEach((d) => {
      const data = d.data() as { uid?: string; email?: string; phone?: string };
      if (!data.uid || !realUserIds.has(data.uid)) {
        issues.push({
          id: `orphphone:${d.id}`,
          kind: 'orphan_phone_registry',
          label: `Orphaned Phone Lock: ${d.id}`,
          detail: `Phone slot owned by missing user ${data.email || data.uid || 'unknown'}.`,
          targetCollection: 'phoneRegistry',
          docId: d.id,
        });
      }
    });

    return { realStudentsCount, realStaffCount, issues, missingGeneralUids };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'audit_participants');
  }
}

export async function cleanupIntegrityIssue(issue: IntegrityIssue) {
  try {
    await deleteDoc(doc(db, issue.targetCollection, issue.docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${issue.targetCollection}/${issue.docId}`);
  }
}

export async function syncAllMembersGeneralDepartment(): Promise<number> {
  try {
    const snap = await getDocs(collection(db, 'users'));
    const batch = writeBatch(db);
    let updated = 0;
    snap.forEach((d) => {
      if (d.id.startsWith('stu_') || d.id.startsWith('staff_')) return;
      const data = d.data() as UserProfile;
      const cur = Array.isArray(data.departments) ? data.departments : [];
      if (!cur.includes('General')) {
        batch.update(d.ref, {
          departments: appendGeneralDepartment(cur),
          updatedAt: serverTimestamp(),
        });
        updated += 1;
      }
    });
    if (updated > 0) {
      await batch.commit();
    }
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'users_sync_general');
  }
}

