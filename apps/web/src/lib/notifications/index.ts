// ============================================================
// Yetkinn Notification Service
// Supports: Email (SendGrid), SMS (Netgsm), Push (Firebase)
// ============================================================

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface SmsPayload {
  to: string; // E.164 format: +905xxxxxxxxx
  message: string;
}

export interface PushPayload {
  token: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

// ============================================================
// Email via SendGrid
// ============================================================

export async function sendEmail(payload: EmailPayload): Promise<void> {
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey) {
    console.warn("[Email] SENDGRID_API_KEY not set — skipping email");
    return;
  }

  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: payload.to }] }],
      from: { email: process.env.FROM_EMAIL ?? "noreply@yetkinn.com", name: "Yetkinn" },
      subject: payload.subject,
      content: [
        { type: "text/plain", value: payload.text ?? payload.subject },
        { type: "text/html", value: payload.html },
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("[Email] SendGrid error:", err);
    throw new Error(`Email sending failed: ${res.status}`);
  }
}

// ============================================================
// SMS via Netgsm (Turkey)
// ============================================================

export async function sendSms(payload: SmsPayload): Promise<void> {
  const username = process.env.NETGSM_USERNAME;
  const password = process.env.NETGSM_PASSWORD;
  if (!username || !password) {
    console.warn("[SMS] NETGSM credentials not set — skipping SMS");
    return;
  }

  // Normalize phone number for Netgsm (remove +90 prefix)
  const phone = payload.to.replace(/^\+90/, "").replace(/\D/g, "");

  const params = new URLSearchParams({
    usercode: username,
    password,
    gsmno: phone,
    message: payload.message,
    msgheader: "YETKINN",
  });

  const res = await fetch(`https://api.netgsm.com.tr/sms/send/get/?${params.toString()}`);
  const text = await res.text();

  if (!text.startsWith("00") && !text.startsWith("01")) {
    console.error("[SMS] Netgsm error:", text);
  }
}

// ============================================================
// Push via Firebase Cloud Messaging
// ============================================================

export async function sendPush(payload: PushPayload): Promise<void> {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    console.warn("[Push] Firebase credentials not set — skipping push notification");
    return;
  }

  // In production, use firebase-admin SDK
  // For now, log the notification
  console.log("[Push] Would send:", payload);
}

// ============================================================
// Session reminder templates
// ============================================================

export function sessionReminderEmail(opts: {
  firstName: string;
  coachName: string;
  scheduledAt: Date;
  meetingLink: string;
  minutesBefore: number;
}): EmailPayload {
  const when =
    opts.minutesBefore === 1440
      ? "yarın"
      : opts.minutesBefore === 60
      ? "1 saat sonra"
      : "15 dakika sonra";

  return {
    to: "", // set by caller
    subject: `Hatırlatma: Seansiniz ${when} başlıyor`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Merhaba ${opts.firstName},</h2>
        <p>
          <strong>${opts.coachName}</strong> ile seansiniz 
          <strong>${when}</strong> başlıyor.
        </p>
        <p>
          <a href="${opts.meetingLink}" 
             style="background: #2563EB; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 6px; display: inline-block;">
            Seansa Katıl
          </a>
        </p>
        <p style="color: #6B7280; font-size: 14px;">
          Sorun yaşarsanız support@yetkinn.com adresine yazabilirsiniz.
        </p>
      </div>
    `,
  };
}

export function bookingConfirmationEmail(opts: {
  firstName: string;
  coachName: string;
  scheduledAt: Date;
  price: number;
  currency: string;
}): EmailPayload {
  const dateStr = opts.scheduledAt.toLocaleString("tr-TR", {
    dateStyle: "full",
    timeStyle: "short",
  });

  return {
    to: "",
    subject: "Rezervasyonunuz onaylandı",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Rezervasyonunuz Onaylandı! 🎉</h2>
        <p>Merhaba ${opts.firstName},</p>
        <p>
          <strong>${opts.coachName}</strong> ile seans rezervasyonunuz başarıyla oluşturuldu.
        </p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <tr>
            <td style="padding: 8px; border: 1px solid #E5E7EB; color: #6B7280;">Tarih & Saat</td>
            <td style="padding: 8px; border: 1px solid #E5E7EB; font-weight: bold;">${dateStr}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #E5E7EB; color: #6B7280;">Koç/Mentor</td>
            <td style="padding: 8px; border: 1px solid #E5E7EB; font-weight: bold;">${opts.coachName}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #E5E7EB; color: #6B7280;">Ücret</td>
            <td style="padding: 8px; border: 1px solid #E5E7EB; font-weight: bold;">
              ${opts.price.toLocaleString("tr-TR")} ${opts.currency}
            </td>
          </tr>
        </table>
        <p>Seans linki, seans başlamadan 15 dakika önce e-posta olarak gönderilecektir.</p>
      </div>
    `,
  };
}
