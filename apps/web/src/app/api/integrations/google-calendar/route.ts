// ============================================================
// Google Calendar Integration
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../../auth";
import { prisma } from "@yetkinn/database";

// GET /api/integrations/google-calendar — Get sync status
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");

    // Get upcoming sessions to sync
    if (action === "sync") {
      return syncUpcomingSessions(session.user.id);
    }

    // Check status
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { accounts: true },
    });

    const googleAccount = user?.accounts.find(
      (a) => a.provider === "google-meet" || a.provider === "google"
    );

    return NextResponse.json({
      success: true,
      data: {
        connected: !!googleAccount,
        hasCalendarScope: !!googleAccount?.accessToken,
      },
    });
  } catch (error) {
    console.error("[GOOGLE_CALENDAR_GET]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

// POST /api/integrations/google-calendar — Sync session to calendar
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await req.json();

    if (!sessionId) {
      return NextResponse.json({ success: false, error: "sessionId gerekli" }, { status: 400 });
    }

    // Get Google tokens
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { accounts: true },
    });

    const googleAccount = user?.accounts.find(
      (a) => a.provider === "google-meet" || a.provider === "google"
    );

    if (!googleAccount?.accessToken) {
      return NextResponse.json({
        success: false,
        error: "Google hesabı bağlı değil",
        needsAuth: true,
      });
    }

    // Get session details
    const coachingSession = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        coachMentor: {
          include: { user: { select: { firstName: true, lastName: true } } },
        },
      },
    });

    if (!coachingSession) {
      return NextResponse.json({ success: false, error: "Seans bulunamadı" }, { status: 404 });
    }

    // Create calendar event
    const start = new Date(coachingSession.scheduledAt);
    const end = new Date(start.getTime() + coachingSession.durationMinutes * 60 * 1000);

    const eventBody = {
      summary: `Koçluk Seansı - ${coachingSession.coachMentor.user.firstName} ${coachingSession.coachMentor.user.lastName}`,
      description: `Yetkinn platform üzerinden planlanan koçluk seansı.\n\nDanışan: ${coachingSession.user.firstName} ${coachingSession.user.lastName}`,
      start: {
        dateTime: start.toISOString(),
        timeZone: "Europe/Istanbul",
      },
      end: {
        dateTime: end.toISOString(),
        timeZone: "Europe/Istanbul",
      },
      attendees: [
        { email: coachingSession.user.email, displayName: `${coachingSession.user.firstName} ${coachingSession.user.lastName}` },
      ],
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 24 * 60 },
          { method: "popup", minutes: 60 },
          { method: "popup", minutes: 15 },
        ],
      },
    };

    const response = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${googleAccount.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(eventBody),
      }
    );

    const eventData = await response.json();

    if (!response.ok) {
      return NextResponse.json({
        success: false,
        error: eventData.error?.message || "Calendar API hatası",
        needsAuth: eventData.error?.code === 401,
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        eventId: eventData.id,
        calendarUrl: eventData.htmlLink,
      },
    });
  } catch (error) {
    console.error("[GOOGLE_CALENDAR_POST]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

// Sync all upcoming sessions
async function syncUpcomingSessions(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { accounts: true, sessionsAsUser: { where: { status: "SCHEDULED" } } },
  });

  const googleAccount = user?.accounts.find(
    (a) => a.provider === "google-meet" || a.provider === "google"
  );

  if (!googleAccount?.accessToken) {
    return NextResponse.json({
      success: false,
      error: "Google hesabı bağlı değil",
      needsAuth: true,
    });
  }

  const sessions = user?.sessionsAsUser || [];
  let synced = 0;

  for (const s of sessions) {
    try {
      const start = new Date(s.scheduledAt);
      if (start < new Date()) continue; // Skip past sessions

      const eventBody = {
        summary: `Koçluk Seansı`,
        start: {
          dateTime: start.toISOString(),
          timeZone: "Europe/Istanbul",
        },
        end: {
          dateTime: new Date(start.getTime() + s.durationMinutes * 60 * 1000).toISOString(),
          timeZone: "Europe/Istanbul",
        },
      };

      const response = await fetch(
        "https://www.googleapis.com/calendar/v3/calendars/primary/events",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${googleAccount.accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(eventBody),
        }
      );

      if (response.ok) synced++;
    } catch {
      // Continue with next session
    }
  }

  return NextResponse.json({
    success: true,
    data: { synced, total: sessions.length },
  });
}
