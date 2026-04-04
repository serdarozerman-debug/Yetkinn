import { NextRequest } from "next/server";
import { prisma } from "@yetkinn/database";
import { apiSuccess, apiNotFound, apiServerError } from "@/lib/utils/api";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const profile = await prisma.coachMentorProfile.findFirst({
      where: {
        id,
        status: "APPROVED",
      },
      select: {
        id: true,
        userId: true,
        type: true,
        bio: true,
        introVideoUrl: true,
        specializations: true,
        icfLevel: true,
        icfCertificateVerified: true,
        experienceYears: true,
        sessionPrice: true,
        currency: true,
        offersFreefIntro: true,
        totalSessions: true,
        totalHours: true,
        averageRating: true,
        reviewCount: true,
        availabilitySchedule: true,
        status: true,
        user: {
          select: {
            firstName: true,
            lastName: true,
            avatarUrl: true,
            timezone: true,
            language: true,
          },
        },
        packages: {
          where: { status: "active" },
          select: {
            id: true,
            sessionCount: true,
            totalPrice: true,
            discountPercentage: true,
          },
        },
      },
    });

    if (!profile) return apiNotFound("Koç/Mentor");

    // Get recent reviews
    const reviews = await prisma.review.findMany({
      where: {
        revieweeId: profile.userId,
        status: "VISIBLE",
      },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        rating: true,
        comment: true,
        response: true,
        createdAt: true,
        reviewer: {
          select: { firstName: true, lastName: true, avatarUrl: true, id: true },
        },
      },
    });

    const data = {
      id: profile.id,
      userId: profile.userId,
      firstName: profile.user.firstName,
      lastName: profile.user.lastName,
      avatarUrl: profile.user.avatarUrl,
      timezone: profile.user.timezone,
      type: profile.type,
      bio: profile.bio,
      introVideoUrl: profile.introVideoUrl,
      specializations: profile.specializations,
      icfLevel: profile.icfLevel,
      icfCertificateVerified: profile.icfCertificateVerified,
      experienceYears: profile.experienceYears,
      sessionPrice: Number(profile.sessionPrice),
      currency: profile.currency,
      offersFreefIntro: profile.offersFreefIntro,
      totalSessions: profile.totalSessions,
      totalHours: Number(profile.totalHours),
      averageRating: Number(profile.averageRating),
      reviewCount: profile.reviewCount,
      availabilitySchedule: profile.availabilitySchedule,
      packages: profile.packages.map((pkg) => ({
        id: pkg.id,
        sessionCount: pkg.sessionCount,
        totalPrice: Number(pkg.totalPrice),
        discountPercentage: Number(pkg.discountPercentage),
      })),
      recentReviews: reviews.map((r) => ({
        id: r.id,
        reviewerId: r.reviewer.id,
        reviewerName: `${r.reviewer.firstName} ${r.reviewer.lastName}`,
        reviewerAvatar: r.reviewer.avatarUrl,
        rating: r.rating,
        comment: r.comment,
        response: r.response,
        createdAt: r.createdAt.toISOString(),
      })),
    };

    return apiSuccess(data);
  } catch (error) {
    return apiServerError(error);
  }
}
