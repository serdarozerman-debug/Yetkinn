import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@yetkinn/database";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    if (!["COACH", "MENTOR"].includes(session.user.role)) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const profile = await prisma.coachMentorProfile.findUnique({
      where: { userId: session.user.id },
    });
    if (!profile) {
      return NextResponse.json({ success: false, error: "Profil bulunamadı." }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const period = searchParams.get("period") ?? "month"; // month | year | all

    let dateFrom: Date;
    const now = new Date();

    if (period === "month") {
      dateFrom = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (period === "year") {
      dateFrom = new Date(now.getFullYear(), 0, 1);
    } else {
      dateFrom = new Date(0);
    }

    // Get completed sessions with earnings
    const sessions = await prisma.session.findMany({
      where: {
        coachMentorId: profile.id,
        status: "COMPLETED",
        scheduledAt: { gte: dateFrom },
      },
      select: {
        id: true,
        scheduledAt: true,
        price: true,
        commissionAmount: true,
        coachPayout: true,
        durationMinutes: true,
        user: {
          select: { firstName: true, lastName: true },
        },
      },
      orderBy: { scheduledAt: "desc" },
    });

    // Monthly breakdown for chart
    const monthlyBreakdown: Record<string, { sessions: number; earnings: number }> = {};
    for (const s of sessions) {
      const key = new Date(s.scheduledAt).toLocaleDateString("tr-TR", { month: "short", year: "numeric" });
      if (!monthlyBreakdown[key]) monthlyBreakdown[key] = { sessions: 0, earnings: 0 };
      monthlyBreakdown[key].sessions++;
      monthlyBreakdown[key].earnings += Number(s.coachPayout);
    }

    const totalEarnings = sessions.reduce((sum, s) => sum + Number(s.coachPayout), 0);
    const totalSessions = sessions.length;
    const totalHours = sessions.reduce((sum, s) => sum + s.durationMinutes / 60, 0);
    const platformCommission = sessions.reduce((sum, s) => sum + Number(s.commissionAmount), 0);

    // All-time stats
    const allTimeStats = await prisma.session.aggregate({
      where: { coachMentorId: profile.id, status: "COMPLETED" },
      _sum: { coachPayout: true, commissionAmount: true },
      _count: { id: true },
    });

    return NextResponse.json({
      success: true,
      data: {
        period,
        totalEarnings,
        totalSessions,
        totalHours: Math.round(totalHours * 10) / 10,
        platformCommission,
        monthlyBreakdown: Object.entries(monthlyBreakdown).map(([month, data]) => ({ month, ...data })),
        recentSessions: sessions.slice(0, 20).map((s) => ({
          id: s.id,
          date: s.scheduledAt,
          clientName: `${s.user.firstName} ${s.user.lastName}`,
          durationMinutes: s.durationMinutes,
          price: Number(s.price),
          commission: Number(s.commissionAmount),
          payout: Number(s.coachPayout),
        })),
        allTime: {
          totalEarnings: Number(allTimeStats._sum.coachPayout ?? 0),
          totalSessions: allTimeStats._count.id,
          totalCommission: Number(allTimeStats._sum.commissionAmount ?? 0),
        },
      },
    });
  } catch (error) {
    console.error("[COACH_EARNINGS_GET]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
