import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../auth";
import { prisma } from "@yetkinn/database";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id: reviewId } = await params;
    const { response } = await req.json();

    if (!response?.trim()) {
      return NextResponse.json(
        { success: false, error: "Yanıt metni boş olamaz." },
        { status: 400 }
      );
    }

    // Find the review and verify the coach/mentor is the reviewee
    const review = await prisma.review.findUnique({
      where: { id: reviewId },
      include: { reviewee: { select: { id: true } } },
    });

    if (!review) {
      return NextResponse.json(
        { success: false, error: "Değerlendirme bulunamadı." },
        { status: 404 }
      );
    }

    // Only the reviewee (coach/mentor) or an admin can respond
    if (review.reviewee.id !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Bu değerlendirmeye yanıt verme yetkiniz yok." },
        { status: 403 }
      );
    }

    const updated = await prisma.review.update({
      where: { id: reviewId },
      data: { response: response.trim() },
      select: { id: true, response: true },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error("[REVIEW_RESPOND]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
