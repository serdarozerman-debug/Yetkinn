import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@yetkinn/database";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      totalCoaches,
      totalSessions,
      completedSessions,
      pendingApplications,
      revenueStats,
      topCoaches,
      userGrowth30d,
      userGrowth90d,
      sessionGrowth30d,
    ] = await Promise.all([
      prisma.user.count({ where: { status: "ACTIVE" } }),
      prisma.coachMentorProfile.count({ where: { status: "APPROVED" } }),
      prisma.session.count(),
      prisma.session.count({ where: { status: "COMPLETED" } }),
      prisma.coachMentorProfile.count({ where: { status: "PENDING" } }),
      prisma.payment.aggregate({
        where: { status: "COMPLETED" },
        _sum: { amount: true },
      }),
      prisma.coachMentorProfile.findMany({
        where: { status: "APPROVED" },
        include: {
          user: { select: { firstName: true, lastName: true } },
          _count: { select: { sessions: true } },
        },
        orderBy: { totalSessions: "desc" },
        take: 5,
      }),
      prisma.user.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      prisma.user.count({ where: { createdAt: { gte: ninetyDaysAgo } } }),
      prisma.session.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    ]);

    const completionRate = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalCoaches,
          totalSessions,
          completedSessions,
          completionRate,
          pendingApplications,
        totalRevenue: Number(revenueStats._sum?.amount ?? 0),
        totalCommission: 0, // Platform commission tracked on Session model
        },
        growth: {
          newUsers30d: userGrowth30d,
          newUsers90d: userGrowth90d,
          newSessions30d: sessionGrowth30d,
        },
        topCoaches: topCoaches.map((c) => ({
          id: c.id,
          name: `${c.user.firstName} ${c.user.lastName}`,
          totalSessions: c.totalSessions,
          averageRating: Number(c.averageRating),
          reviewCount: c.reviewCount,
        })),
      },
    });
  } catch (error) {
    console.error("[ADMIN_REPORTS_GET]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
