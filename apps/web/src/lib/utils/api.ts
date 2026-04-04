import { NextResponse } from "next/server";
import { ZodError } from "zod";

// ============================================================
// Typed response helpers
// ============================================================

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function apiError(error: string, status = 400, details?: Record<string, string[]>) {
  return NextResponse.json({ success: false, error, details }, { status });
}

export function apiUnauthorized(message = "Yetkisiz erişim") {
  return apiError(message, 401);
}

export function apiForbidden(message = "Bu işlem için yetkiniz yok") {
  return apiError(message, 403);
}

export function apiNotFound(resource = "Kaynak") {
  return apiError(`${resource} bulunamadı`, 404);
}

export function apiValidationError(error: ZodError) {
  const details: Record<string, string[]> = {};
  error.errors.forEach((e) => {
    const key = e.path.join(".");
    if (!details[key]) details[key] = [];
    details[key].push(e.message);
  });
  return apiError("Doğrulama hatası", 422, details);
}

export function apiServerError(error: unknown) {
  console.error("[API Error]", error);
  return apiError("Sunucu hatası oluştu", 500);
}

// ============================================================
// Pagination
// ============================================================

export function parsePagination(searchParams: URLSearchParams) {
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get("pageSize") ?? "20")));
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip };
}

export function buildPagination(total: number, page: number, pageSize: number) {
  return {
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

// ============================================================
// Commission calculation
// ============================================================

const COMMISSION_RATE = 0.2; // 20% platform commission

export function calculateCommission(price: number) {
  const commissionAmount = Math.round(price * COMMISSION_RATE * 100) / 100;
  const coachPayout = Math.round((price - commissionAmount) * 100) / 100;
  return { commissionAmount, coachPayout };
}

// ============================================================
// Cancellation policy
// ============================================================

export function calculateRefund(price: number, scheduledAt: Date): number {
  const now = new Date();
  const hoursUntilSession = (scheduledAt.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (hoursUntilSession >= 24) {
    return price; // Full refund
  } else if (hoursUntilSession > 0) {
    return Math.round(price * 0.5 * 100) / 100; // 50% refund
  }
  return 0; // No refund after session time
}
