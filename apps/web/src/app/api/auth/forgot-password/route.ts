import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@yetkinn/database";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ success: false, error: "E-posta adresi gereklidir." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    // Always return success to prevent user enumeration
    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json({ success: true });
    }

    // Generate secure token (64 hex chars = 32 bytes)
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

    // Store token in notification metadata (using Notification table as a lightweight store)
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: "EMAIL",
        title: "password_reset",
        body: token,
        data: { expiresAt: expiresAt.toISOString() },
      },
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password?token=${token}`;

    // Send email (SendGrid integration - graceful fallback if no API key)
    if (process.env.SENDGRID_API_KEY) {
      try {
        await fetch("https://api.sendgrid.com/v3/mail/send", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            personalizations: [{ to: [{ email, name: `${user.firstName} ${user.lastName}` }] }],
            from: { email: "noreply@yetkinn.com", name: "Yetkinn" },
            subject: "Şifrenizi Sıfırlayın — Yetkinn",
            content: [
              {
                type: "text/html",
                value: `
                  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #2563eb;">Şifre Sıfırlama</h2>
                    <p>Merhaba ${user.firstName},</p>
                    <p>Yetkinn hesabınız için şifre sıfırlama talebinde bulundunuz.</p>
                    <p>
                      <a href="${resetUrl}" style="background: #2563eb; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block;">
                        Şifremi Sıfırla
                      </a>
                    </p>
                    <p style="color: #6b7280; font-size: 14px;">Bu bağlantı 1 saat geçerlidir. Bu talebi siz yapmadıysanız bu e-postayı görmezden gelebilirsiniz.</p>
                  </div>
                `,
              },
            ],
          }),
        });
      } catch {
        // Email send failed but still return success
        console.error("Failed to send password reset email");
      }
    } else {
      // Dev mode: log reset URL to console
      console.log(`[DEV] Password reset URL for ${email}: ${resetUrl}`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[FORGOT_PASSWORD]", error);
    return NextResponse.json({ success: false, error: "Bir hata oluştu." }, { status: 500 });
  }
}
