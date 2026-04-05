// ============================================================
// Session Reminder Cron Job Handler
// ============================================================
// This API route is designed to be called by Vercel Cron Jobs
// Add to vercel.json:
// {
//   "crons": [
//     { "path": "/api/cron/session-reminders", "schedule": "0 * * * *" }
//   ]
// }
// Or use external cron services to call this endpoint hourly

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@yetkinn/database";

// CRON_SECRET should be set in environment for security
const CRON_SECRET = process.env.CRON_SECRET;

// Check authorization
function isAuthorized(req: NextRequest): boolean {
  // Vercel Cron sends authorization header
  const authHeader = req.headers.get("authorization");
  if (authHeader === `Bearer ${CRON_SECRET}`) return true;
  
  // Also check for Vercel's internal cron header
  if (req.headers.get("x-vercel-cron") === "1") return true;
  
  // Allow in development
  if (process.env.NODE_ENV === "development") return true;
  
  return false;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    const results = {
      reminders24h: 0,
      reminders1h: 0,
      reminders15m: 0,
      errors: [] as string[],
    };

    // Find bookings that need reminders
    const bookings = await prisma.booking.findMany({
      where: {
        status: "CONFIRMED",
        OR: [
          // 24h reminder not sent and session is within 24-25 hours
          {
            reminderSent24h: false,
            session: {
              scheduledAt: {
                gte: new Date(now.getTime() + 24 * 60 * 60 * 1000),
                lt: new Date(now.getTime() + 25 * 60 * 60 * 1000),
              },
              status: "SCHEDULED",
            },
          },
          // 1h reminder not sent and session is within 1-2 hours
          {
            reminderSent1h: false,
            session: {
              scheduledAt: {
                gte: new Date(now.getTime() + 60 * 60 * 1000),
                lt: new Date(now.getTime() + 2 * 60 * 60 * 1000),
              },
              status: "SCHEDULED",
            },
          },
          // 15m reminder not sent and session is within 15-30 minutes
          {
            reminderSent15m: false,
            session: {
              scheduledAt: {
                gte: new Date(now.getTime() + 15 * 60 * 1000),
                lt: new Date(now.getTime() + 30 * 60 * 1000),
              },
              status: "SCHEDULED",
            },
          },
        ],
      },
      include: {
        session: {
          include: {
            user: { select: { id: true, email: true, firstName: true, phone: true } },
            coachMentor: {
              include: { user: { select: { id: true, email: true, firstName: true, phone: true } } },
            },
          },
        },
      },
    });

    // Send reminders for each booking
    for (const booking of bookings) {
      const session = booking.session;
      const user = session.user;
      const coach = session.coachMentor.user;
      const scheduledAt = session.scheduledAt;

      try {
        // Determine which reminder to send
        const hoursUntilSession = (scheduledAt.getTime() - now.getTime()) / (60 * 60 * 1000);

        if (hoursUntilSession <= 0.5 && !booking.reminderSent15m) {
          // 15 minute reminder
          await sendReminder({
            type: "15m",
            userEmail: user.email,
            userName: user.firstName,
            coachName: coach.firstName,
            scheduledAt,
            meetingLink: session.meetingLink,
          });
          
          await prisma.booking.update({
            where: { id: booking.id },
            data: { reminderSent15m: true },
          });
          results.reminders15m++;
        } else if (hoursUntilSession <= 2 && !booking.reminderSent1h) {
          // 1 hour reminder
          await sendReminder({
            type: "1h",
            userEmail: user.email,
            userName: user.firstName,
            coachName: coach.firstName,
            scheduledAt,
            meetingLink: session.meetingLink,
          });
          
          await prisma.booking.update({
            where: { id: booking.id },
            data: { reminderSent1h: true },
          });
          results.reminders1h++;
        } else if (hoursUntilSession <= 25 && !booking.reminderSent24h) {
          // 24 hour reminder
          await sendReminder({
            type: "24h",
            userEmail: user.email,
            userName: user.firstName,
            coachName: coach.firstName,
            scheduledAt,
            meetingLink: session.meetingLink,
          });
          
          await prisma.booking.update({
            where: { id: booking.id },
            data: { reminderSent24h: true },
          });
          results.reminders24h++;
        }
      } catch (err) {
        results.errors.push(`Booking ${booking.id}: ${err}`);
      }
    }

    return NextResponse.json({
      success: true,
      timestamp: now.toISOString(),
      results,
    });
  } catch (error) {
    console.error("[CRON_SESSION_REMINDERS]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ============================================================
// Email/SMS Sending Functions
// ============================================================

async function sendReminder({
  type,
  userEmail,
  userName,
  coachName,
  scheduledAt,
  meetingLink,
}: {
  type: "24h" | "1h" | "15m";
  userEmail: string;
  userName: string;
  coachName: string;
  scheduledAt: Date;
  meetingLink: string | null;
}) {
  const timeStr = scheduledAt.toLocaleString("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Istanbul",
  });

  const typeLabels = {
    "24h": "Yarın",
    "1h": "1 Saat Sonra",
    "15m": "15 Dakika Sonra",
  };

  const subject = `Seans Hatırlatması: ${typeLabels[type]} - ${coachName} ile`;
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">Seans Hatırlatması</h2>
      <p>Merhaba ${userName},</p>
      <p>${coachName} ile olan seansınız <strong>${typeLabels[type]}</strong> başlayacak.</p>
      <p><strong>Tarih/Saat:</strong> ${timeStr}</p>
      ${meetingLink ? `<p><a href="${meetingLink}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">Toplantıya Katıl</a></p>` : ""}
      <p style="color: #666; font-size: 14px; margin-top: 24px;">
        Yetkinn — Türkiye'nin ICF odaklı koçluk platformu
      </p>
    </div>
  `;

  // Send email via SendGrid
  if (process.env.SENDGRID_API_KEY) {
    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: userEmail }] }],
        from: { email: process.env.FROM_EMAIL || "noreply@yetkinn.com", name: "Yetkinn" },
        subject,
        content: [{ type: "text/html", value: html }],
      }),
    });

    if (!response.ok) {
      throw new Error(`SendGrid error: ${response.status}`);
    }
  } else {
    console.log(`[DEV] Would send reminder email to ${userEmail}: ${subject}`);
  }

  // TODO: Send SMS via Netgsm if user has phone and 15m reminder
  // if (type === "15m" && userPhone && process.env.NETGSM_USERNAME) { ... }
}
