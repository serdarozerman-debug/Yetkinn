// ============================================================
// ICF Session Hours Certificate Generator
// ============================================================
// Generates PDF certificate with session logs for coaches

import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../../auth";
import { prisma } from "@yetkinn/database";

// Use dynamic import for pdfkit (Node.js only)
const PDFDocument = require("pdfkit");

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    // Only coaches can generate certificates
    if (!["COACH", "MENTOR"].includes(session.user.role)) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const year = parseInt(searchParams.get("year") ?? new Date().getFullYear().toString());

    // Get coach profile
    const profile = await prisma.coachMentorProfile.findUnique({
      where: { userId: session.user.id },
      select: {
        id: true,
        icfLevel: true,
        icfCertificateVerified: true,
        totalSessions: true,
        totalHours: true,
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    if (!profile) {
      return NextResponse.json({ success: false, error: "Profil bulunamadı" }, { status: 404 });
    }

    // Get sessions for the year
    const sessions = await prisma.session.findMany({
      where: {
        coachMentorId: profile.id,
        status: "COMPLETED",
        icfLogged: true,
        scheduledAt: {
          gte: new Date(`${year}-01-01`),
          lt: new Date(`${year + 1}-01-01`),
        },
      },
      include: {
        user: { select: { firstName: true, lastName: true } },
      },
      orderBy: { scheduledAt: "asc" },
    });

    const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    const totalHours = Math.floor(totalMinutes / 60);
    const remainingMinutes = totalMinutes % 60;

    // Generate PDF
    const doc = new PDFDocument({ size: "A4", margin: 50 });

    // Title
    doc.fontSize(24).font("Helvetica-Bold").text("ICF Seans Saati Kanıt Belgesi", { align: "center" });
    doc.moveDown(0.5);
    
    // Year badge
    doc.fontSize(14).font("Helvetica").text(`${year} Yılı`, { align: "center" });
    doc.moveDown(1);

    // Coach info
    doc.fontSize(12).font("Helvetica-Bold").text("Koç/Mentor Bilgileri");
    doc.fontSize(11).font("Helvetica")
      .text(`Ad Soyad: ${profile.user.firstName} ${profile.user.lastName}`)
      .text(`E-posta: ${profile.user.email}`)
      .text(`ICF Seviyesi: ${profile.icfLevel === "NONE" ? "Belgesiz" : profile.icfLevel}`);
    doc.moveDown(1);

    // Summary
    doc.fontSize(12).font("Helvetica-Bold").text("Seans Özeti");
    doc.fontSize(11).font("Helvetica")
      .text(`Toplam Seans Sayısı: ${sessions.length}`)
      .text(`Toplam Süre: ${totalHours} saat ${remainingMinutes} dakika`)
      .text(`Belge Tarihi: ${new Date().toLocaleDateString("tr-TR")}`);
    doc.moveDown(1);

    // Session log table header
    if (sessions.length > 0) {
      doc.fontSize(12).font("Helvetica-Bold").text("Seans Günlüğü");
      doc.moveDown(0.3);

      // Table header
      const startY = doc.y;
      doc.fontSize(9).font("Helvetica-Bold");
      doc.text("Tarih", 50, startY, { width: 100 });
      doc.text("Danışan", 150, startY, { width: 150 });
      doc.text("Süre", 300, startY, { width: 60 });
      doc.text("Durum", 360, startY, { width: 80 });
      doc.text("Doğrulama", 440, startY, { width: 60 });

      // Draw line under header
      doc.moveDown(0.2);
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.3);

      // Table rows
      doc.font("Helvetica").fontSize(8);
      sessions.slice(0, 30).forEach((s, i) => {
        const rowY = doc.y;
        if (rowY > 700) {
          doc.addPage();
        }
        doc.text(s.scheduledAt.toLocaleDateString("tr-TR"), 50, rowY, { width: 100 });
        doc.text(`${s.user.firstName} ${s.user.lastName}`, 150, rowY, { width: 150 });
        doc.text(`${s.durationMinutes} dk`, 300, rowY, { width: 60 });
        doc.text("Tamamlandı", 360, rowY, { width: 80 });
        doc.text("✓", 440, rowY, { width: 60 });
        doc.moveDown(0.15);
      });

      if (sessions.length > 30) {
        doc.moveDown(0.3).fontSize(10).text(`... ve ${sessions.length - 30} seans daha`);
      }
    } else {
      doc.fontSize(11).text("Bu yıl için kayıtlı seans bulunmamaktadır.");
    }

    // Footer on last page
    doc.addPage();
    doc.fontSize(10).font("Helvetica-Bold").text("Doğrulama Beyanı", { align: "center" });
    doc.moveDown(0.5);
    doc.fontSize(9).font("Helvetica")
      .text("Bu belge, Yetkinn platformunda gerçekleştirilen koçluk/mentorluk seanslarının kaydını içermektedir. Tüm seanslar platform üzerinden rezerve edilmiş ve tamamlanmıştır. Bu belge ICF (International Coaching Federation) seans saati doğrulaması için kullanılabilir.", { align: "justify" });
    doc.moveDown(1);

    doc.fontSize(8).text("Belge ID: " + Buffer.from(`${profile.id}-${year}-${Date.now()}`).toString("base64").slice(0, 12), { align: "center" });
    doc.text(`Oluşturulma: ${new Date().toISOString()}`, { align: "center" });
    doc.moveDown(1);

    // Yetkinn logo text
    doc.fontSize(12).font("Helvetica-Bold").fillColor("#2563eb").text("Yetkinn", { align: "center" });
    doc.fontSize(8).font("Helvetica").fillColor("#666").text("Türkiye'nin ICF Odaklı Koçluk Platformu", { align: "center" });

    // Get PDF buffer
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    
    const pdfPromise = new Promise<Buffer>((resolve) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.end();
    });

    const pdfBuffer = await pdfPromise;

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="icf-certificate-${year}.pdf"`,
      },
    });
  } catch (error) {
    console.error("[ICF_CERTIFICATE]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
