import { auth } from "../../../../../auth";
import { prisma } from "@yetkinn/database";
import { apiSuccess, apiError, apiUnauthorized, apiServerError } from "@/lib/utils/api";

// ICF certification hour requirements
const ICF_REQUIREMENTS = {
  ACC: { minHours: 100, minClients: 8 },
  PCC: { minHours: 500, minClients: 25 },
  MCC: { minHours: 2500, minClients: 35 },
};

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();

    if (!["COACH", "MENTOR"].includes(session.user.role)) {
      return apiError("Bu endpoint sadece koç ve mentorlar için", 403);
    }

    const profile = await prisma.coachMentorProfile.findUnique({
      where: { userId: session.user.id },
      select: {
        icfLevel: true,
        totalSessions: true,
        totalHours: true,
      },
    });

    if (!profile) {
      return apiError("Profil bulunamadı", 404);
    }

    const currentHours = Number(profile.totalHours);
    const icfLevel = profile.icfLevel;

    // Calculate progress toward next level
    let nextLevel: string | null = null;
    let hoursForNext: number | null = null;
    let hoursRemaining: number | null = null;
    let progressPercent = 100;

    if (icfLevel === "NONE" || icfLevel === "ACC") {
      const target = icfLevel === "NONE" ? ICF_REQUIREMENTS.ACC : ICF_REQUIREMENTS.PCC;
      const targetName = icfLevel === "NONE" ? "ACC" : "PCC";
      const prevHours = icfLevel === "NONE" ? 0 : ICF_REQUIREMENTS.ACC.minHours;
      nextLevel = targetName;
      hoursForNext = target.minHours;
      hoursRemaining = Math.max(0, target.minHours - currentHours);
      progressPercent = Math.min(100, Math.round(
        ((currentHours - prevHours) / (target.minHours - prevHours)) * 100
      ));
    } else if (icfLevel === "PCC") {
      nextLevel = "MCC";
      hoursForNext = ICF_REQUIREMENTS.MCC.minHours;
      hoursRemaining = Math.max(0, ICF_REQUIREMENTS.MCC.minHours - currentHours);
      progressPercent = Math.min(100, Math.round(
        ((currentHours - ICF_REQUIREMENTS.PCC.minHours) / 
         (ICF_REQUIREMENTS.MCC.minHours - ICF_REQUIREMENTS.PCC.minHours)) * 100
      ));
    }

    // Get recent logged sessions (for ICF report)
    const recentSessions = await prisma.session.findMany({
      where: {
        coachMentor: { userId: session.user.id },
        status: "COMPLETED",
        icfLogged: true,
      },
      orderBy: { scheduledAt: "desc" },
      take: 50,
      select: {
        id: true,
        scheduledAt: true,
        durationMinutes: true,
        user: { select: { firstName: true, lastName: true } },
      },
    });

    return apiSuccess({
      icfLevel,
      totalSessions: profile.totalSessions,
      totalHours: currentHours,
      nextLevel,
      hoursForNext,
      hoursRemaining,
      progressPercent,
      recentSessions: recentSessions.map((s) => ({
        id: s.id,
        date: s.scheduledAt.toISOString(),
        durationMinutes: s.durationMinutes,
        clientName: `${s.user.firstName} ${s.user.lastName}`,
      })),
    });
  } catch (error) {
    return apiServerError(error);
  }
}
