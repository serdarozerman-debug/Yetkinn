import { NextRequest } from "next/server";
import { createHash } from "crypto";
import { prisma } from "@yetkinn/database";
import { RegisterSchema } from "@/lib/validations/auth";
import {
  apiSuccess,
  apiError,
  apiValidationError,
  apiServerError,
} from "@/lib/utils/api";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) return apiValidationError(parsed.error);

    const { email, password, firstName, lastName, role } = parsed.data;

    // Check if user exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return apiError("Bu e-posta adresi zaten kullanılıyor", 409);
    }

    // Hash password (production: use bcrypt/argon2)
    const passwordHash = createHash("sha256").update(password).digest("hex");

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        role: role as any,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
      },
    });

    return apiSuccess(
      {
        user,
        message: "Hesabınız oluşturuldu. Lütfen e-postanızı doğrulayın.",
      },
      201
    );
  } catch (error) {
    return apiServerError(error);
  }
}
