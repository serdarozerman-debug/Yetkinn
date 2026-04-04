import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../auth";
import { prisma } from "@yetkinn/database";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") ?? "1");
    const pageSize = parseInt(searchParams.get("pageSize") ?? "20");

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where: { userId: session.user.id },
        include: {
          session: {
            select: {
              scheduledAt: true,
              durationMinutes: true,
              coachMentor: {
                select: {
                  user: { select: { firstName: true, lastName: true } },
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.payment.count({ where: { userId: session.user.id } }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        items: payments.map((p) => ({
          id: p.id,
          amount: Number(p.amount),
          currency: p.currency,
          type: p.type,
          status: p.status,
          paymentProvider: p.paymentProvider,
          invoiceUrl: p.invoiceUrl,
          refundAmount: p.refundAmount ? Number(p.refundAmount) : null,
          refundReason: p.refundReason,
          refundedAt: p.refundedAt,
          createdAt: p.createdAt,
          session: p.session
            ? {
                scheduledAt: p.session.scheduledAt,
                durationMinutes: p.session.durationMinutes,
                coachName: p.session.coachMentor
                  ? `${p.session.coachMentor.user.firstName} ${p.session.coachMentor.user.lastName}`
                  : null,
              }
            : null,
        })),
        pagination: { total, page, pageSize, totalPages: Math.ceil(total / pageSize) },
      },
    });
  } catch (error) {
    console.error("[PAYMENTS_GET]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
