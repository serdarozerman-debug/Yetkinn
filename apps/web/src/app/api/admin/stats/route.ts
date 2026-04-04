import { auth } from "../../../../../auth";
import { prisma } from "@yetkinn/database";
import { apiSuccess, apiUnauthorized, apiForbidden, apiServerError } from "@/lib/utils/api";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();
    if (session.user.role !== "ADMIN") return apiForbidden();

    const [
      totalUsers,
      totalCoaches,
      totalSessions,
      completedSessions,
      pendingApplications,
      totalRevenue,
    ] = await prisma.$transaction([
      prisma.user.count({ where: { role: "USER" } }),
      prisma.coachMentorProfile.count({ where: { status: "APPROVED" } }),
      prisma.session.count(),
      prisma.session.count({ where: { status: "COMPLETED" } }),
      prisma.coachMentorProfile.count({ where: { status: "PENDING" } }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: { status: "COMPLETED" },
      }),
    ]);

    // Monthly session trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlySessions = await prisma.session.groupBy({
      by: ["scheduledAt"],
      where: {
        status: "COMPLETED",
        scheduledAt: { gte: sixMonthsAgo },
      },
      _count: true,
    });

    return apiSuccess({
      totalUsers,
      totalCoaches,
      totalSessions,
      completedSessions,
      pendingApplications,
      totalRevenue: Number(totalRevenue._sum.amount ?? 0),
      completionRate:
        totalSessions > 0
          ? Math.round((completedSessions / totalSessions) * 100)
          : 0,
    });
  } catch (error) {
    return apiServerError(error);
  }
}
