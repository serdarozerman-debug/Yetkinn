import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../auth";
import { prisma } from "@yetkinn/database";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id: sessionId } = await params;

    // Fetch session with participants
    const sess = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        user: { select: { id: true, firstName: true, lastName: true } },
        coachMentor: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
    });

    if (!sess) {
      return NextResponse.json({ success: false, error: "Seans bulunamadı" }, { status: 404 });
    }

    // Verify user is a participant
    const isClient = sess.userId === session.user.id;
    const isCoach = sess.coachMentor.userId === session.user.id;
    if (!isClient && !isCoach) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim" }, { status: 403 });
    }

    if (sess.status !== "COMPLETED") {
      return NextResponse.json({ success: false, error: "Yalnızca tamamlanmış seanslar analiz edilebilir" }, { status: 400 });
    }

    const { notes } = await req.json();

    // Generate AI analysis
    const analysis = await generateAnalysis({
      sessionId,
      durationMinutes: sess.durationMinutes,
      coachName: `${sess.coachMentor.user.firstName} ${sess.coachMentor.user.lastName}`,
      clientName: `${sess.user.firstName} ${sess.user.lastName}`,
      notes: notes ?? "",
      role: isCoach ? "coach" : "client",
      scheduledAt: sess.scheduledAt,
    });

    return NextResponse.json({ success: true, data: analysis });
  } catch (error) {
    console.error("[SESSION_ANALYSIS]", error);
    return NextResponse.json({ success: false, error: "Analiz oluşturulamadı" }, { status: 500 });
  }
}

async function generateAnalysis(params: {
  sessionId: string;
  durationMinutes: number;
  coachName: string;
  clientName: string;
  notes: string;
  role: "coach" | "client";
  scheduledAt: Date;
}) {
  // Use OpenAI if API key is available
  if (process.env.OPENAI_API_KEY) {
    try {
      const systemPrompt = params.role === "coach"
        ? `Sen deneyimli bir süpervizör koçsun. Koç perspektifinden seans analizi yapıyorsun. Türkçe yanıt ver.`
        : `Sen kişisel gelişim uzmanısın. Danışan perspektifinden seans analizi yapıyorsun. Türkçe yanıt ver.`;

      const userPrompt = params.role === "coach"
        ? `Koç: ${params.coachName}, Danışan: ${params.clientName}
Seans süresi: ${params.durationMinutes} dakika
Tarih: ${new Date(params.scheduledAt).toLocaleDateString("tr-TR")}
${params.notes ? `Seans notları: ${params.notes}` : ""}

Bu seans için şunları analiz et:
1. Seans etkinliği değerlendirmesi
2. Danışan etkileşim analizi  
3. Takip edilmesi önerilen konular
4. Sonraki seans için öneriler
5. Koç için gelişim ipuçları

JSON formatında yanıt ver: { effectiveness, clientEngagement, followUpTopics, nextSessionRecommendations, coachDevelopmentTips }`
        : `Koç: ${params.coachName}, Ben danışanım.
Seans süresi: ${params.durationMinutes} dakika
Tarih: ${new Date(params.scheduledAt).toLocaleDateString("tr-TR")}
${params.notes ? `Notlarım: ${params.notes}` : ""}

Bu seans için şunları analiz et:
1. Seansın temel çıkarımları (en az 3)
2. Aksiyon maddeleri (somut adımlar)
3. İlerleme özeti
4. Bir sonraki seans önerileri

JSON formatında yanıt ver: { keyTakeaways, actionItems, progressSummary, nextSessionSuggestions }`;

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.7,
          max_tokens: 1000,
          response_format: { type: "json_object" },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const parsed = JSON.parse(data.choices[0].message.content);
        return { ...parsed, generatedBy: "gpt-4o" };
      }
    } catch (err) {
      console.error("OpenAI API error:", err);
      // Fall through to mock analysis
    }
  }

  // Graceful fallback: mock analysis when no API key
  if (params.role === "coach") {
    return {
      effectiveness: {
        score: 8,
        summary: "Seans genel itibarıyla verimli geçti. Danışan aktif katılım gösterdi.",
        strengths: ["Açık uçlu sorular etkili kullanıldı", "Danışanın hedefleri netleştirildi"],
        improvements: ["Sessizlik anları daha etkin kullanılabilir"],
      },
      clientEngagement: {
        level: "Yüksek",
        observations: ["Danışan sorulara detaylı yanıt verdi", "Kendi çözümlerini geliştirdi"],
      },
      followUpTopics: ["Belirlenen hedeflere ilerleme", "Aksiyon planı uygulaması"],
      nextSessionRecommendations: ["Aksiyon maddelerini gözden geçir", "Yeni hedefler belirle"],
      coachDevelopmentTips: ["Güçlendirici dil kullanımını artır"],
      generatedBy: "fallback",
    };
  } else {
    return {
      keyTakeaways: [
        "Kendi güçlü yönlerimi daha net görüyorum",
        "Aksiyon planım somutlaştı",
        "Bir sonraki adımlarım belirlendi",
      ],
      actionItems: [
        { task: "Belirlenen hedefe yönelik ilk adımı at", deadline: "1 hafta içinde" },
        { task: "Günlük pratik yapmayı ihmal etme", deadline: "Her gün" },
      ],
      progressSummary: "Bu seans önemli bir farkındalık kazandırdı. Hedefler netleşti.",
      nextSessionSuggestions: [
        "Aksiyon maddelerinin değerlendirmesi",
        "Yeni zorlukları ele alma",
      ],
      generatedBy: "fallback",
    };
  }
}
