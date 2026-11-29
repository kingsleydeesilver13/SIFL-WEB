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
  collection,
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
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from '../lib/firebase';
import {
  fetchGlobalConfig,
  makeReferralCode,
  seedPlatformIfNeeded,
  trackReferralSignup,
} from '../lib/siflService';
import type {
  AccessCodeRecord,
  CartItem,
  DepartmentName,
  GlobalConfig,
  NotificationItem,
  UserProfile,
} from '../types/sifl';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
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
  signInWithGoogle: (referralCode?: string) => Promise<UserProfile>;
  signInWithEmail: (email: string, password: string) => Promise<UserProfile>;
  signUpWithEmail: (params: {
    name: string;
    email: string;
    password: string;
    phone: string;
    departments: DepartmentName[];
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
  const [loading, setLoading] = useState(true);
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

  const syncInFlightRef = useRef<Map<string, Promise<UserProfile>>>(new Map());
  const pendingExtraRef = useRef<{
    phone?: string;
    departments?: DepartmentName[];
    referralCode?: string;
    name?: string;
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

  async function syncUserProfile(
    user: User,
    extra?: { phone?: string; departments?: DepartmentName[]; referralCode?: string; name?: string }
  ): Promise<UserProfile> {
    const mergedExtra = extra || pendingExtraRef.current || undefined;
    const existingPromise = syncInFlightRef.current.get(user.uid);
    if (existingPromise) {
      return existingPromise;
    }

    const run = (async () => {
      const emailLower = (user.email || '').toLowerCase();
      const isPrimary = emailLower === PRIMARY_ADMIN_EMAIL;
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        const existing = { ...(snap.data() as UserProfile), uid: user.uid };
        if (isPrimary) {
          await seedPlatformIfNeeded(user.uid, emailLower);
        }
        setProfile(existing);
        return existing;
      }

      // Check if Primary Admin pre-created a record by email (stu_ or staff_)
      let preRole: UserProfile['role'] = isPrimary ? 'primary_admin' : 'student';
      let preDepts: DepartmentName[] = mergedExtra?.departments?.length
        ? mergedExtra.departments
        : isPrimary
          ? ['Science', 'Art', 'Commercial', 'General']
          : ['Science'];
      let prePhone = mergedExtra?.phone || '';
      let preName = mergedExtra?.name || user.displayName || emailLower.split('@')[0] || 'SIFL Scholar';
      let memberId = `SIFL-${Math.floor(100000 + Math.random() * 900000)}`;

      try {
        const preSnap = await getDocs(query(collection(db, 'users'), where('email', '==', emailLower)));
        if (!preSnap.empty) {
          const preData = preSnap.docs[0].data() as UserProfile;
          if (!isPrimary && preData.role) preRole = preData.role;
          if (preData.departments?.length) preDepts = preData.departments;
          if (preData.phone) prePhone = preData.phone;
          if (preData.name) preName = preData.name;
          if (preData.memberId) memberId = preData.memberId;
        }
      } catch {
        // ignore pre-lookup permission limits for standard student
      }

      const refCode = makeReferralCode(preName, user.uid);
      const newProfile: UserProfile = {
        uid: user.uid,
        memberId,
        name: preName,
        email: emailLower,
        phone: prePhone,
        role: preRole,
        departments: preDepts,
        referralCode: refCode,
        referredBy: mergedExtra?.referralCode?.trim().toUpperCase() || '',
        bonusMocks: 0,
        attendanceCount: 1,
        practiceCount: 0,
      };

      try {
        await setDoc(userRef, {
          ...newProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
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
      }

      if (mergedExtra?.referralCode) {
        try {
          await trackReferralSignup(mergedExtra.referralCode, user.uid, emailLower);
        } catch {
          // Non-fatal referral tracking fallback
        }
      }

      setProfile(newProfile);
      return newProfile;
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
        setNotifications([]);
        setAccessCodes([]);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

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
      (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
    );

    const codeQuery = canMatchEmail
      ? query(collection(db, 'accessCodes'), where('studentEmail', '==', profile.email.toLowerCase()))
      : query(collection(db, 'accessCodes'), where('studentUid', '==', firebaseUser.uid));

    const unsubCodes = onSnapshot(
      codeQuery,
      (snap) => {
        setAccessCodes(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as AccessCodeRecord[]);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'accessCodes')
    );

    return () => {
      unsubNotif();
      unsubCodes();
    };
  }, [firebaseUser, profile?.email, profile?.role]);

  const signInWithGoogle = async (referralCode?: string) => {
    pendingExtraRef.current = { referralCode };
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return await syncUserProfile(cred.user, { referralCode });
    } finally {
      pendingExtraRef.current = null;
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return await syncUserProfile(cred.user);
  };

  const signUpWithEmail = async (params: {
    name: string;
    email: string;
    password: string;
    phone: string;
    departments: DepartmentName[];
    referralCode?: string;
  }) => {
    const extra = {
      name: params.name.trim(),
      phone: params.phone.trim(),
      departments: params.departments,
      referralCode: params.referralCode,
    };
    pendingExtraRef.current = extra;
    try {
      const cred = await createUserWithEmailAndPassword(auth, params.email.trim(), params.password);
      await updateProfile(cred.user, { displayName: params.name.trim() });
      sendEmailVerification(cred.user).catch(() => {
        // Non-blocking verification email
      });
      return await syncUserProfile(cred.user, extra);
    } finally {
      pendingExtraRef.current = null;
    }
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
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
