import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@yetkinn/database";
import { createHash } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const { token, password } = await req.json();

    if (!token || !password) {
      return NextResponse.json(
        { success: false, error: "Token ve şifre gereklidir." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { success: false, error: "Şifre en az 8 karakter olmalıdır." },
        { status: 400 }
      );
    }

    // Find the reset token notification
    const notification = await prisma.notification.findFirst({
      where: {
        title: "password_reset",
        body: token,
        readAt: null, // Not yet used
      },
      orderBy: { createdAt: "desc" },
    });

    if (!notification) {
      return NextResponse.json(
        { success: false, error: "Geçersiz veya süresi dolmuş sıfırlama bağlantısı." },
        { status: 400 }
      );
    }

    // Check expiry
    const data = notification.data as { expiresAt?: string } | null;
    if (data?.expiresAt && new Date(data.expiresAt) < new Date()) {
      return NextResponse.json(
        { success: false, error: "Sıfırlama bağlantısının süresi dolmuş. Lütfen yeni bir bağlantı isteyin." },
        { status: 400 }
      );
    }

    // Hash new password (using same SHA256 as auth config)
    const passwordHash = createHash("sha256").update(password).digest("hex");

    // Update user password and mark token as used
    await Promise.all([
      prisma.user.update({
        where: { id: notification.userId },
        data: { passwordHash },
      }),
      prisma.notification.update({
        where: { id: notification.id },
        data: { readAt: new Date() }, // Mark as used
      }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[RESET_PASSWORD]", error);
    return NextResponse.json({ success: false, error: "Bir hata oluştu." }, { status: 500 });
  }
}
