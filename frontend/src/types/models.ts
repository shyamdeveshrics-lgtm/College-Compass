export type UserRole = 'STUDENT' | 'ADMIN';

export type InquiryStatus =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'COUNSELOR_ASSIGNED'
  | 'WAITING_LIST'
  | 'JOINED'
  | 'CLOSED';

export type CounselingType = 'PHONE' | 'VIDEO' | 'IN_PERSON';

export type CounselingStatus =
  | 'REQUESTED'
  | 'APPROVED'
  | 'SCHEDULED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED';

export interface StudentProfile {
  id?: string;
  userId?: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  city: string | null;
  state: string | null;
  currentEducation: string | null;
  graduationYear: number | null;
  boardOfStudy: string | null;
  percentage: string | null;
  preferredStream: string | null;
  preferredCity: string | null;
  parentName: string | null;
  parentPhone: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthUser {
  id: string;
  username: string;
  role: UserRole;
  fullName: string;
  email: string | null;
  isActive: boolean;
  createdAt?: string;
  studentProfile?: StudentProfile | null;
}

export interface CourseSummary {
  id: string;
  name: string;
  code: string | null;
  stream: string;
  level: string;
  duration: string;
  eligibility?: string | null;
  feesRange?: string | null;
  description?: string | null;
  careerOptions?: string | null;
  isActive?: boolean;
  _count?: {
    colleges?: number;
    inquiries?: number;
  };
  colleges?: {
    id: string;
    college: {
      id: string;
      name: string;
      shortName: string | null;
      slug?: string;
      city: string;
      type?: string;
      feesRange?: string | null;
    };
  }[];
}

export interface College {
  id: string;
  name: string;
  shortName: string | null;
  slug: string;
  city: string;
  state: string;
  type: string;
  category: string;
  accreditation: string | null;
  establishedYear: number | null;
  feesRange: string | null;
  website: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  description: string | null;
  highlights: string[];
  admissionCriteria: string | null;
  isFeatured: boolean;
  isActive: boolean;
  courses?: {
    id: string;
    course: CourseSummary;
    intake?: number | null;
    annualFee?: string | null;
    eligibilityNote?: string | null;
  }[];
  _count?: {
    courses?: number;
    inquiries?: number;
  };
}

export interface Inquiry {
  id: string;
  referenceCode: string;
  studentId: string;
  collegeId: string | null;
  courseId: string | null;
  preferredCollegeText: string | null;
  preferredCourseText: string | null;
  message: string | null;
  status: InquiryStatus;
  assignedCounselor: string | null;
  adminResponse: string | null;
  respondedAt: string | null;
  createdAt: string;
  updatedAt: string;
  college?: {
    id: string;
    name: string;
    shortName: string | null;
    city?: string;
    category?: string;
  } | null;
  course?: {
    id: string;
    name: string;
    stream?: string;
    duration?: string;
  } | null;
  student?: {
    id: string;
    username: string;
    fullName: string | null;
    email?: string | null;
    studentProfile?: {
      fullName: string;
      phone: string | null;
      email?: string | null;
      city?: string | null;
    } | null;
  };
}

export interface CounselingSession {
  id: string;
  referenceCode: string;
  studentId: string;
  topic: string;
  counselingType: CounselingType;
  preferredDate: string | null;
  scheduledAt: string | null;
  counselorName: string | null;
  meetingLink: string | null;
  location: string | null;
  studentNotes: string | null;
  adminNotes: string | null;
  status: CounselingStatus;
  createdAt: string;
  updatedAt: string;
  student?: {
    id: string;
    username: string;
    fullName: string | null;
    email?: string | null;
    studentProfile?: {
      fullName: string;
      phone: string | null;
      email?: string | null;
      city?: string | null;
    } | null;
  };
}

export interface StudentRecord {
  id: string;
  username: string;
  role: UserRole;
  fullName: string | null;
  email: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  studentProfile: StudentProfile | null;
  _count?: {
    inquiries: number;
    counselingSessions: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
