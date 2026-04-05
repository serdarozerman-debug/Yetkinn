import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { prisma } from "@yetkinn/database";

// Default settings values
const DEFAULT_SETTINGS = {
  commissionRate: 15,
  coachProPlanPrice: 499,
  coachStarterLimit: 10,
  cancelPolicy24h: 100,
  cancelPolicySameDay: 50,
  introSessionMinutes: 15,
  sessionDurationDefault: 50,
  packageSizes: [4, 8, 12],
  packageDiscounts: [10, 15, 20],
  platformName: "Yetkinn",
  supportEmail: "destek@yetkinn.com",
  kvkkEmail: "kvkk@yetkinn.com",
};

const SETTING_KEYS = [
  "commissionRate",
  "coachProPlanPrice",
  "coachStarterLimit",
  "cancelPolicy24h",
  "cancelPolicySameDay",
  "introSessionMinutes",
  "sessionDurationDefault",
  "packageSizes",
  "packageDiscounts",
  "platformName",
  "supportEmail",
  "kvkkEmail",
];

// GET /api/admin/settings - Fetch all platform settings
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    // Only ADMIN can access settings
    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Forbidden - Admin access required" }, { status: 403 });
    }

    // Fetch all settings from DB
    const settings = await prisma.platformSetting.findMany({
      where: { key: { in: SETTING_KEYS } },
    });

    // Merge with defaults
    const settingsMap = new Map(settings.map((s) => [s.key, s.value]));
    const mergedSettings = {
      commissionRate: settingsMap.get("commissionRate") ?? DEFAULT_SETTINGS.commissionRate,
      coachProPlanPrice: settingsMap.get("coachProPlanPrice") ?? DEFAULT_SETTINGS.coachProPlanPrice,
      coachStarterLimit: settingsMap.get("coachStarterLimit") ?? DEFAULT_SETTINGS.coachStarterLimit,
      cancelPolicy24h: settingsMap.get("cancelPolicy24h") ?? DEFAULT_SETTINGS.cancelPolicy24h,
      cancelPolicySameDay: settingsMap.get("cancelPolicySameDay") ?? DEFAULT_SETTINGS.cancelPolicySameDay,
      introSessionMinutes: settingsMap.get("introSessionMinutes") ?? DEFAULT_SETTINGS.introSessionMinutes,
      sessionDurationDefault: settingsMap.get("sessionDurationDefault") ?? DEFAULT_SETTINGS.sessionDurationDefault,
      packageSizes: settingsMap.get("packageSizes") ?? DEFAULT_SETTINGS.packageSizes,
      packageDiscounts: settingsMap.get("packageDiscounts") ?? DEFAULT_SETTINGS.packageDiscounts,
      platformName: settingsMap.get("platformName") ?? DEFAULT_SETTINGS.platformName,
      supportEmail: settingsMap.get("supportEmail") ?? DEFAULT_SETTINGS.supportEmail,
      kvkkEmail: settingsMap.get("kvkkEmail") ?? DEFAULT_SETTINGS.kvkkEmail,
    };

    return NextResponse.json({ success: true, data: mergedSettings });
  } catch (error) {
    console.error("[ADMIN_SETTINGS_GET]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

// PATCH /api/admin/settings - Update platform settings
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    // Only ADMIN can update settings
    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Forbidden - Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const updates: Record<string, unknown> = {};

    // Validate and prepare updates
    if (body.commissionRate !== undefined) {
      const val = Number(body.commissionRate);
      if (val < 0 || val > 50) {
        return NextResponse.json({ success: false, error: "Commission rate must be between 0-50" }, { status: 400 });
      }
      updates.commissionRate = val;
    }

    if (body.coachProPlanPrice !== undefined) {
      const val = Number(body.coachProPlanPrice);
      if (val < 0) {
        return NextResponse.json({ success: false, error: "Plan price cannot be negative" }, { status: 400 });
      }
      updates.coachProPlanPrice = val;
    }

    if (body.coachStarterLimit !== undefined) {
      const val = Number(body.coachStarterLimit);
      if (val < 0) {
        return NextResponse.json({ success: false, error: "Starter limit cannot be negative" }, { status: 400 });
      }
      updates.coachStarterLimit = val;
    }

    if (body.cancelPolicy24h !== undefined) {
      const val = Number(body.cancelPolicy24h);
      if (val < 0 || val > 100) {
        return NextResponse.json({ success: false, error: "Refund percentage must be between 0-100" }, { status: 400 });
      }
      updates.cancelPolicy24h = val;
    }

    if (body.cancelPolicySameDay !== undefined) {
      const val = Number(body.cancelPolicySameDay);
      if (val < 0 || val > 100) {
        return NextResponse.json({ success: false, error: "Refund percentage must be between 0-100" }, { status: 400 });
      }
      updates.cancelPolicySameDay = val;
    }

    if (body.introSessionMinutes !== undefined) {
      const val = Number(body.introSessionMinutes);
      if (val < 5 || val > 60) {
        return NextResponse.json({ success: false, error: "Intro session must be between 5-60 minutes" }, { status: 400 });
      }
      updates.introSessionMinutes = val;
    }

    if (body.sessionDurationDefault !== undefined) {
      const val = Number(body.sessionDurationDefault);
      if (val < 10 || val > 120) {
        return NextResponse.json({ success: false, error: "Session duration must be between 10-120 minutes" }, { status: 400 });
      }
      updates.sessionDurationDefault = val;
    }

    if (body.packageSizes !== undefined) {
      if (!Array.isArray(body.packageSizes) || !body.packageSizes.every((n: unknown) => typeof n === "number" && n > 0)) {
        return NextResponse.json({ success: false, error: "Package sizes must be an array of positive numbers" }, { status: 400 });
      }
      updates.packageSizes = body.packageSizes;
    }

    if (body.packageDiscounts !== undefined) {
      if (!Array.isArray(body.packageDiscounts) || !body.packageDiscounts.every((n: unknown) => typeof n === "number" && n >= 0 && n <= 100)) {
        return NextResponse.json({ success: false, error: "Package discounts must be an array of 0-100 numbers" }, { status: 400 });
      }
      updates.packageDiscounts = body.packageDiscounts;
    }

    if (body.platformName !== undefined) {
      if (typeof body.platformName !== "string" || body.platformName.length < 1 || body.platformName.length > 50) {
        return NextResponse.json({ success: false, error: "Platform name must be 1-50 characters" }, { status: 400 });
      }
      updates.platformName = body.platformName.trim();
    }

    if (body.supportEmail !== undefined) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (typeof body.supportEmail !== "string" || !emailRegex.test(body.supportEmail)) {
        return NextResponse.json({ success: false, error: "Invalid support email" }, { status: 400 });
      }
      updates.supportEmail = body.supportEmail.trim();
    }

    if (body.kvkkEmail !== undefined) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (typeof body.kvkkEmail !== "string" || !emailRegex.test(body.kvkkEmail)) {
        return NextResponse.json({ success: false, error: "Invalid KVKK email" }, { status: 400 });
      }
      updates.kvkkEmail = body.kvkkEmail.trim();
    }

    // Upsert each setting
    const updatePromises = Object.entries(updates).map(([key, value]) =>
      prisma.platformSetting.upsert({
        where: { key },
        create: {
          key,
          value: value as object,
          updatedBy: session.user.id,
        },
        update: {
          value: value as object,
          updatedBy: session.user.id,
        },
      })
    );

    await Promise.all(updatePromises);

    return NextResponse.json({ success: true, data: updates });
  } catch (error) {
    console.error("[ADMIN_SETTINGS_PATCH]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
