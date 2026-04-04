import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../auth";
import { prisma } from "@yetkinn/database";

// GET /api/reviews — list reviews for the current coach/mentor
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") ?? "1");
    const pageSize = parseInt(searchParams.get("pageSize") ?? "20");
    const minRating = searchParams.get("minRating") ? parseInt(searchParams.get("minRating")!) : undefined;

    const where: Record<string, unknown> = {
      revieweeId: session.user.id,
      status: "VISIBLE",
    };

    if (minRating) where.rating = { gte: minRating };

    const [reviews, total, avgData] = await Promise.all([
      prisma.review.findMany({
        where,
        include: {
          reviewer: {
            select: { firstName: true, lastName: true, avatarUrl: true },
          },
          session: {
            select: { scheduledAt: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.review.count({ where }),
      prisma.review.aggregate({
        where: { revieweeId: session.user.id, status: "VISIBLE" },
        _avg: { rating: true },
        _count: { id: true },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        items: reviews.map((r) => ({
          id: r.id,
          reviewerName: `${r.reviewer.firstName} ${r.reviewer.lastName}`,
          reviewerAvatar: r.reviewer.avatarUrl,
          rating: r.rating,
          comment: r.comment,
          response: r.response,
          sessionDate: r.session.scheduledAt,
          createdAt: r.createdAt,
        })),
        pagination: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) },
        averageRating: avgData._avg.rating ?? 0,
        reviewCount: avgData._count.id,
      },
    });
  } catch (error) {
    console.error("[REVIEWS_GET]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

// POST /api/reviews — submit a review for a completed session
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId, rating, comment } = await req.json();

    if (!sessionId || !rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: "sessionId ve 1-5 arası rating gereklidir." },
        { status: 400 }
      );
    }

    // Verify session exists and user participated
    const sess = await prisma.session.findFirst({
      where: {
        id: sessionId,
        userId: session.user.id,
        status: "COMPLETED",
      },
      include: { coachMentor: { include: { user: true } } },
    });

    if (!sess) {
      return NextResponse.json(
        { success: false, error: "Seans bulunamadı veya değerlendirme için uygun değil." },
        { status: 404 }
      );
    }

    // Check if already reviewed
    const existing = await prisma.review.findUnique({
      where: { sessionId_reviewerId: { sessionId, reviewerId: session.user.id } },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "Bu seansı zaten değerlendirdiniz." },
        { status: 409 }
      );
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        sessionId,
        reviewerId: session.user.id,
        revieweeId: sess.coachMentor.userId,
        rating,
        comment: comment?.trim() || null,
      },
    });

    // Update coach's average rating
    const stats = await prisma.review.aggregate({
      where: { revieweeId: sess.coachMentor.userId, status: "VISIBLE" },
      _avg: { rating: true },
      _count: { id: true },
    });

    await prisma.coachMentorProfile.update({
      where: { userId: sess.coachMentor.userId },
      data: {
        averageRating: stats._avg.rating ?? 0,
        reviewCount: stats._count.id,
      },
    });

    return NextResponse.json({ success: true, data: { id: review.id } }, { status: 201 });
  } catch (error) {
    console.error("[REVIEWS_POST]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
