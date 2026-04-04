import type {
  User,
  CoachMentorProfile,
  Session,
  Booking,
  Payment,
  Review,
  Message,
  Notification,
  UserRole,
  ProfileType,
  IcfLevel,
  ProfileStatus,
  SessionStatus,
  BookingStatus,
  PaymentStatus,
} from "@yetkinn/database";

// ============================================================
// Generic response wrappers
// ============================================================

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
  details?: Record<string, string[]>;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginatedData<T> {
  items: T[];
  pagination: PaginationMeta;
}

// ============================================================
// Auth types
// ============================================================

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  role: UserRole;
  timezone: string;
  language: string;
  hasProfile: boolean;
  onboardingCompleted: boolean;
}

export interface LoginResponse {
  user: AuthUser;
  token?: string;
}

// ============================================================
// Coach / Mentor types
// ============================================================

export interface CoachMentorListItem {
  id: string; // profile id
  userId: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  type: ProfileType;
  bio: string | null;
  specializations: string[];
  icfLevel: IcfLevel;
  icfCertificateVerified: boolean;
  sessionPrice: number;
  currency: string;
  averageRating: number;
  reviewCount: number;
  totalSessions: number;
  totalHours: number;
  offersFreefIntro: boolean;
  experienceYears: number;
  status: ProfileStatus;
}

export interface CoachPackage {
  id: string;
  sessionCount: number;
  totalPrice: number;
  discountPercentage: number;
}

export interface CoachMentorDetail extends CoachMentorListItem {
  introVideoUrl: string | null;
  availabilitySchedule: AvailabilitySchedule | null;
  recentReviews: ReviewItem[];
  packages: CoachPackage[];
  timezone?: string;
}

export interface AvailabilitySchedule {
  monday?: string[];
  tuesday?: string[];
  wednesday?: string[];
  thursday?: string[];
  friday?: string[];
  saturday?: string[];
  sunday?: string[];
}

export interface AvailableSlot {
  date: string; // ISO date YYYY-MM-DD
  time: string; // HH:mm
  available: boolean;
}

// ============================================================
// Session / Booking types
// ============================================================

export interface SessionItem {
  id: string;
  coachMentor: CoachMentorListItem;
  user: Pick<User, "id" | "firstName" | "lastName" | "avatarUrl" | "email">;
  scheduledAt: string;
  durationMinutes: number;
  meetingPlatform: "GOOGLE_MEET" | "ZOOM";
  meetingLink: string | null;
  status: SessionStatus;
  price: number;
  notes: string | null;
  icfLogged: boolean;
}

export interface BookingItem {
  id: string;
  session: SessionItem;
  status: BookingStatus;
  createdAt: string;
}

// ============================================================
// Review types
// ============================================================

export interface ReviewItem {
  id: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar: string | null;
  rating: number;
  comment: string | null;
  response: string | null;
  createdAt: string;
}

// ============================================================
// Search / Filter types
// ============================================================

export interface CoachSearchFilters {
  type?: "COACH" | "MENTOR" | "BOTH";
  specializations?: string[];
  icfLevel?: IcfLevel[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  language?: string;
  offersIntro?: boolean;
  sortBy?: "rating" | "price_asc" | "price_desc" | "experience" | "popular";
  page?: number;
  pageSize?: number;
  q?: string;
}

// ============================================================
// Notification types
// ============================================================

export interface NotificationItem {
  id: string;
  type: "SMS" | "EMAIL" | "PUSH";
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
}

// ============================================================
// Dashboard types
// ============================================================

export interface UserDashboard {
  upcomingSessions: SessionItem[];
  pastSessions: SessionItem[];
  unreadMessages: number;
  totalSessions: number;
}

export interface CoachDashboard {
  upcomingSessions: SessionItem[];
  pendingRequests: BookingItem[];
  totalSessions: number;
  totalHours: number;
  totalEarnings: number;
  icfSessionCount: number;
  icfHoursCount: number;
  averageRating: number;
  recentReviews: ReviewItem[];
}

// ============================================================
// ICF types
// ============================================================

export interface IcfStats {
  totalSessions: number;
  totalHours: number;
  icfLevel: IcfLevel;
  sessionsForNextLevel: number | null;
  hoursForNextLevel: number | null;
  progressPercent: number;
}
