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
      include: { packages: { orderBy: { sessionCount: "asc" } } },
    });

    if (!profile) {
      return NextResponse.json({ success: false, error: "Profil bulunamadı" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: profile.packages.map((p) => ({
        id: p.id,
        sessionCount: p.sessionCount,
        totalPrice: Number(p.totalPrice),
        discountPercentage: Number(p.discountPercentage),
        status: p.status,
        sessionsUsed: p.sessionsUsed,
        sessionsRemaining: p.sessionsRemaining,
      })),
    });
  } catch (error) {
    console.error("[PACKAGES_GET]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { sessionCount, totalPrice, discountPercentage } = await req.json();
    if (!sessionCount || !totalPrice) {
      return NextResponse.json({ success: false, error: "sessionCount ve totalPrice gereklidir" }, { status: 400 });
    }

    const profile = await prisma.coachMentorProfile.findUnique({
      where: { userId: session.user.id },
    });
    if (!profile) {
      return NextResponse.json({ success: false, error: "Profil bulunamadı" }, { status: 404 });
    }

    const pkg = await prisma.package.create({
      data: {
        coachMentorId: profile.id,
        sessionCount,
        totalPrice,
        discountPercentage: discountPercentage ?? 0,
        sessionsRemaining: sessionCount,
      },
    });

    return NextResponse.json({ success: true, data: pkg }, { status: 201 });
  } catch (error) {
    console.error("[PACKAGES_POST]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "id gereklidir" }, { status: 400 });
    }

    const profile = await prisma.coachMentorProfile.findUnique({
      where: { userId: session.user.id },
    });
    if (!profile) {
      return NextResponse.json({ success: false, error: "Profil bulunamadı" }, { status: 404 });
    }

    await prisma.package.deleteMany({
      where: { id, coachMentorId: profile.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[PACKAGES_DELETE]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
