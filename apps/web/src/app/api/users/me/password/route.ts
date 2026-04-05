import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../auth";
import { prisma } from "@yetkinn/database";
import { createHash } from "crypto";

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { currentPassword, newPassword } = await req.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, error: "Mevcut şifre ve yeni şifre gereklidir." },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { success: false, error: "Yeni şifre en az 8 karakter olmalıdır." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { passwordHash: true },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: "Kullanıcı bulunamadı." }, { status: 404 });
    }

    // Google OAuth users may not have a password
    if (!user.passwordHash) {
      return NextResponse.json(
        { success: false, error: "Google ile giriş yapıyorsanız şifre değiştiremezsiniz." },
        { status: 400 }
      );
    }

    // Verify current password (SHA256 — matches auth config)
    const currentHash = createHash("sha256").update(currentPassword).digest("hex");
    if (currentHash !== user.passwordHash) {
      return NextResponse.json(
        { success: false, error: "Mevcut şifre hatalı." },
        { status: 400 }
      );
    }

    // Hash new password
    const newHash = createHash("sha256").update(newPassword).digest("hex");

    await prisma.user.update({
      where: { id: session.user.id },
      data: { passwordHash: newHash },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[PASSWORD_CHANGE]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
