// ============================================================
// YETKINN — Shared Types & Utilities
// Used by both web (Next.js) and mobile (Expo) apps
// ============================================================

// --- API Response Types ---

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// --- User Types ---

export type UserRole = "USER" | "COACH" | "MENTOR" | "ADMIN" | "CORPORATE_ADMIN";

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  role: UserRole;
  timezone: string;
  language: string;
}

// --- Coach/Mentor Types ---

export type IcfLevel = "ACC" | "PCC" | "MCC" | "NONE";
export type ProfileType = "COACH" | "MENTOR" | "BOTH";

export interface CoachMentorCard {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  type: ProfileType;
  bio: string | null;
  specializations: string[];
  icfLevel: IcfLevel;
  sessionPrice: number;
  currency: string;
  averageRating: number;
  reviewCount: number;
  totalSessions: number;
  offersFreefIntro: boolean;
  experienceYears: number;
}

// --- Session Types ---

export type SessionStatus =
  | "SCHEDULED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export type MeetingPlatform = "GOOGLE_MEET" | "ZOOM";

// --- Constants ---

export const SPECIALIZATIONS = [
  "career",
  "leadership",
  "life",
  "executive",
  "business",
  "startup",
  "wellness",
  "relationship",
  "finance",
  "academic",
  "sports",
  "technology",
] as const;

export type Specialization = (typeof SPECIALIZATIONS)[number];

export const SPECIALIZATION_LABELS: Record<Specialization, string> = {
  career: "Career Coaching",
  leadership: "Leadership Coaching",
  life: "Life Coaching",
  executive: "Executive Coaching",
  business: "Business Coaching",
  startup: "Startup / Entrepreneurship",
  wellness: "Wellness & Mindfulness",
  relationship: "Relationship Coaching",
  finance: "Financial Coaching",
  academic: "Academic Mentoring",
  sports: "Sports Coaching",
  technology: "Technology Mentoring",
};

export const ICF_LEVEL_LABELS: Record<IcfLevel, string> = {
  NONE: "No ICF Certification",
  ACC: "ACC (Associate Certified Coach)",
  PCC: "PCC (Professional Certified Coach)",
  MCC: "MCC (Master Certified Coach)",
};

export const SUPPORTED_CURRENCIES = ["TRY", "USD", "EUR"] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export const SESSION_DURATIONS = [30, 50, 60, 90] as const;
export type SessionDuration = (typeof SESSION_DURATIONS)[number];

export const PACKAGE_SIZES = [4, 8, 12] as const;
export type PackageSize = (typeof PACKAGE_SIZES)[number];

// --- Validation Helpers ---

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhoneNumber(phone: string): boolean {
  return /^\+?[1-9]\d{9,14}$/.test(phone);
}

export function formatCurrency(
  amount: number,
  currency: SupportedCurrency = "TRY"
): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatSessionDate(date: Date, timezone: string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: timezone,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
