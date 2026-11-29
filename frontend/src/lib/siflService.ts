import {
  addDoc,
  collection,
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
} from 'firebase/firestore';
import {
  DEFAULT_CONFIG,
  DEPARTMENTS_CONFIG,
  SEED_HOSTELS,
  SEED_KNOWLEDGE_BASE,
  SEED_MATERIALS,
  SEED_PRODUCTS,
  SEED_PROJECTS,
  SEED_QUESTIONS,
  SEED_SERVICES,
  SEED_VIRTUAL_CLASSES,
} from '../data/seedData';
import {
  db,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from './firebase';
import type {
  AccessCodeRecord,
  CertificateRecord,
  DepartmentName,
  GlobalConfig,
  HostelItem,
  KnowledgeBaseItem,
  MaterialItem,
  MockAttempt,
  ParentReportData,
  ProductItem,
  QuestionItem,
  SiflProject,
  SiflService,
  UserProfile,
  UserRole,
  VirtualClass,
} from '../types/sifl';

const DEPT_PREFIX: Record<DepartmentName, string> = {
  Science: 'SCI',
  Art: 'ART',
  Commercial: 'COM',
  General: 'GEN',
};

export function sanitizeId(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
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
    for (const pr of SEED_PROJECTS) {
      const { id, ...projectData } = pr;
      batch.set(doc(db, 'sifl_projects', id), {
        ...projectData,
        studentUid: adminUid,
        createdAt: serverTimestamp(),
      });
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
    const [servicesSnap, productsSnap, hostelsSnap, projectsSnap, kbSnap] = await Promise.all([
      getDocs(collection(db, 'sifl_services')),
      getDocs(collection(db, 'products')),
      getDocs(collection(db, 'hostels')),
      getDocs(query(collection(db, 'sifl_projects'), where('status', '==', 'approved'))),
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

    const projects = projectsSnap.empty
      ? SEED_PROJECTS
      : (projectsSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as SiflProject[]);

    const knowledgeBase = kbSnap.empty
      ? SEED_KNOWLEDGE_BASE
      : (kbSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as KnowledgeBaseItem[]);

    return { services, products, hostels, projects, knowledgeBase };
  } catch {
    return {
      services: SEED_SERVICES,
      products: SEED_PRODUCTS,
      hostels: SEED_HOSTELS,
      projects: SEED_PROJECTS,
      knowledgeBase: SEED_KNOWLEDGE_BASE,
    };
  }
}

export async function fetchQuestionsByDept(dept?: DepartmentName): Promise<QuestionItem[]> {
  try {
    const qRef = dept
      ? query(collection(db, 'questions'), where('department', 'in', [dept, 'General']))
      : collection(db, 'questions');
    const snap = await getDocs(qRef);
    if (snap.empty) {
      return dept
        ? SEED_QUESTIONS.filter((q) => q.department === dept || q.department === 'General')
        : SEED_QUESTIONS;
    }
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as QuestionItem[];
  } catch {
    return dept
      ? SEED_QUESTIONS.filter((q) => q.department === dept || q.department === 'General')
      : SEED_QUESTIONS;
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
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as MaterialItem[];
  } catch {
    return SEED_MATERIALS;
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
  const cleanPhone = params.phone.trim();
  const codes: Array<{ department: DepartmentName; code: string }> = [];

  try {
    // Find existing user by email if any
    let existingUid = '';
    const usersQuery = await getDocs(query(collection(db, 'users'), where('email', '==', cleanEmail), limit(1)));
    let memberId = `SIFL-${Math.floor(100000 + Math.random() * 900000)}`;

    if (!usersQuery.empty) {
      const existingDoc = usersQuery.docs[0];
      existingUid = existingDoc.id;
      memberId = String(existingDoc.data().memberId || memberId);
      const prevDepts = Array.isArray(existingDoc.data().departments) ? existingDoc.data().departments : [];
      const mergedDepts = Array.from(new Set([...prevDepts, ...params.departments])).slice(0, 4);
      await updateDoc(existingDoc.ref, {
        name: params.name.trim(),
        phone: cleanPhone,
        departments: mergedDepts,
        updatedAt: serverTimestamp(),
      });
    } else {
      existingUid = sanitizeId(`stu_${cleanEmail}`);
      const refCode = makeReferralCode(params.name);
      await setDoc(doc(db, 'users', existingUid), {
        uid: existingUid,
        memberId,
        name: params.name.trim(),
        email: cleanEmail,
        phone: cleanPhone,
        role: 'student',
        departments: params.departments,
        referralCode: refCode,
        bonusMocks: 0,
        attendanceCount: 1,
        practiceCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'referralCodes', refCode), {
        referrerUid: existingUid,
        code: refCode,
        referralCount: 0,
        updatedAt: serverTimestamp(),
      });
    }

    const batch = writeBatch(db);
    for (const dept of params.departments) {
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
        usedCount: 0,
        createdBy: params.createdByUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (cleanPhone) {
        const repKey = buildParentReportKey(cleanPhone, code);
        batch.set(doc(db, 'parentReports', repKey), {
          studentFirstName: params.name.trim().split(' ')[0],
          departments: params.departments,
          attendanceCount: 1,
          practiceCount: 0,
          recentScores: [],
          updatedAt: serverTimestamp(),
        });
      }

      codes.push({ department: dept, code });
    }

    const summary = codes.map((c) => `${c.department}: ${c.code}`).join(' | ');
    batch.set(doc(collection(db, 'notifications')), {
      recipientUid: existingUid,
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
    handleFirestoreError(error, OperationType.WRITE, 'accessCodes');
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
      const hay = `${u.memberId || ''} ${u.name || ''} ${u.email || ''} ${u.phone || ''} ${(u.departments || []).join(' ')} ${u.accessCodes.map((c) => c.code).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function enforceAndCreateStaffMember(params: {
  name: string;
  email: string;
  phone: string;
  role: Extract<UserRole, 'partner_admin' | 'tutor'>;
  isTutor?: boolean;
  departments: DepartmentName[];
}) {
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

  let usersSnap;
  try {
    usersSnap = await getDocs(collection(db, 'users'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }

  const allUsers = usersSnap.docs.map((d) => d.data() as UserProfile);

  if (params.role === 'partner_admin') {
    const partnerCount = allUsers.filter(
      (u) => u.role === 'partner_admin' && (u.email || '').toLowerCase() !== cleanEmail
    ).length;
    if (partnerCount >= 5) {
      throw new Error('Hard Limit Reached: Maximum 5 Partner Admins allowed on SIFL.');
    }
  }

  if (grantTutor) {
    for (const dept of params.departments) {
      const deptTutorCount = allUsers.filter(
        (u) =>
          (u.role === 'tutor' || u.isTutor === true) &&
          (u.email || '').toLowerCase() !== cleanEmail &&
          Array.isArray(u.departments) &&
          u.departments.includes(dept)
      ).length;
      if (deptTutorCount >= 3) {
        throw new Error(`Hard Limit Reached: Maximum 3 Tutors allowed in ${dept} department.`);
      }
    }
  }

  const existingDoc = usersSnap.docs.find((d) => (d.data().email || '').toLowerCase() === cleanEmail);
  const uid = existingDoc ? existingDoc.id : sanitizeId(`staff_${cleanEmail}`);
  const memberId = String(existingDoc?.data()?.memberId || `SIFL-${Math.floor(100000 + Math.random() * 900000)}`).slice(0, 40);

  try {
    if (existingDoc) {
      await updateDoc(doc(db, 'users', uid), {
        name: cleanName,
        phone: cleanPhone,
        role: params.role,
        isTutor: grantTutor,
        departments: params.departments,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', uid), {
        uid,
        memberId,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        role: params.role,
        isTutor: grantTutor,
        departments: params.departments,
        referralCode: makeReferralCode(cleanName, uid),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingDoc ? OperationType.UPDATE : OperationType.CREATE, `users/${uid}`);
  }

  if (params.role === 'partner_admin') {
    try {
      await setDoc(doc(db, 'admins', uid), {
        uid,
        email: cleanEmail,
        name: cleanName,
        role: 'partner_admin',
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `admins/${uid}`);
    }
  }

  const roleLabel =
    params.role === 'partner_admin' && grantTutor
      ? 'Partner Admin & Tutor'
      : params.role === 'partner_admin'
        ? 'Partner Admin'
        : 'Tutor';

  try {
    await addDoc(collection(db, 'notifications'), {
      recipientEmail: PRIMARY_ADMIN_EMAIL,
      title: `New ${roleLabel} Added`,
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

  return { uid, memberId };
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
      message: `Primary Admin set isMockEnabled = ${isMockEnabled}.`,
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
        // Admin Cloud Function handles cross-user bonus grant when deployed
      }
    }

    return { tracked: true, rewardGranted, count: nextCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'referrals');
  }
}

export async function validateAccessCodeForMock(codeInput: string, department: DepartmentName, userEmail: string, userUid: string): Promise<AccessCodeRecord | null> {
  const cleanCode = codeInput.trim().toUpperCase();
  if (!cleanCode) return null;
  try {
    const codeRef = doc(db, 'accessCodes', cleanCode);
    const snap = await getDoc(codeRef);
    if (!snap.exists()) return null;
    const data = { id: snap.id, ...snap.data() } as AccessCodeRecord;
    if (!data.active) return null;
    if (data.department !== department && data.department !== 'General') return null;

    await updateDoc(codeRef, {
      studentUid: data.studentUid || userUid,
      usedCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    return data;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `accessCodes/${cleanCode}`);
  }
}

export async function saveMockAttemptAndParentReport(params: {
  user: UserProfile;
  department: DepartmentName;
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
      accessCodeUsed: params.accessCodeUsed,
      score: params.score,
      totalQuestions: params.totalQuestions,
      subjectScores: params.subjectScores,
      tabSwitches: params.tabSwitches,
      autoSubmitted: params.autoSubmitted,
      createdAt: serverTimestamp(),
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
        { date: dateStr, score: params.score, department: params.department },
      ].slice(-12);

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
      title: `Mock Completed: ${params.user.name}`,
      message: `${params.department} Mock Score: ${params.score}/400 (Tab switches: ${params.tabSwitches}).`,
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
    score: params.score,
    maxScore: params.maxScore || 400,
    issuedDate,
    signedBy: 'Babajide Kingsley Emkay (Primary Admin, SIFL)',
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
