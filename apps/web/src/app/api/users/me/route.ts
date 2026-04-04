import { auth } from "../../../../../auth";
import { prisma } from "@yetkinn/database";
import { apiSuccess, apiUnauthorized, apiServerError } from "@/lib/utils/api";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
        role: true,
        phone: true,
        timezone: true,
        language: true,
        country: true,
        onboardingAnswers: true,
        emailVerifiedAt: true,
        phoneVerifiedAt: true,
        coachMentorProfile: {
          select: {
            id: true,
            type: true,
            status: true,
            icfLevel: true,
            totalSessions: true,
            totalHours: true,
            averageRating: true,
          },
        },
      },
    });

    if (!user) return apiUnauthorized();

    return apiSuccess({
      ...user,
      hasProfile: !!user.coachMentorProfile,
      onboardingCompleted: !!user.onboardingAnswers,
    });
  } catch (error) {
    return apiServerError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();

    const body = await req.json();
    const allowed = ["firstName", "lastName", "phone", "timezone", "language", "country"];
    const data: Record<string, unknown> = {};
    for (const key of allowed) {
      if (key in body) data[key] = body[key];
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
        role: true,
        timezone: true,
        language: true,
      },
    });

    return apiSuccess(user);
  } catch (error) {
    return apiServerError(error);
  }
}
