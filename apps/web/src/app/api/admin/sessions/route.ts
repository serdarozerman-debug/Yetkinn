import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@yetkinn/database";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") ?? "1");
    const pageSize = parseInt(searchParams.get("pageSize") ?? "20");
    const status = searchParams.get("status") ?? "";

    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    const [sessions, total] = await Promise.all([
      prisma.session.findMany({
        where,
        include: {
          user: { select: { firstName: true, lastName: true } },
          coachMentor: { include: { user: { select: { firstName: true, lastName: true } } } },
        },
        orderBy: { scheduledAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.session.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        items: sessions.map((s) => ({
          id: s.id,
          scheduledAt: s.scheduledAt,
          durationMinutes: s.durationMinutes,
          status: s.status,
          price: Number(s.price),
          meetingPlatform: s.meetingPlatform,
          user: s.user,
          coachMentor: s.coachMentor,
        })),
        pagination: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) },
      },
    });
  } catch (error) {
    console.error("[ADMIN_SESSIONS_GET]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
