// ============================================================
// Zoom Integration
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../../auth";
import { prisma } from "@yetkinn/database";

const ZOOM_CLIENT_ID = process.env.ZOOM_CLIENT_ID;
const ZOOM_CLIENT_SECRET = process.env.ZOOM_CLIENT_SECRET;
const ZOOM_ACCOUNT_ID = process.env.ZOOM_ACCOUNT_ID;
const REDIRECT_URI = `${process.env.NEXT_PUBLIC_APP_URL}/api/integrations/zoom/callback`;

// GET /api/integrations/zoom — Get OAuth URL or status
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

      const zoomAccount = user?.accounts.find((a) => a.provider === "zoom");

      return NextResponse.json({
        success: true,
        data: {
          connected: !!zoomAccount,
          hasZoomScope: zoomAccount?.accessToken ? true : false,
        },
      });
    }

    // Generate OAuth URL
    const state = Buffer.from(JSON.stringify({ userId: session.user.id })).toString("base64");

    const authUrl = new URL("https://zoom.us/oauth/authorize");
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("client_id", ZOOM_CLIENT_ID || "");
    authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
    authUrl.searchParams.set("state", state);

    return NextResponse.json({
      success: true,
      data: { authUrl: authUrl.toString() },
    });
  } catch (error) {
    console.error("[ZOOM_GET]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

// POST /api/integrations/zoom — Create meeting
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

    // Get Zoom tokens
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { accounts: true },
    });

    const zoomAccount = user?.accounts.find((a) => a.provider === "zoom");

    if (!zoomAccount?.accessToken) {
      return NextResponse.json({
        success: false,
        error: "Zoom hesabı bağlı değil",
        needsAuth: true,
      });
    }

    // Create Zoom meeting
    const start = new Date(startTime);
    
    const meetingBody = {
      topic: title || "Koçluk Seansı",
      type: 2, // Scheduled meeting
      start_time: start.toISOString(),
      duration: durationMinutes,
      timezone: "Europe/Istanbul",
      agenda: description || "Yetkinn platform üzerinden planlanan koçluk seansı",
      settings: {
        host_video: true,
        participant_video: true,
        join_before_host: false,
        mute_upon_entry: true,
        waiting_room: true,
      },
    };

    // Get user's Zoom user ID first
    const userResponse = await fetch("https://api.zoom.us/v2/users/me", {
      headers: {
        Authorization: `Bearer ${zoomAccount.accessToken}`,
      },
    });

    const userData = await userResponse.json();

    if (!userResponse.ok) {
      return NextResponse.json({
        success: false,
        error: "Zoom kullanıcı bilgisi alınamadı",
        needsAuth: true,
      });
    }

    const response = await fetch(`https://api.zoom.us/v2/users/${userData.id}/meetings`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${zoomAccount.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(meetingBody),
    });

    const meetingData = await response.json();

    if (!response.ok) {
      return NextResponse.json({
        success: false,
        error: meetingData.message || "Zoom meeting oluşturulamadı",
      });
    }

    const zoomLink = meetingData.join_url;
    const meetingId = meetingData.id;

    // Update session with zoom link
    await prisma.session.update({
      where: { id: sessionId },
      data: {
        meetingLink: zoomLink,
        meetingPlatform: "ZOOM",
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        zoomLink,
        meetingId: String(meetingId),
        password: meetingData.password,
        startUrl: meetingData.start_url,
      },
    });
  } catch (error) {
    console.error("[ZOOM_POST]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

// DELETE /api/integrations/zoom — Disconnect
export async function DELETE() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await prisma.oAuthAccount.deleteMany({
      where: { userId: session.user.id, provider: "zoom" },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[ZOOM_DELETE]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
