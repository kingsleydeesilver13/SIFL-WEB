import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isTransientFirestoreOfflineError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from '../lib/firebase';
import {
  appendGeneralDepartment,
  claimUniquePhoneNumber,
  extractPrimaryDepartments,
  fetchGlobalConfig,
  issuePendingSignupAccessCode,
  makeReferralCode,
  normalizePhoneDigits,
  normalizeSinglePrimaryDepartments,
  seedPlatformIfNeeded,
  trackReferralSignup,
} from '../lib/siflService';
import type {
  AccessCodeRecord,
  CartItem,
  DepartmentName,
  GlobalConfig,
  NotificationItem,
  PrimaryDepartmentName,
  StaffInviteItem,
  UserProfile,
} from '../types/sifl';

export interface PendingOnboardingUser {
  user: User;
  referralCode?: string;
}

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  pendingOnboarding: PendingOnboardingUser | null;
  accountNotice: string;
  clearAccountNotice: () => void;
  loading: boolean;
  globalConfig: GlobalConfig;
  notifications: NotificationItem[];
  accessCodes: AccessCodeRecord[];
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'quantity'>) => void;
  updateCartQty: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  signInWithGoogle: (referralCode?: string) => Promise<{ profile: UserProfile | null; needsOnboarding: boolean }>;
  completeOnboarding: (params: {
    choice: 'student' | 'tutor';
    departments: DepartmentName[];
    phone: string;
    name?: string;
    referralCode?: string;
  }) => Promise<UserProfile>;
  signInWithEmail: (email: string, password: string) => Promise<UserProfile | null>;
  signUpWithEmail: (params: {
    name: string;
    email: string;
    password: string;
    phone: string;
    departments: DepartmentName[];
    choice?: 'student' | 'tutor';
    referralCode?: string;
  }) => Promise<UserProfile>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [pendingOnboarding, setPendingOnboarding] = useState<PendingOnboardingUser | null>(null);
  const [accountNotice, setAccountNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const clearAccountNotice = () => setAccountNotice('');
  const [globalConfig, setGlobalConfig] = useState<GlobalConfig>({
    isMockEnabled: true,
    announcement: '',
    heroHeadline: '',
    heroSubheadline: '',
    aboutSummary: '',
  });
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [accessCodes, setAccessCodes] = useState<AccessCodeRecord[]>([]);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('sifl_cart_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('sifl_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const syncInFlightRef = useRef<Map<string, Promise<UserProfile | null>>>(new Map());
  const pendingExtraRef = useRef<{
    phone?: string;
    departments?: DepartmentName[];
    referralCode?: string;
    name?: string;
    choice?: 'student' | 'tutor';
  } | null>(null);

  // Listen to global config in real time
  useEffect(() => {
    fetchGlobalConfig().then(setGlobalConfig);
    const unsub = onSnapshot(
      doc(db, 'config', 'global'),
      (snap) => {
        if (snap.exists()) {
          setGlobalConfig(snap.data() as GlobalConfig);
        }
      },
      () => {
        // Fallback config already set
      }
    );
    return () => unsub();
  }, []);

  async function createUserProfileRecord(
    user: User,
    extra: {
      phone?: string;
      departments?: DepartmentName[];
      referralCode?: string;
      name?: string;
      choice?: 'student' | 'tutor';
      preRole?: UserProfile['role'];
      preDepts?: DepartmentName[];
      prePhone?: string;
      preName?: string;
      memberId?: string;
    }
  ): Promise<UserProfile> {
    const emailLower = (user.email || '').toLowerCase();
    const isPrimary = emailLower === PRIMARY_ADMIN_EMAIL;
    const userRef = doc(db, 'users', user.uid);
    const isApplyingTutor = !isPrimary && extra.choice === 'tutor' && (!extra.preRole || extra.preRole === 'student');

    const finalRole: UserProfile['role'] = isPrimary
      ? 'primary_admin'
      : extra.preRole && extra.preRole !== 'student'
      ? extra.preRole
      : 'student';

    const rawRequestedDepts =
      extra.departments?.length
        ? extra.departments
        : extra.preDepts?.length
        ? extra.preDepts
        : [];
    const extractedPrimaries = extractPrimaryDepartments(rawRequestedDepts);
    const primaryDept: PrimaryDepartmentName = extractedPrimaries[0] || 'Science';

    const finalDepts: DepartmentName[] = isPrimary
      ? ['Science', 'Art', 'Commercial', 'General']
      : normalizeSinglePrimaryDepartments(primaryDept);

    const finalName =
      extra.name?.trim() ||
      extra.preName ||
      user.displayName ||
      emailLower.split('@')[0] ||
      'SIFL Scholar';

    const rawPhone = extra.phone?.trim() || extra.prePhone || '';
    const finalPhone = isPrimary
      ? rawPhone || '07012385438'
      : normalizePhoneDigits(rawPhone);
    const memberId = extra.memberId || `SIFL-${Math.floor(100000 + Math.random() * 900000)}`;
    const refCode = makeReferralCode(finalName, user.uid);

    if (!isPrimary) {
      await claimUniquePhoneNumber({
        phone: finalPhone,
        uid: user.uid,
        email: emailLower,
      });
    }

    const newProfile: UserProfile = {
      uid: user.uid,
      memberId,
      name: finalName,
      email: emailLower,
      phone: finalPhone,
      role: finalRole,
      tutorStatus: isApplyingTutor ? 'pending' : 'none',
      departments: finalDepts,
      jambSubjects: [],
      subjectComboLocked: false,
      seenWhatsNewV2: true,
      referralCode: refCode,
      referredBy: extra.referralCode?.trim().toUpperCase() || '',
      bonusMocks: 0,
      attendanceCount: 1,
      practiceCount: 0,
      jambYear: 2027,
      completedMocks: [],
    };

    try {
      await setDoc(userRef, {
        ...newProfile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      if (!isPrimary) {
        await deleteDoc(doc(db, 'phoneRegistry', finalPhone)).catch(() => {});
      }
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    }

    try {
      const refDoc = doc(db, 'referralCodes', refCode);
      const refSnap = await getDoc(refDoc);
      if (!refSnap.exists()) {
        await setDoc(refDoc, {
          referrerUid: user.uid,
          code: refCode,
          referralCount: 0,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `referralCodes/${refCode}`);
    }

    if (isPrimary) {
      await seedPlatformIfNeeded(user.uid, emailLower);
    } else {
      // Immediately generate pending department Access Code & notify Primary Admin in real time
      await issuePendingSignupAccessCode({
        uid: user.uid,
        name: finalName,
        email: emailLower,
        phone: finalPhone,
        primaryDepartment: primaryDept,
      }).catch(() => {});
    }

    if (isApplyingTutor) {
      try {
        await addDoc(collection(db, 'notifications'), {
          recipientEmail: PRIMARY_ADMIN_EMAIL,
          title: `New Tutor Application: ${finalName}`,
          message: `${finalName} (${emailLower}) applied to tutor ${finalDepts.join(', ')}. Review & approve in Admin Console.`,
          type: 'tutor_application',
          read: false,
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking notification
      }
    }

    if (extra.referralCode) {
      try {
        await trackReferralSignup(extra.referralCode, user.uid, emailLower);
      } catch {
        // Non-fatal
      }
    }

    setPendingOnboarding(null);
    setProfile(newProfile);
    return newProfile;
  }

  async function claimStaffInviteIfPresent(
    user: User,
    existingUserProfile: UserProfile | null
  ): Promise<UserProfile | null> {
    const emailLower = (user.email || '').toLowerCase();
    if (!emailLower || !user.emailVerified) return null;

    let inviteSnap;
    try {
      inviteSnap = await getDoc(doc(db, 'staffInvites', emailLower));
    } catch {
      return null;
    }
    if (!inviteSnap.exists()) return null;

    const invite = inviteSnap.data() as StaffInviteItem;
    const finalName =
      invite.name?.trim() ||
      existingUserProfile?.name ||
      user.displayName ||
      emailLower.split('@')[0] ||
      'SIFL Staff';

    if (invite.role === 'partner_admin') {
      try {
        await setDoc(doc(db, 'admins', user.uid), {
          uid: user.uid,
          email: emailLower,
          name: finalName,
          role: 'partner_admin',
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `admins/${user.uid}`);
      }
    }

    const refCode = existingUserProfile?.referralCode || makeReferralCode(finalName, user.uid);
    const claimedProfile: UserProfile = {
      uid: user.uid,
      memberId:
        existingUserProfile?.memberId ||
        invite.memberId ||
        `SIFL-${Math.floor(100000 + Math.random() * 900000)}`,
      name: finalName,
      email: emailLower,
      phone: invite.phone || existingUserProfile?.phone || '',
      role: invite.role,
      isTutor: Boolean(invite.isTutor),
      tutorStatus: invite.tutorStatus || (invite.isTutor ? 'approved' : 'none'),
      ...(invite.tutorTier ? { tutorTier: invite.tutorTier } : {}),
      ...(invite.tutorCode !== undefined ? { tutorCode: invite.tutorCode } : {}),
      departments: invite.departments?.length ? invite.departments : ['Science'],
      referralCode: refCode,
      referredBy: existingUserProfile?.referredBy || '',
      bonusMocks: existingUserProfile?.bonusMocks || 0,
      attendanceCount: existingUserProfile?.attendanceCount || 1,
      practiceCount: existingUserProfile?.practiceCount || 0,
      jambYear: existingUserProfile?.jambYear || 2027,
      completedMocks: existingUserProfile?.completedMocks || [],
    };

    try {
      if (existingUserProfile) {
        const updatePayload: Record<string, unknown> = {
          role: claimedProfile.role,
          isTutor: claimedProfile.isTutor,
          departments: claimedProfile.departments,
          updatedAt: serverTimestamp(),
        };
        if (invite.tutorStatus) updatePayload.tutorStatus = invite.tutorStatus;
        if (invite.tutorTier) updatePayload.tutorTier = invite.tutorTier;
        if (invite.tutorCode !== undefined) updatePayload.tutorCode = invite.tutorCode;
        await updateDoc(doc(db, 'users', user.uid), updatePayload);
      } else {
        await setDoc(doc(db, 'users', user.uid), {
          ...claimedProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const refDoc = doc(db, 'referralCodes', refCode);
        const refSnap = await getDoc(refDoc);
        if (!refSnap.exists()) {
          await setDoc(refDoc, {
            referrerUid: user.uid,
            code: refCode,
            referralCount: 0,
            updatedAt: serverTimestamp(),
          });
        }
      }

      await deleteDoc(doc(db, 'staffInvites', emailLower)).catch(() => {});
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    }

    setPendingOnboarding(null);
    setProfile(claimedProfile);
    return claimedProfile;
  }

  async function syncUserProfile(
    user: User,
    extra?: {
      phone?: string;
      departments?: DepartmentName[];
      referralCode?: string;
      name?: string;
      choice?: 'student' | 'tutor';
    }
  ): Promise<UserProfile | null> {
    const mergedExtra = extra || pendingExtraRef.current || undefined;
    const existingPromise = syncInFlightRef.current.get(user.uid);
    if (existingPromise) {
      return existingPromise;
    }

    const run = (async (): Promise<UserProfile | null> => {
      const emailLower = (user.email || '').toLowerCase();
      const isPrimary = emailLower === PRIMARY_ADMIN_EMAIL;
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        let existing = { ...(snap.data() as UserProfile), uid: user.uid };
        if (isPrimary) {
          await seedPlatformIfNeeded(user.uid, emailLower);
        } else if (!Array.isArray(existing.departments) || !existing.departments.includes('General')) {
          const withGeneral = appendGeneralDepartment(existing.departments);
          existing = { ...existing, departments: withGeneral };
          await updateDoc(userRef, {
            departments: withGeneral,
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
        const upgraded = !isPrimary ? await claimStaffInviteIfPresent(user, existing) : null;
        if (upgraded) return upgraded;
        setPendingOnboarding(null);
        setProfile(existing);
        return existing;
      }

      // Auto-claim pre-provisioned Partner Admin / Tutor invite on first verified sign-in
      if (!isPrimary) {
        const claimed = await claimStaffInviteIfPresent(user, null);
        if (claimed) return claimed;
      }

      // Check pre-created non-student staff profile by email (legacy compatibility)
      let preData: UserProfile | null = null;
      try {
        const preSnap = await getDocs(query(collection(db, 'users'), where('email', '==', emailLower)));
        const staffDoc = preSnap.docs.find((d) => !d.id.startsWith('stu_') && d.data()?.role !== 'student');
        if (staffDoc) {
          preData = staffDoc.data() as UserProfile;
        }
      } catch {
        // ignore pre-lookup limits for new user
      }

      // If brand-new user with no pre-supplied choice (e.g. Google Sign-In) and not Primary Admin or pre-assigned staff:
      // pause to show the Role Choice Menu ("Student" vs "Apply as Tutor").
      const hasExplicitChoice = Boolean(mergedExtra?.choice);
      const isPreAssignedStaff = Boolean(preData && preData.role !== 'student');

      if (!isPrimary && !hasExplicitChoice && !isPreAssignedStaff) {
        setPendingOnboarding({
          user,
          referralCode: mergedExtra?.referralCode,
        });
        setProfile(null);
        return null;
      }

      return await createUserProfileRecord(user, {
        ...mergedExtra,
        preRole: preData?.role,
        preDepts: preData?.departments,
        prePhone: preData?.phone,
        preName: preData?.name,
        memberId: preData?.memberId,
      });
    })();

    syncInFlightRef.current.set(user.uid, run);
    try {
      return await run;
    } finally {
      syncInFlightRef.current.delete(user.uid);
    }
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          await syncUserProfile(user);
        } catch {
          setProfile(null);
        }
      } else {
        setProfile(null);
        setPendingOnboarding(null);
        setNotifications([]);
        setAccessCodes([]);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // Realtime User Profile listener once profile exists (live tutor approval, lock/unlock, or permanent removal sync)
  useEffect(() => {
    if (!firebaseUser || !profile?.uid) return;
    const unsub = onSnapshot(
      doc(db, 'users', firebaseUser.uid),
      (snap) => {
        if (snap.exists()) {
          setProfile({ ...(snap.data() as UserProfile), uid: firebaseUser.uid });
        } else {
          // Account was deleted from Admin Console or directly in Firestore
          setProfile(null);
          setPendingOnboarding(null);
          setNotifications([]);
          setAccessCodes([]);
          setAccountNotice(
            'Your SIFL account was removed by Administration. Please sign in or create an account again to continue.'
          );
          signOut(auth).catch(() => {});
        }
      },
      () => {
        // ignore transient snapshot glitches
      }
    );
    return () => unsub();
  }, [firebaseUser, profile?.uid]);

  // Realtime Notifications & Access Codes listeners once authenticated
  useEffect(() => {
    if (!firebaseUser || !profile) return;

    const canMatchEmail =
      firebaseUser.emailVerified ||
      profile.role === 'primary_admin' ||
      profile.role === 'partner_admin';

    const notifQuery = canMatchEmail
      ? query(collection(db, 'notifications'), where('recipientEmail', '==', profile.email.toLowerCase()))
      : query(collection(db, 'notifications'), where('recipientUid', '==', firebaseUser.uid));

    const unsubNotif = onSnapshot(
      notifQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() })) as NotificationItem[];
        setNotifications(list.reverse());
      },
      (err) => {
        if (!isTransientFirestoreOfflineError(err)) {
          handleFirestoreError(err, OperationType.LIST, 'notifications');
        }
      }
    );

    const codeQuery = canMatchEmail
      ? query(collection(db, 'accessCodes'), where('studentEmail', '==', profile.email.toLowerCase()))
      : query(collection(db, 'accessCodes'), where('studentUid', '==', firebaseUser.uid));

    const unsubCodes = onSnapshot(
      codeQuery,
      (snap) => {
        setAccessCodes(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as AccessCodeRecord[]);
      },
      (err) => {
        if (!isTransientFirestoreOfflineError(err)) {
          handleFirestoreError(err, OperationType.LIST, 'accessCodes');
        }
      }
    );

    return () => {
      unsubNotif();
      unsubCodes();
    };
  }, [firebaseUser, profile?.email, profile?.role]);

  const signInWithGoogle = async (referralCode?: string) => {
    setAccountNotice('');
    pendingExtraRef.current = { referralCode };
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const prof = await syncUserProfile(cred.user, { referralCode });
      return { profile: prof, needsOnboarding: !prof };
    } finally {
      pendingExtraRef.current = null;
    }
  };

  const completeOnboarding = async (params: {
    choice: 'student' | 'tutor';
    departments: DepartmentName[];
    phone: string;
    name?: string;
    referralCode?: string;
  }) => {
    const activeUser = pendingOnboarding?.user || firebaseUser;
    if (!activeUser) {
      throw new Error('No signed-in Google account found.');
    }
    const cleanPhone = normalizePhoneDigits(params.phone);
    setAccountNotice('');
    return await createUserProfileRecord(activeUser, {
      choice: params.choice,
      departments: params.departments,
      phone: cleanPhone,
      name: params.name,
      referralCode: params.referralCode ?? pendingOnboarding?.referralCode,
    });
  };

  const signInWithEmail = async (email: string, password: string) => {
    setAccountNotice('');
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return await syncUserProfile(cred.user);
  };

  const signUpWithEmail = async (params: {
    name: string;
    email: string;
    password: string;
    phone: string;
    departments: DepartmentName[];
    choice?: 'student' | 'tutor';
    referralCode?: string;
  }) => {
    setAccountNotice('');
    const cleanEmail = params.email.trim().toLowerCase();
    const cleanPhone = normalizePhoneDigits(params.phone);
    const extra = {
      name: params.name.trim(),
      phone: cleanPhone,
      departments: params.departments,
      choice: params.choice || ('student' as const),
      referralCode: params.referralCode,
    };
    pendingExtraRef.current = extra;
    try {
      let cred;
      let isNewlyCreatedAuth = false;
      try {
        cred = await createUserWithEmailAndPassword(auth, cleanEmail, params.password);
        isNewlyCreatedAuth = true;
      } catch (authErr) {
        const errCode = (authErr as { code?: string })?.code || '';
        if (errCode !== 'auth/email-already-in-use') {
          throw authErr;
        }
        // If student was permanently deleted from Firestore and is re-creating their account
        try {
          cred = await signInWithEmailAndPassword(auth, cleanEmail, params.password);
        } catch {
          throw new Error(
            'This email already has login credentials on file. Use "Sign In with Email" or "Forgot password?" to sign in and complete re-registration.'
          );
        }
        const existingDoc = await getDoc(doc(db, 'users', cred.user.uid));
        if (existingDoc.exists()) {
          await signOut(auth).catch(() => {});
          throw new Error('An active SIFL account already exists with this email. Please sign in instead.');
        }
      }

      try {
        await updateProfile(cred.user, { displayName: params.name.trim() });
        if (isNewlyCreatedAuth) {
          sendEmailVerification(cred.user).catch(() => {
            // Non-blocking verification email
          });
        }
        const prof = await syncUserProfile(cred.user, extra);
        if (!prof) {
          return await createUserProfileRecord(cred.user, extra);
        }
        return prof;
      } catch (setupErr) {
        if (isNewlyCreatedAuth) {
          await cred.user.delete().catch(() => {});
        }
        await signOut(auth).catch(() => {});
        throw setupErr;
      }
    } finally {
      pendingExtraRef.current = null;
    }
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const logout = async () => {
    setAccountNotice('');
    await signOut(auth);
    setProfile(null);
    setPendingOnboarding(null);
  };

  const refreshProfile = async () => {
    if (firebaseUser) {
      await syncUserProfile(firebaseUser);
    }
  };

  const markNotificationRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), {
        read: true,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `notifications/${id}`);
    }
  };

  const addToCart = (item: Omit<CartItem, 'quantity'>) => {
    setCart((prev) => {
      const idx = prev.findIndex((p) => p.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setCart([]);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        pendingOnboarding,
        accountNotice,
        clearAccountNotice,
        loading,
        globalConfig,
        notifications,
        accessCodes,
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        signInWithGoogle,
        completeOnboarding,
        signInWithEmail,
        signUpWithEmail,
        resetPassword,
        logout,
        refreshProfile,
        markNotificationRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
