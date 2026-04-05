// ============================================================
// Google Meet Integration
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../../auth";
import { prisma } from "@yetkinn/database";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_MEET_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_MEET_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = `${process.env.NEXT_PUBLIC_APP_URL}/api/integrations/google-meet/callback`;

// GET /api/integrations/google-meet — Get OAuth URL or status
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");

    // Check integration status
    if (action === "status") {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { accounts: true },
      });

      const googleAccount = user?.accounts.find((a) => a.provider === "google-meet");

      return NextResponse.json({
        success: true,
        data: {
          connected: !!googleAccount,
          hasCalendarScope: googleAccount?.accessToken ? true : false,
        },
      });
    }

    // Generate OAuth URL
    const scopes = [
      "https://www.googleapis.com/auth/calendar.events",
      "https://www.googleapis.com/auth/calendar",
      "https://www.googleapis.com/auth/userinfo.email",
    ].join(" ");

    const state = Buffer.from(JSON.stringify({ userId: session.user.id })).toString("base64");

    const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authUrl.searchParams.set("client_id", GOOGLE_CLIENT_ID || "");
    authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("scope", scopes);
    authUrl.searchParams.set("access_type", "offline");
    authUrl.searchParams.set("prompt", "consent");
    authUrl.searchParams.set("state", state);

    return NextResponse.json({
      success: true,
      data: { authUrl: authUrl.toString() },
    });
  } catch (error) {
    console.error("[GOOGLE_MEET_GET]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

// POST /api/integrations/google-meet — Create meeting
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId, startTime, durationMinutes = 50, title, description } = await req.json();

    if (!sessionId || !startTime) {
      return NextResponse.json({ success: false, error: "sessionId ve startTime gerekli" }, { status: 400 });
    }

    // Get Google tokens
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { accounts: true },
    });

    const googleAccount = user?.accounts.find((a) => a.provider === "google-meet");

    if (!googleAccount?.accessToken) {
      return NextResponse.json({
        success: false,
        error: "Google hesabı bağlı değil",
        needsAuth: true,
      });
    }

    // Create Google Calendar event with Meet link
    const start = new Date(startTime);
    const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

    const eventBody = {
      summary: title || "Koçluk Seansı",
      description: description || "Yetkinn platform üzerinden planlanan koçluk seansı",
      start: {
        dateTime: start.toISOString(),
        timeZone: "Europe/Istanbul",
      },
      end: {
        dateTime: end.toISOString(),
        timeZone: "Europe/Istanbul",
      },
      conferenceData: {
        createRequest: {
          requestId: `yetkinn-${sessionId}-${Date.now()}`,
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
      attendees: [{ email: session.user.email }],
    };

    const response = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1",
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
      // Token might be expired - try refresh
      if (eventData.error?.code === 401 && googleAccount.refreshToken) {
        // TODO: Implement token refresh
        return NextResponse.json({
          success: false,
          error: "Google token süresi doldu, yeniden bağlantı gerekli",
          needsAuth: true,
        });
      }

      return NextResponse.json({
        success: false,
        error: eventData.error?.message || "Google Calendar API hatası",
      });
    }

    const meetLink = eventData.conferenceData?.entryPoints?.find(
      (e: any) => e.entryPointType === "video"
    )?.uri;

    const eventId = eventData.id;

    // Update session with meet link
    await prisma.session.update({
      where: { id: sessionId },
      data: {
        meetingLink: meetLink,
        meetingPlatform: "GOOGLE_MEET",
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        meetLink,
        eventId,
        calendarEventUrl: eventData.htmlLink,
      },
    });
  } catch (error) {
    console.error("[GOOGLE_MEET_POST]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

// DELETE /api/integrations/google-meet — Disconnect
export async function DELETE() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await prisma.oAuthAccount.deleteMany({
      where: { userId: session.user.id, provider: "google-meet" },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[GOOGLE_MEET_DELETE]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
