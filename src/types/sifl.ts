export type UserRole = 'primary_admin' | 'partner_admin' | 'tutor' | 'student';

export type PrimaryDepartmentName = 'Science' | 'Art' | 'Commercial';

export type DepartmentName = PrimaryDepartmentName | 'General';

export type TutorStatus = 'none' | 'pending' | 'approved' | 'partial' | 'rejected';

export type TutorTier = 'full' | 'partial';

export type NewsCategory =
  | 'jamb_meeting'
  | 'institution_news'
  | 'waec_syllabus'
  | 'fg_education_news';

export interface UserProfile {
  uid: string;
  memberId: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  isTutor?: boolean;
  tutorStatus?: TutorStatus;
  tutorTier?: TutorTier;
  tutorCode?: string;
  departments: DepartmentName[];
  jambSubjects?: string[];
  subjectComboLocked?: boolean;
  seenWhatsNewV2?: boolean;
  referralCode: string;
  referredBy?: string;
  bonusMocks?: number;
  attendanceCount?: number;
  practiceCount?: number;
  dailyPracticeDate?: string;
  dailyPracticeCount?: number;
  jambYear?: number;
  profileCode?: string;
  regNumber?: string;
  profileCodeLocked?: boolean;
  regNumberLocked?: boolean;
  expectedJambScore?: number;
  realJambScore?: number;
  realJambScoreUnlocked?: boolean;
  completedMocks?: number[];
  disqualified?: boolean;
  isBestStudent?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuestionItem {
  id: string;
  subject: string;
  department: DepartmentName;
  topic?: string;
  examType: string;
  year?: number;
  mockNumber?: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  createdBy?: string;
  createdAt?: unknown;
}

export interface AccessCodeRecord {
  id: string;
  code: string;
  department: DepartmentName;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  studentUid?: string;
  active: boolean;
  adminApproved?: boolean;
  studentStatus?: 'pending' | 'accepted' | 'rejected';
  resentCount?: number;
  usedCount?: number;
  createdBy?: string;
  createdAt?: unknown;
}

export interface MockAttempt {
  id: string;
  userId: string;
  studentName: string;
  department: DepartmentName;
  mockNumber?: number;
  accessCodeUsed?: string;
  score: number;
  totalQuestions: number;
  subjectScores?: Record<string, { correct: number; total: number }>;
  tabSwitches?: number;
  autoSubmitted?: boolean;
  createdAt?: unknown;
  dateLabel?: string;
}

export interface VirtualClass {
  id: string;
  title: string;
  department: DepartmentName;
  subject: string;
  tutorName: string;
  meetingUrl: string;
  scheduledFor: string;
  createdBy?: string;
}

export interface MaterialItem {
  id: string;
  title: string;
  department: DepartmentName;
  subject: string;
  fileUrl: string;
  description?: string;
  uploadedBy?: string;
}

export interface SiflService {
  id: string;
  title: string;
  summary: string;
  category: string;
  order: number;
}

export interface SiflProject {
  id: string;
  title: string;
  description: string;
  department: DepartmentName;
  studentName: string;
  studentUid: string;
  imageUrl?: string;
  videoUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
}

export interface NewsBriefingItem {
  id: string;
  category: NewsCategory;
  title: string;
  summary: string;
  institution?: string;
  eventDate?: string;
  sourceUrl?: string;
  publishedBy?: string;
  createdAt?: unknown;
}

export interface NotificationItem {
  id: string;
  recipientUid?: string;
  recipientEmail: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt?: unknown;
}

export interface SupportTicket {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt?: unknown;
}

export interface GlobalConfig {
  isMockEnabled: boolean;
  announcement: string;
  heroHeadline: string;
  heroSubheadline: string;
  aboutSummary: string;
  updatedBy?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  priceNaira: number;
  specs: string;
  imageUrl: string;
  inStock: boolean;
}

export interface HostelItem {
  id: string;
  name: string;
  campus: string;
  pricePerYearNaira: number;
  roomType: string;
  amenities: string;
  imageUrl: string;
  available: boolean;
}

export interface ReferralRecord {
  id: string;
  referrerUid: string;
  referralCode: string;
  referredEmail: string;
  referredUid?: string;
  rewardGranted: boolean;
  createdAt?: unknown;
}

export interface CertificateRecord {
  id: string;
  certificateId: string;
  userId: string;
  studentName: string;
  department: DepartmentName;
  mockNumber?: number;
  isBestStudent?: boolean;
  score: number;
  maxScore: number;
  issuedDate: string;
  signedBy: string;
  createdAt?: unknown;
}

export interface KnowledgeBaseItem {
  id: string;
  institution: string;
  topic: string;
  content: string;
}

export interface CartItem {
  id: string;
  kind: 'gadget' | 'hostel';
  name: string;
  subtitle: string;
  priceNaira: number;
  quantity: number;
  imageUrl?: string;
}

export interface ParentReportData {
  studentFirstName: string;
  departments: DepartmentName[];
  attendanceCount: number;
  practiceCount: number;
  recentScores: Array<{
    date: string;
    score: number;
    department: string;
    mockNumber?: number;
  }>;
}

export interface StaffInviteItem {
  id: string;
  memberId: string;
  name: string;
  email: string;
  phone: string;
  role: Extract<UserRole, 'partner_admin' | 'tutor'>;
  isTutor?: boolean;
  tutorStatus?: TutorStatus;
  tutorTier?: TutorTier;
  tutorCode?: string;
  departments: DepartmentName[];
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
