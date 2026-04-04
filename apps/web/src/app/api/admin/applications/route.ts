import { NextRequest } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@yetkinn/database";
import { z } from "zod";
import {
  apiSuccess,
  apiError,
  apiUnauthorized,
  apiForbidden,
  apiServerError,
  parsePagination,
  buildPagination,
} from "@/lib/utils/api";

// GET /api/admin/applications - list coach/mentor applications
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();
    if (session.user.role !== "ADMIN") return apiForbidden();

    const { searchParams } = req.nextUrl;
    const { page, pageSize, skip } = parsePagination(searchParams);
    const status = searchParams.get("status") ?? "PENDING";

    const [profiles, total] = await prisma.$transaction([
      prisma.coachMentorProfile.findMany({
        where: { status: status as any },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        select: {
          id: true,
          type: true,
          icfLevel: true,
          icfCertificateUrl: true,
          icfCertificateVerified: true,
          experienceYears: true,
          specializations: true,
          bio: true,
          sessionPrice: true,
          currency: true,
          status: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatarUrl: true,
            },
          },
        },
      }),
      prisma.coachMentorProfile.count({ where: { status: status as any } }),
    ]);

    return apiSuccess({
      items: profiles,
      pagination: buildPagination(total, page, pageSize),
    });
  } catch (error) {
    return apiServerError(error);
  }
}

const ReviewSchema = z.object({
  profileId: z.string().cuid(),
  action: z.enum(["approve", "reject"]),
  reason: z.string().optional(),
  icfVerified: z.boolean().optional(),
});

// PATCH /api/admin/applications - approve or reject
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();
    if (session.user.role !== "ADMIN") return apiForbidden();

    const body = await req.json();
    const parsed = ReviewSchema.safeParse(body);
    if (!parsed.success) {
      return apiError("Geçersiz istek", 400);
    }

    const { profileId, action, icfVerified } = parsed.data;

    const profile = await prisma.coachMentorProfile.findUnique({
      where: { id: profileId },
    });
    if (!profile) return apiError("Profil bulunamadı", 404);

    const newStatus = action === "approve" ? "APPROVED" : "REJECTED";

    const updated = await prisma.coachMentorProfile.update({
      where: { id: profileId },
      data: {
        status: newStatus as any,
        ...(icfVerified !== undefined && { icfCertificateVerified: icfVerified }),
      },
      select: { id: true, status: true, userId: true },
    });

    // TODO: Send email notification to the coach/mentor

    return apiSuccess({
      profile: updated,
      message: action === "approve" ? "Başvuru onaylandı" : "Başvuru reddedildi",
    });
  } catch (error) {
    return apiServerError(error);
  }
}
