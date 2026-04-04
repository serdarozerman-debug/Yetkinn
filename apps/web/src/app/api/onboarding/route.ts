import { NextRequest } from "next/server";
import { auth } from "../../../../auth";
import { prisma } from "@yetkinn/database";
import { apiSuccess, apiUnauthorized, apiServerError } from "@/lib/utils/api";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiUnauthorized();

    const body = await req.json();

    await prisma.user.update({
      where: { id: session.user.id },
      data: { onboardingAnswers: body },
    });

    return apiSuccess({ message: "Onboarding tamamlandı" });
  } catch (error) {
    return apiServerError(error);
  }
}
