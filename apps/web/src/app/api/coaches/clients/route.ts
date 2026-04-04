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
      return NextResponse.json({ success: false, error: "Profil bulunamadı" }, { status: 404 });
    }

    // Get all unique clients with session stats
    const sessions = await prisma.session.findMany({
      where: { coachMentorId: profile.id },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, avatarUrl: true, email: true },
        },
      },
      orderBy: { scheduledAt: "desc" },
    });

    // Group by user
    const clientMap = new Map<string, {
      user: { id: string; firstName: string; lastName: string; avatarUrl: string | null; email: string };
      totalSessions: number;
      completedSessions: number;
      lastSessionAt: Date | null;
      upcomingSessions: number;
    }>();

    const now = new Date();
    for (const s of sessions) {
      const existing = clientMap.get(s.userId);
      if (!existing) {
        clientMap.set(s.userId, {
          user: s.user,
          totalSessions: 1,
          completedSessions: s.status === "COMPLETED" ? 1 : 0,
          lastSessionAt: s.status === "COMPLETED" ? s.scheduledAt : null,
          upcomingSessions: s.scheduledAt > now && s.status === "SCHEDULED" ? 1 : 0,
        });
      } else {
        existing.totalSessions++;
        if (s.status === "COMPLETED") {
          existing.completedSessions++;
          if (!existing.lastSessionAt || s.scheduledAt > existing.lastSessionAt) {
            existing.lastSessionAt = s.scheduledAt;
          }
        }
        if (s.scheduledAt > now && s.status === "SCHEDULED") {
          existing.upcomingSessions++;
        }
      }
    }

    const clients = Array.from(clientMap.values()).sort(
      (a, b) => (b.lastSessionAt?.getTime() ?? 0) - (a.lastSessionAt?.getTime() ?? 0)
    );

    return NextResponse.json({
      success: true,
      data: { items: clients, total: clients.length },
    });
  } catch (error) {
    console.error("[COACH_CLIENTS_GET]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
