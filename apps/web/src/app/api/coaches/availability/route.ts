import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@yetkinn/database";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const profile = await prisma.coachMentorProfile.findUnique({
      where: { userId: session.user.id },
      select: { availabilitySchedule: true },
    });

    return NextResponse.json({
      success: true,
      data: { schedule: profile?.availabilitySchedule ?? {} },
    });
  } catch (error) {
    console.error("[AVAILABILITY_GET]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    if (!["COACH", "MENTOR"].includes(session.user.role)) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const { schedule } = await req.json();

    const profile = await prisma.coachMentorProfile.update({
      where: { userId: session.user.id },
      data: { availabilitySchedule: schedule },
      select: { availabilitySchedule: true },
    });

    return NextResponse.json({ success: true, data: { schedule: profile.availabilitySchedule } });
  } catch (error) {
    console.error("[AVAILABILITY_PATCH]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
