import { NextRequest } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@yetkinn/database";
import { RescheduleBookingSchema } from "@/lib/validations/booking";
import {
  apiSuccess,
  apiError,
  apiUnauthorized,
  apiForbidden,
  apiNotFound,
  apiServerError,
  apiValidationError,
  calculateRefund,
} from "@/lib/utils/api";

// PATCH /api/bookings/[id] — Reschedule
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();

    const { id } = await params;
    const body = await req.json();
    const parsed = RescheduleBookingSchema.safeParse({ bookingId: id, ...body });
    if (!parsed.success) return apiValidationError(parsed.error);

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { session: true },
    });

    if (!booking) return apiNotFound("Rezervasyon");
    if (booking.userId !== session.user.id) return apiForbidden();
    if (booking.status !== "CONFIRMED") {
      return apiError("Bu rezervasyon yeniden planlanamaz", 400);
    }

    const newDate = new Date(parsed.data.newScheduledAt);
    const hoursUntil = (booking.session.scheduledAt.getTime() - Date.now()) / 3_600_000;
    if (hoursUntil < 24) {
      return apiError("Seansı 24 saatten az önce yeniden planlayamazsınız", 400);
    }

    const updated = await prisma.session.update({
      where: { id: booking.sessionId },
      data: { scheduledAt: newDate },
    });

    return apiSuccess(updated);
  } catch (error) {
    return apiServerError(error);
  }
}

// DELETE /api/bookings/[id] — Cancel
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();

    const { id } = await params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { session: true },
    });

    if (!booking) return apiNotFound("Rezervasyon");

    // Allow cancellation by user or coach
    const isOwner = booking.userId === session.user.id;
    const isCoachProfile = await prisma.coachMentorProfile.findFirst({
      where: { id: booking.session.coachMentorId, userId: session.user.id },
    });
    if (!isOwner && !isCoachProfile && session.user.role !== "ADMIN") {
      return apiForbidden();
    }

    if (booking.status === "CANCELLED") {
      return apiError("Bu rezervasyon zaten iptal edilmiş", 400);
    }

    const refundAmount = calculateRefund(
      Number(booking.session.price),
      booking.session.scheduledAt
    );

    await prisma.$transaction([
      prisma.booking.update({
        where: { id },
        data: { status: "CANCELLED" },
      }),
      prisma.session.update({
        where: { id: booking.sessionId },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
          cancelledBy: isOwner ? "USER" : "COACH_MENTOR",
        },
      }),
    ]);

    return apiSuccess({
      message: "Rezervasyon iptal edildi",
      refundAmount,
      refundNote:
        refundAmount === Number(booking.session.price)
          ? "Tam iade yapılacak"
          : refundAmount > 0
          ? "%50 iade yapılacak"
          : "İade yapılmayacak",
    });
  } catch (error) {
    return apiServerError(error);
  }
}
