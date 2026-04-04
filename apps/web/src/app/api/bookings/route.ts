import { NextRequest } from "next/server";
import { auth } from "../../../../auth";
import { prisma } from "@yetkinn/database";
import { CreateBookingSchema } from "@/lib/validations/booking";
import {
  apiSuccess,
  apiError,
  apiUnauthorized,
  apiServerError,
  apiValidationError,
  calculateCommission,
  parsePagination,
  buildPagination,
} from "@/lib/utils/api";

// GET /api/bookings — List bookings for current user
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();

    const { searchParams } = req.nextUrl;
    const { page, pageSize, skip } = parsePagination(searchParams);
    const status = searchParams.get("status");
    const role = session.user.role;

    let where: any = {};

    if (role === "USER") {
      where.userId = session.user.id;
    } else if (["COACH", "MENTOR"].includes(role)) {
      // Coach/mentor sees bookings for their sessions
      const profile = await prisma.coachMentorProfile.findUnique({
        where: { userId: session.user.id },
        select: { id: true },
      });
      if (!profile) return apiError("Profil bulunamadı", 404);
      where.session = { coachMentorId: profile.id };
    }

    if (status) where.status = status;

    const [bookings, total] = await prisma.$transaction([
      prisma.booking.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        select: {
          id: true,
          status: true,
          createdAt: true,
          session: {
            select: {
              id: true,
              scheduledAt: true,
              durationMinutes: true,
              meetingPlatform: true,
              meetingLink: true,
              status: true,
              price: true,
              notes: true,
              icfLogged: true,
              coachMentor: {
                select: {
                  id: true,
                  type: true,
                  icfLevel: true,
                  averageRating: true,
                  user: { select: { firstName: true, lastName: true, avatarUrl: true, id: true } },
                },
              },
              user: {
                select: { firstName: true, lastName: true, avatarUrl: true, id: true, email: true },
              },
            },
          },
        },
      }),
      prisma.booking.count({ where }),
    ]);

    return apiSuccess({
      items: bookings,
      pagination: buildPagination(total, page, pageSize),
    });
  } catch (error) {
    return apiServerError(error);
  }
}

// POST /api/bookings — Create a booking
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();

    const body = await req.json();
    const parsed = CreateBookingSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const { coachMentorId, scheduledAt, durationMinutes, meetingPlatform, packageId } =
      parsed.data;

    // Validate coach profile
    const profile = await prisma.coachMentorProfile.findFirst({
      where: { id: coachMentorId, status: "APPROVED" },
    });
    if (!profile) return apiError("Koç/Mentor bulunamadı", 404);

    // Prevent self-booking
    if (profile.userId === session.user.id) {
      return apiError("Kendinizi rezerve edemezsiniz", 400);
    }

    // Check for time conflict
    const scheduledDate = new Date(scheduledAt);
    const endTime = new Date(scheduledDate.getTime() + durationMinutes * 60 * 1000);

    const conflict = await prisma.session.findFirst({
      where: {
        coachMentorId,
        status: { in: ["SCHEDULED", "IN_PROGRESS"] },
        scheduledAt: {
          gte: new Date(scheduledDate.getTime() - durationMinutes * 60 * 1000),
          lt: endTime,
        },
      },
    });
    if (conflict) return apiError("Bu saat diliminde başka bir seans mevcut", 409);

    const price = Number(profile.sessionPrice);
    const { commissionAmount, coachPayout } = calculateCommission(price);

    // Create session + booking in a transaction
    const booking = await prisma.$transaction(async (tx) => {
      const newSession = await tx.session.create({
        data: {
          coachMentorId,
          userId: session.user.id,
          scheduledAt: scheduledDate,
          durationMinutes,
          meetingPlatform: meetingPlatform as any,
          type: packageId ? "PACKAGE" : "SINGLE",
          packageId: packageId ?? null,
          price,
          commissionAmount,
          coachPayout,
          status: "SCHEDULED",
        },
      });

      const newBooking = await tx.booking.create({
        data: {
          sessionId: newSession.id,
          userId: session.user.id,
          status: "CONFIRMED",
        },
        include: {
          session: {
            include: {
              coachMentor: {
                include: { user: { select: { firstName: true, lastName: true, email: true } } },
              },
            },
          },
        },
      });

      return newBooking;
    });

    return apiSuccess(booking, 201);
  } catch (error) {
    return apiServerError(error);
  }
}
