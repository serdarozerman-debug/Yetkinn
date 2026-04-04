import { NextRequest } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@yetkinn/database";
import { z } from "zod";
import { apiSuccess, apiError, apiUnauthorized, apiValidationError, apiServerError } from "@/lib/utils/api";

const ApplySchema = z.object({
  type: z.enum(["COACH", "MENTOR", "BOTH"]),
  bio: z.string().min(100, "Biyografi en az 100 karakter olmalıdır").max(2000),
  specializations: z.array(z.string()).min(1, "En az 1 uzmanlık alanı seçin"),
  icfLevel: z.enum(["ACC", "PCC", "MCC", "NONE"]).default("NONE"),
  icfCertificateUrl: z.string().url().optional().or(z.literal("")),
  experienceYears: z.number().int().min(0).max(50),
  sessionPrice: z.number().positive("Seans fiyatı 0'dan büyük olmalıdır"),
  currency: z.enum(["TRY", "USD", "EUR"]).default("TRY"),
  offersFreefIntro: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();

    // Check if already applied
    const existing = await prisma.coachMentorProfile.findUnique({
      where: { userId: session.user.id },
    });
    if (existing) {
      return apiError("Zaten bir başvurunuz mevcut", 409);
    }

    const body = await req.json();
    const parsed = ApplySchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const profile = await prisma.coachMentorProfile.create({
      data: {
        userId: session.user.id,
        type: parsed.data.type as any,
        bio: parsed.data.bio,
        specializations: parsed.data.specializations,
        icfLevel: parsed.data.icfLevel as any,
        icfCertificateUrl: parsed.data.icfCertificateUrl || null,
        experienceYears: parsed.data.experienceYears,
        sessionPrice: parsed.data.sessionPrice,
        currency: parsed.data.currency,
        offersFreefIntro: parsed.data.offersFreefIntro,
        status: "PENDING",
      },
      select: { id: true, status: true },
    });

    // Update user role
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        role: parsed.data.type === "MENTOR" ? "MENTOR" : "COACH",
      },
    });

    return apiSuccess({
      profile,
      message: "Başvurunuz alındı. İnceleme süresi 48 saattir.",
    }, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
