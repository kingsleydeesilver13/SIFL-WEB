export type UserRole = 'primary_admin' | 'partner_admin' | 'tutor' | 'student';

export type DepartmentName = 'Science' | 'Art' | 'Commercial' | 'General';

export interface UserProfile {
  uid: string;
  memberId: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  isTutor?: boolean;
  departments: DepartmentName[];
  referralCode: string;
  referredBy?: string;
  bonusMocks?: number;
  attendanceCount?: number;
  practiceCount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuestionItem {
  id: string;
  subject: string;
  department: DepartmentName;
  examType: string;
  year?: number;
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
  usedCount?: number;
  createdBy?: string;
  createdAt?: unknown;
}

export interface MockAttempt {
  id: string;
  userId: string;
  studentName: string;
  department: DepartmentName;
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
  }>;
}
