// ============================================================
// Payment Webhooks — PayTR & Stripe
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@yetkinn/database";
const crypto = require("crypto");

// POST /api/webhooks/payments — Handle PayTR and Stripe webhooks
export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const contentType = req.headers.get("content-type") || "";
    
    // Stripe webhook
    if (contentType.includes("application/json")) {
      return handleStripeWebhook(body);
    }
    
    // PayTR webhook (form-urlencoded)
    return handlePayTrWebhook(body);
  } catch (error) {
    console.error("[WEBHOOK_ERROR]", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}

// ============================================================
// PayTR Webhook Handler
// ============================================================
async function handlePayTrWebhook(body: string) {
  const params = new URLSearchParams(body);
  
  const merchantOid = params.get("merchant_oid");
  const status = params.get("status");
  const totalAmount = params.get("total_amount");
  const hash = params.get("hash");
  
  if (!merchantOid || !status) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  // Verify hash
  const PAYTR_MERCHANT_SALT = process.env.PAYTR_MERCHANT_SALT;
  const PAYTR_MERCHANT_KEY = process.env.PAYTR_MERCHANT_KEY;
  
  if (PAYTR_MERCHANT_SALT && PAYTR_MERCHANT_KEY) {
    const expectedHash = crypto
      .createHash("md5")
      .update(`${merchantOid}${PAYTR_MERCHANT_SALT}${status}${totalAmount}`)
      .digest("hex");
    
    if (hash !== expectedHash) {
      console.error("[PAYTR_HASH_MISMATCH]");
      return NextResponse.json({ error: "Hash verification failed" }, { status: 400 });
    }
  }

  // Find payment by merchant_oid (which is payment.id)
  const payment = await prisma.payment.findUnique({
    where: { id: merchantOid },
    include: { session: true },
  });

  if (!payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  if (status === "success") {
    // Update payment status
    await prisma.payment.update({
      where: { id: merchantOid },
      data: {
        status: "COMPLETED",
        metadata: {
          paytr_total_amount: totalAmount,
          paidAt: new Date().toISOString(),
        },
      },
    });

    // Update session status if needed
    if (payment.sessionId) {
      await prisma.session.update({
        where: { id: payment.sessionId },
        data: { status: "SCHEDULED" },
      });
    }

    // Update booking
    await prisma.booking.update({
      where: { sessionId: payment.sessionId },
      data: { paymentId: payment.id, status: "CONFIRMED" },
    });

    console.log(`[PAYTR_SUCCESS] Payment ${merchantOid} completed`);
  } else {
    // Payment failed
    await prisma.payment.update({
      where: { id: merchantOid },
      data: {
        status: "FAILED",
        metadata: {
          paytr_status: status,
          failedAt: new Date().toISOString(),
        },
      },
    });

    console.log(`[PAYTR_FAIL] Payment ${merchantOid} failed: ${status}`);
  }

  // PayTR expects "OK" response
  return new NextResponse("OK", { status: 200 });
}

// ============================================================
// Stripe Webhook Handler
// ============================================================
async function handleStripeWebhook(body: string) {
  const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = ""; // Would come from header: req.headers.get("stripe-signature")
  
  // In production, verify signature
  // const event = stripe.webhooks.constructEvent(body, sig, STRIPE_WEBHOOK_SECRET);
  
  let event;
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Handle checkout.session.completed
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const paymentId = session.client_reference_id;
    
    if (paymentId) {
      const payment = await prisma.payment.findUnique({
        where: { id: paymentId },
        include: { session: true },
      });

      if (payment) {
        await prisma.payment.update({
          where: { id: paymentId },
          data: {
            status: "COMPLETED",
            paymentProviderId: session.id,
            metadata: {
              stripe_session_id: session.id,
              paidAt: new Date().toISOString(),
            },
          },
        });

        if (payment.sessionId) {
          await prisma.session.update({
            where: { id: payment.sessionId },
            data: { status: "SCHEDULED" },
          });

          await prisma.booking.update({
            where: { sessionId: payment.sessionId },
            data: { paymentId: payment.id, status: "CONFIRMED" },
          });
        }

        console.log(`[STRIPE_SUCCESS] Payment ${paymentId} completed`);
      }
    }
  }

  // Handle payment_intent.payment_failed
  if (event.type === "payment_intent.payment_failed") {
    const paymentIntent = event.data.object;
    console.log(`[STRIPE_FAIL] Payment failed: ${paymentIntent.id}`);
  }

  return NextResponse.json({ received: true });
}

// GET for testing
export async function GET() {
  return NextResponse.json({
    status: "ok",
    message: "Payment webhook endpoint active",
    providers: ["paytr", "stripe"],
  });
}
