import { NextRequest } from "next/server";
import { prisma } from "@yetkinn/database";
import type { Prisma } from "@yetkinn/database";
import {
  apiSuccess,
  apiServerError,
  parsePagination,
  buildPagination,
} from "@/lib/utils/api";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const { page, pageSize, skip } = parsePagination(searchParams);

    // Build where clause from filters
    const where: Prisma.CoachMentorProfileWhereInput = {
      status: "APPROVED",
    };

    const q = searchParams.get("q");
    if (q) {
      where.OR = [
        { user: { firstName: { contains: q, mode: "insensitive" } } },
        { user: { lastName: { contains: q, mode: "insensitive" } } },
        { bio: { contains: q, mode: "insensitive" } },
        { specializations: { has: q.toLowerCase() } },
      ];
    }

    const type = searchParams.get("type");
    if (type && ["COACH", "MENTOR", "BOTH"].includes(type)) {
      where.type = type as any;
    }

    const icfLevel = searchParams.getAll("icfLevel");
    if (icfLevel.length > 0) {
      where.icfLevel = { in: icfLevel as any[] };
    }

    const specializations = searchParams.getAll("specialization");
    if (specializations.length > 0) {
      where.specializations = { hasSome: specializations };
    }

    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    if (minPrice || maxPrice) {
      where.sessionPrice = {};
      if (minPrice) where.sessionPrice.gte = parseFloat(minPrice);
      if (maxPrice) where.sessionPrice.lte = parseFloat(maxPrice);
    }

    const minRating = searchParams.get("minRating");
    if (minRating) {
      where.averageRating = { gte: parseFloat(minRating) };
    }

    const offersIntro = searchParams.get("offersIntro");
    if (offersIntro === "true") {
      where.offersFreefIntro = true;
    }

    // Sort
    const sortBy = searchParams.get("sortBy") ?? "rating";
    const orderBy: Prisma.CoachMentorProfileOrderByWithRelationInput =
      sortBy === "price_asc"
        ? { sessionPrice: "asc" }
        : sortBy === "price_desc"
        ? { sessionPrice: "desc" }
        : sortBy === "experience"
        ? { experienceYears: "desc" }
        : sortBy === "popular"
        ? { totalSessions: "desc" }
        : { averageRating: "desc" };

    const [profiles, total] = await prisma.$transaction([
      prisma.coachMentorProfile.findMany({
        where,
        orderBy,
        skip,
        take: pageSize,
        select: {
          id: true,
          userId: true,
          type: true,
          bio: true,
          specializations: true,
          icfLevel: true,
          icfCertificateVerified: true,
          sessionPrice: true,
          currency: true,
          averageRating: true,
          reviewCount: true,
          totalSessions: true,
          totalHours: true,
          offersFreefIntro: true,
          experienceYears: true,
          status: true,
          user: {
            select: {
              firstName: true,
              lastName: true,
              avatarUrl: true,
            },
          },
        },
      }),
      prisma.coachMentorProfile.count({ where }),
    ]);

    const items = profiles.map((p) => ({
      id: p.id,
      userId: p.userId,
      firstName: p.user.firstName,
      lastName: p.user.lastName,
      avatarUrl: p.user.avatarUrl,
      type: p.type,
      bio: p.bio,
      specializations: p.specializations,
      icfLevel: p.icfLevel,
      icfCertificateVerified: p.icfCertificateVerified,
      sessionPrice: Number(p.sessionPrice),
      currency: p.currency,
      averageRating: Number(p.averageRating),
      reviewCount: p.reviewCount,
      totalSessions: p.totalSessions,
      totalHours: Number(p.totalHours),
      offersFreefIntro: p.offersFreefIntro,
      experienceYears: p.experienceYears,
      status: p.status,
    }));

    return apiSuccess({
      items,
      pagination: buildPagination(total, page, pageSize),
    });
  } catch (error) {
    return apiServerError(error);
  }
}
