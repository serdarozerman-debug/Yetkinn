// ============================================================
// Payment Gateway Integration — PayTR & Stripe
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../../auth";
import { prisma } from "@yetkinn/database";

const PAYTR_MERCHANT_ID = process.env.PAYTR_MERCHANT_ID;
const PAYTR_MERCHANT_KEY = process.env.PAYTR_MERCHANT_KEY;
const PAYTR_MERCHANT_SALT = process.env.PAYTR_MERCHANT_SALT;
const PAYTR_BASE_URL = process.env.PAYTR_BASE_URL || "https://www.paytr.com";

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

// POST /api/payments/create — Create payment session
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId, provider = "paytr" } = await req.json();

    if (!sessionId) {
      return NextResponse.json({ success: false, error: "sessionId gerekli" }, { status: 400 });
    }

    // Get session details
    const coachingSession = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true } },
        coachMentor: {
          include: { user: { select: { firstName: true, lastName: true } } },
        },
      },
    });

    if (!coachingSession) {
      return NextResponse.json({ success: false, error: "Seans bulunamadı" }, { status: 404 });
    }

    // Verify ownership
    if (coachingSession.userId !== session.user.id) {
      return NextResponse.json({ success: false, error: "Bu seans için ödeme yetkiniz yok" }, { status: 403 });
    }

    if (coachingSession.status !== "SCHEDULED") {
      return NextResponse.json({ success: false, error: "Bu seans ödemeye uygun değil" }, { status: 400 });
    }

    const amount = Number(coachingSession.price);
    const currency = coachingSession.currency || "TRY";

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        userId: session.user.id,
        sessionId: coachingSession.id,
        amount: coachingSession.price,
        currency,
        type: "SESSION",
        status: "PENDING",
      },
    });

    if (provider === "stripe" && STRIPE_SECRET_KEY) {
      return await createStripePayment(payment, coachingSession, amount, currency);
    } else {
      return await createPayTrPayment(payment, coachingSession, amount);
    }
  } catch (error) {
    console.error("[PAYMENT_CREATE]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

// ============================================================
// PayTR Integration
// ============================================================
async function createPayTrPayment(
  payment: any,
  coachingSession: any,
  amount: number
) {
  if (!PAYTR_MERCHANT_ID || !PAYTR_MERCHANT_KEY || !PAYTR_MERCHANT_SALT) {
    return NextResponse.json({
      success: false,
      error: "PayTR yapılandırması eksik",
      fallback: true,
    });
  }

  const merchantOid = payment.id;
  const email = coachingSession.user.email;
  const paymentAmount = Math.round(amount * 100); // PayTR expects cents
  const userIp = "127.0.0.1"; // In production, get from request

  // Generate token
  const crypto = require("crypto");
  const hashStr = `${PAYTR_MERCHANT_ID}${merchantOid}${paymentAmount}${email}${userIp}${PAYTR_MERCHANT_SALT}`;
  const paytrToken = crypto.createHash("md5").update(hashStr).digest("hex");

  // Create payment URL
  const paymentUrl = `${PAYTR_BASE_URL}/odeme/api/get-token`;

  const formData = new URLSearchParams({
    merchant_id: PAYTR_MERCHANT_ID,
    merchant_oid: merchantOid,
    paytr_token: paytrToken,
    email,
    payment_amount: paymentAmount.toString(),
    currency: "TL",
    user_ip: userIp,
    merchant_ok_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/sessions?payment=success`,
    merchant_fail_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/sessions?payment=fail`,
    user_name: `${coachingSession.user.firstName} ${coachingSession.user.lastName}`,
    user_phone: "",
    debug_on: process.env.NODE_ENV === "development" ? "1" : "0",
  });

  try {
    const response = await fetch(paymentUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    });

    const data = await response.json();

    if (data.status === "success" && data.token) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { paymentProvider: "paytr", paymentProviderId: data.token },
      });

      return NextResponse.json({
        success: true,
        data: {
          provider: "paytr",
          paymentUrl: `https://www.paytr.com/odeme/guvenli/${data.token}`,
          paymentId: payment.id,
        },
      });
    } else {
      return NextResponse.json({
        success: false,
        error: data.reason || "PayTR token alınamadı",
      });
    }
  } catch (err) {
    console.error("[PAYTR_ERROR]", err);
    return NextResponse.json({
      success: false,
      error: "PayTR bağlantı hatası",
    });
  }
}

// ============================================================
// Stripe Integration
// ============================================================
async function createStripePayment(
  payment: any,
  coachingSession: any,
  amount: number,
  currency: string
) {
  const stripeUrl = "https://api.stripe.com/v1/checkout/sessions";
  const amountInCents = Math.round(amount * 100);

  const formData = new URLSearchParams({
    mode: "payment",
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/sessions?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/sessions?payment=cancel`,
    "line_items[0][price_data][currency]": currency.toLowerCase(),
    "line_items[0][price_data][product_data][name]": `Koçluk Seansı - ${coachingSession.coachMentor.user.firstName} ${coachingSession.coachMentor.user.lastName}`,
    "line_items[0][price_data][unit_amount]": amountInCents.toString(),
    "line_items[0][quantity]": "1",
    client_reference_id: payment.id,
    customer_email: coachingSession.user.email,
  });

  const response = await fetch(stripeUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData.toString(),
  });

  const data = await response.json();

  if (data.url) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { paymentProvider: "stripe", paymentProviderId: data.id },
    });

    return NextResponse.json({
      success: true,
      data: {
        provider: "stripe",
        paymentUrl: data.url,
        paymentId: payment.id,
      },
    });
  } else {
    return NextResponse.json({
      success: false,
      error: data.error?.message || "Stripe session oluşturulamadı",
    });
  }
}
