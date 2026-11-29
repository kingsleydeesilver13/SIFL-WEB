import * as admin from 'firebase-admin';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as nodemailer from 'nodemailer';

admin.initializeApp();
const db = admin.firestore();

const PRIMARY_ADMIN_EMAIL = process.env.PRIMARY_ADMIN_EMAIL || 'kingsleydeesilver@gmail.com';
const DEPT_PREFIX: Record<string, string> = {
  Science: 'SCI',
  Art: 'ART',
  Commercial: 'COM',
  General: 'GEN',
};

function assertPrimaryAdmin(auth: { token?: admin.auth.DecodedIdToken } | undefined) {
  if (!auth?.token?.email || auth.token.email !== PRIMARY_ADMIN_EMAIL) {
    throw new HttpsError('permission-denied', 'Only Primary Admin may perform this operation.');
  }
}

async function assertAdminOrPrimary(auth: { uid: string; token?: admin.auth.DecodedIdToken } | undefined) {
  if (!auth) throw new HttpsError('unauthenticated', 'Authentication required.');
  if (auth.token?.email === PRIMARY_ADMIN_EMAIL) return;
  const adminDoc = await db.collection('admins').doc(auth.uid).get();
  if (!adminDoc.exists) {
    throw new HttpsError('permission-denied', 'Admin privileges required.');
  }
}

async function dispatchEmail(to: string, subject: string, html: string) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    return { delivered: false, reason: 'SMTP not configured; logged in Firestore notifications.' };
  }
  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: { user, pass },
  });
  await transporter.sendMail({
    from: `"SIFL Portal" <${user}>`,
    to,
    subject,
    html,
  });
  return { delivered: true };
}

export async function enforceLimitsHelper(
  role: string,
  departments: string[] = [],
  isTutor = false,
  targetEmail?: string
) {
  const emailLower = targetEmail?.trim().toLowerCase();
  if (role === 'primary_admin') {
    const snap = await db.collection('users').where('role', '==', 'primary_admin').get();
    if (snap.size >= 1) {
      throw new HttpsError('failed-precondition', 'Only 1 Primary Admin is permitted.');
    }
  }
  if (role === 'partner_admin') {
    const snap = await db.collection('users').where('role', '==', 'partner_admin').get();
    const count = emailLower
      ? snap.docs.filter((d) => String(d.data().email || '').toLowerCase() !== emailLower).length
      : snap.size;
    if (count >= 5) {
      throw new HttpsError('failed-precondition', 'Hard limit reached: Maximum 5 Partner Admins allowed.');
    }
  }
  if (role === 'tutor' || isTutor) {
    for (const dept of departments) {
      const [byRole, byFlag] = await Promise.all([
        db.collection('users').where('role', '==', 'tutor').where('departments', 'array-contains', dept).get(),
        db.collection('users').where('isTutor', '==', true).where('departments', 'array-contains', dept).get(),
      ]);
      const uniqueTutorDocs = new Map<string, string>();
      for (const d of [...byRole.docs, ...byFlag.docs]) {
        const em = String(d.data().email || '').toLowerCase();
        if (!emailLower || em !== emailLower) {
          uniqueTutorDocs.set(d.id, em);
        }
      }
      if (uniqueTutorDocs.size >= 3) {
        throw new HttpsError(
          'failed-precondition',
          `Hard limit reached: Maximum 3 Tutors allowed in ${dept} department.`
        );
      }
    }
  }
}

export const enforceLimits = onCall(async (request) => {
  assertPrimaryAdmin(request.auth);
  const { role, departments, isTutor } = request.data as {
    role: string;
    departments?: string[];
    isTutor?: boolean;
  };
  await enforceLimitsHelper(role, departments || [], Boolean(isTutor));
  return { allowed: true };
});

export const createUserWithRole = onCall(async (request) => {
  assertPrimaryAdmin(request.auth);
  const { name, email, phone, role, isTutor, departments } = request.data as {
    name: string;
    email: string;
    phone: string;
    role: 'partner_admin' | 'tutor' | 'student';
    isTutor?: boolean;
    departments: string[];
  };

  if (!name || !email || !role || !Array.isArray(departments) || departments.length === 0) {
    throw new HttpsError('invalid-argument', 'Missing required user fields.');
  }

  const grantTutor = role === 'tutor' || Boolean(isTutor);
  await enforceLimitsHelper(role, departments, grantTutor, email);

  let userRecord: admin.auth.UserRecord;
  try {
    userRecord = await admin.auth().getUserByEmail(email);
  } catch {
    userRecord = await admin.auth().createUser({
      email,
      displayName: name,
      emailVerified: true,
    });
  }

  await admin.auth().setCustomUserClaims(userRecord.uid, { role, isTutor: grantTutor, departments });

  const memberId = `SIFL-${Math.floor(100000 + Math.random() * 900000)}`;
  const refCode = `SIFL-REF-${name.replace(/[^a-zA-Z]/g, '').slice(0, 4).toUpperCase() || 'USER'}${Math.floor(100 + Math.random() * 900)}`;

  await db.collection('users').doc(userRecord.uid).set(
    {
      uid: userRecord.uid,
      memberId,
      name,
      email: email.toLowerCase(),
      phone: phone || '',
      role,
      isTutor: grantTutor,
      departments,
      referralCode: refCode,
      bonusMocks: 0,
      attendanceCount: 0,
      practiceCount: 0,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  if (role === 'partner_admin') {
    await db.collection('admins').doc(userRecord.uid).set({
      uid: userRecord.uid,
      email: email.toLowerCase(),
      name,
      role: 'partner_admin',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }

  await dispatchEmail(
    PRIMARY_ADMIN_EMAIL,
    `[SIFL] New ${role} created: ${name}`,
    `<p>Account created for <strong>${name}</strong> (${email}) with role <strong>${role}${grantTutor && role === 'partner_admin' ? ' + tutor' : ''}</strong> in [${departments.join(', ')}].</p>`
  );

  return { uid: userRecord.uid, memberId, role, isTutor: grantTutor, departments };
});

export const generateAccessCode = onCall(async (request) => {
  await assertAdminOrPrimary(request.auth);
  const { name, email, phone, departments, studentUid } = request.data as {
    name: string;
    email: string;
    phone: string;
    departments: string[];
    studentUid?: string;
  };

  if (!name || !email || !Array.isArray(departments) || departments.length === 0) {
    throw new HttpsError('invalid-argument', 'Name, email, and at least one department are required.');
  }

  const generatedCodes: Array<{ department: string; code: string }> = [];
  const batch = db.batch();

  for (const dept of departments) {
    const prefix = DEPT_PREFIX[dept] || 'GEN';
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const code = `SIFL-${prefix}-${randomNum}`;
    const docRef = db.collection('accessCodes').doc(code);
    batch.set(docRef, {
      code,
      department: dept,
      studentName: name,
      studentEmail: email.toLowerCase(),
      studentPhone: phone || '',
      studentUid: studentUid || '',
      active: true,
      usedCount: 0,
      createdBy: request.auth?.uid || 'system',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    generatedCodes.push({ department: dept, code });
  }

  const notifRef = db.collection('notifications').doc();
  batch.set(notifRef, {
    recipientUid: studentUid || '',
    recipientEmail: email.toLowerCase(),
    title: 'Department Mock Access Code Issued',
    message: `Your SIFL Mock Access Code(s): ${generatedCodes.map((c) => `${c.department}: ${c.code}`).join(' | ')}`,
    type: 'access_code',
    read: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  await batch.commit();

  const summary = generatedCodes.map((c) => `${c.department}: ${c.code}`).join(', ');
  await dispatchEmail(
    email,
    'Your SIFL Mock Exam Access Code',
    `<p>Hello ${name},</p><p>Your department access code(s): <strong>${summary}</strong></p>`
  );
  await dispatchEmail(
    PRIMARY_ADMIN_EMAIL,
    `[SIFL Action] Access Code Generated for ${name}`,
    `<p>Codes generated for ${name} (${email}, ${phone}): <strong>${summary}</strong></p>`
  );

  return { codes: generatedCodes };
});

export const sendNotificationToStudent = onCall(async (request) => {
  await assertAdminOrPrimary(request.auth);
  const { recipientUid, recipientEmail, title, message, type } = request.data as {
    recipientUid?: string;
    recipientEmail: string;
    title: string;
    message: string;
    type?: string;
  };
  const ref = await db.collection('notifications').add({
    recipientUid: recipientUid || '',
    recipientEmail: recipientEmail.toLowerCase(),
    title,
    message,
    type: type || 'info',
    read: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  return { notificationId: ref.id };
});

export const sendEmailToPrimaryAdmin = onCall(async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Auth required.');
  const { subject, message } = request.data as { subject: string; message: string };
  const result = await dispatchEmail(PRIMARY_ADMIN_EMAIL, `[SIFL Alert] ${subject}`, `<p>${message}</p>`);
  return result;
});

export const searchUserAcrossDepartments = onCall(async (request) => {
  await assertAdminOrPrimary(request.auth);
  const { query } = request.data as { query: string };
  const q = (query || '').trim().toLowerCase();
  if (!q) return { results: [] };

  const usersSnap = await db.collection('users').limit(300).get();
  const codesSnap = await db.collection('accessCodes').limit(500).get();
  const codesByEmail = new Map<string, string[]>();

  codesSnap.forEach((docSnap) => {
    const d = docSnap.data();
    const em = String(d.studentEmail || '').toLowerCase();
    const existing = codesByEmail.get(em) || [];
    existing.push(String(d.code));
    codesByEmail.set(em, existing);
  });

  const results: Array<Record<string, unknown>> = [];
  usersSnap.forEach((docSnap) => {
    const u = docSnap.data();
    const haystack = `${u.name || ''} ${u.email || ''} ${u.phone || ''} ${u.memberId || ''}`.toLowerCase();
    if (haystack.includes(q)) {
      results.push({
        uid: docSnap.id,
        memberId: u.memberId || docSnap.id,
        name: u.name,
        phone: u.phone || '',
        email: u.email,
        role: u.role,
        departments: u.departments || [],
        accessCodes: codesByEmail.get(String(u.email || '').toLowerCase()) || [],
      });
    }
  });

  return { results };
});

export const toggleMockLock = onCall(async (request) => {
  assertPrimaryAdmin(request.auth);
  const { isMockEnabled } = request.data as { isMockEnabled: boolean };
  await db.collection('config').doc('global').set(
    {
      isMockEnabled: Boolean(isMockEnabled),
      updatedBy: request.auth?.token?.email || PRIMARY_ADMIN_EMAIL,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
  await dispatchEmail(
    PRIMARY_ADMIN_EMAIL,
    `[SIFL] Mock CBT ${isMockEnabled ? 'UNLOCKED' : 'LOCKED'}`,
    `<p>Mock exam portal is now <strong>${isMockEnabled ? 'OPEN' : 'LOCKED'}</strong>.</p>`
  );
  return { isMockEnabled: Boolean(isMockEnabled) };
});

export const generateReferralCode = onCall(async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Auth required.');
  const uid = request.auth.uid;
  const userDoc = await db.collection('users').doc(uid).get();
  const name = userDoc.exists ? String(userDoc.data()?.name || 'SIFL') : 'SIFL';
  const clean = name.replace(/[^a-zA-Z]/g, '').slice(0, 4).toUpperCase() || 'KING';
  const code = `SIFL-REF-${clean}${Math.floor(100 + Math.random() * 900)}`;

  await db.collection('users').doc(uid).set({ referralCode: code }, { merge: true });
  await db.collection('referralCodes').doc(code).set({
    referrerUid: uid,
    code,
    referralCount: 0,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  return { referralCode: code };
});

export const trackReferral = onCall(async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Auth required.');
  const { referralCode, referredEmail } = request.data as {
    referralCode: string;
    referredEmail: string;
  };
  const codeDoc = await db.collection('referralCodes').doc(referralCode).get();
  if (!codeDoc.exists) {
    throw new HttpsError('not-found', 'Referral code not found.');
  }

  const referrerUid = String(codeDoc.data()?.referrerUid);
  if (referrerUid === request.auth.uid) {
    throw new HttpsError('invalid-argument', 'Cannot use your own referral code.');
  }

  const newCount = Number(codeDoc.data()?.referralCount || 0) + 1;
  const rewardGranted = newCount % 3 === 0;

  await db.collection('referrals').add({
    referrerUid,
    referralCode,
    referredEmail: referredEmail.toLowerCase(),
    referredUid: request.auth.uid,
    rewardGranted,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  await codeDoc.ref.update({
    referralCount: newCount,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  if (rewardGranted) {
    const bonusCode = `SIFL-GEN-${Math.floor(1000 + Math.random() * 9000)}`;
    const referrerDoc = await db.collection('users').doc(referrerUid).get();
    const rData = referrerDoc.data() || {};
    await referrerDoc.ref.update({
      bonusMocks: admin.firestore.FieldValue.increment(1),
    });
    await db.collection('accessCodes').doc(bonusCode).set({
      code: bonusCode,
      department: 'General',
      studentName: rData.name || 'SIFL Scholar',
      studentEmail: rData.email || '',
      studentPhone: rData.phone || '',
      studentUid: referrerUid,
      active: true,
      usedCount: 0,
      createdBy: 'referral-reward',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    await db.collection('notifications').add({
      recipientUid: referrerUid,
      recipientEmail: rData.email || '',
      title: 'Referral Milestone Unlocked (3 Friends)',
      message: `You earned 1 Free Extra Mock Access! Bonus code: ${bonusCode}`,
      type: 'referral_reward',
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }

  return { referralCount: newCount, rewardGranted };
});

export const generateCertificate = onCall(async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Auth required.');
  const { studentName, department, score, maxScore } = request.data as {
    studentName: string;
    department: string;
    score: number;
    maxScore?: number;
  };
  const certificateId = `SIFL-CERT-${Date.now().toString(36).toUpperCase()}`;
  const issuedDate = new Date().toISOString().split('T')[0];

  await db.collection('certificates').doc(certificateId).set({
    certificateId,
    userId: request.auth.uid,
    studentName,
    department,
    score,
    maxScore: maxScore || 400,
    issuedDate,
    signedBy: 'Babajide Kingsley Emkay (Primary Admin, SIFL)',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { certificateId, issuedDate };
});

export const parentCheck = onCall(async (request) => {
  const { phone, accessCode } = request.data as { phone: string; accessCode: string };
  if (!phone || !accessCode) {
    throw new HttpsError('invalid-argument', 'Phone number and access code are required.');
  }
  const cleanPhone = phone.replace(/\D/g, '');
  const codeDoc = await db.collection('accessCodes').doc(accessCode.trim().toUpperCase()).get();
  if (!codeDoc.exists) {
    throw new HttpsError('not-found', 'Invalid access code.');
  }
  const codeData = codeDoc.data()!;
  const storedPhone = String(codeData.studentPhone || '').replace(/\D/g, '');
  if (storedPhone && !storedPhone.endsWith(cleanPhone.slice(-10))) {
    throw new HttpsError('permission-denied', 'Phone number does not match this student record.');
  }

  const attemptsSnap = await db
    .collection('mockAttempts')
    .where('accessCodeUsed', '==', codeData.code)
    .orderBy('createdAt', 'desc')
    .limit(10)
    .get();

  const recentScores = attemptsSnap.docs.map((d) => ({
    date: d.data().createdAt?.toDate?.()?.toISOString()?.split('T')[0] || 'Recent',
    score: d.data().score,
    department: d.data().department,
  }));

  return {
    studentFirstName: String(codeData.studentName || '').split(' ')[0],
    department: codeData.department,
    recentScores,
  };
});
