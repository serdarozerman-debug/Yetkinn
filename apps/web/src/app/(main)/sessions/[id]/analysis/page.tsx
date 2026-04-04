"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function SessionAnalysisPage() {
  const params = useParams<{ id: string }>();
  const sessionId = params?.id ?? "";
  const { data: authSession } = useSession();
  const [notes, setNotes] = useState("");
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionInfo, setSessionInfo] = useState<any>(null);

  const isCoach = ["COACH", "MENTOR"].includes(authSession?.user?.role ?? "");

  useEffect(() => {
    // Try to get session info from bookings
    fetch("/api/bookings?pageSize=100")
      .then((r) => r.json())
      .then((d) => {
        const booking = (d.data?.items ?? []).find((b: any) => b.session.id === sessionId);
        if (booking) setSessionInfo(booking.session);
      });
  }, [sessionId]);

  async function generateAnalysis() {
    setLoading(true);
    setError(null);

    const res = await fetch(`/api/sessions/${sessionId}/analysis`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    });

    setLoading(false);
    if (res.ok) {
      const data = await res.json();
      setAnalysis(data.data);
    } else {
      const data = await res.json();
      setError(data.error ?? "Analiz oluşturulamadı.");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard/sessions" className="text-gray-400 hover:text-gray-600 transition-colors">
            ← Geri
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">🤖 AI Seans Analizi</h1>
            <p className="text-sm text-gray-500">Yapay zeka destekli seans değerlendirmesi</p>
          </div>
        </div>

        {/* Session context */}
        {sessionInfo && (
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex items-center gap-3">
            <span className="text-2xl">📅</span>
            <div>
              <p className="font-medium text-gray-900 text-sm">
                {new Date(sessionInfo.scheduledAt).toLocaleDateString("tr-TR", { dateStyle: "full" })}
              </p>
              <p className="text-xs text-gray-500">
                {sessionInfo.durationMinutes} dakika · {sessionInfo.status === "COMPLETED" ? "✅ Tamamlandı" : sessionInfo.status}
              </p>
            </div>
          </div>
        )}

        {!analysis ? (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="text-center mb-6">
              <div className="text-5xl mb-3">🤖</div>
              <h2 className="text-lg font-bold text-gray-900 mb-1">
                {isCoach ? "Koç Analizi" : "Danışan Analizi"}
              </h2>
              <p className="text-gray-500 text-sm">
                {isCoach
                  ? "Seans etkinliğinizi, danışan etkileşimini ve gelişim alanlarınızı analiz edin."
                  : "Seansınızdan elde ettiğiniz anahtar çıkarımları, aksiyon maddelerinizi ve ilerlemenizi analiz edin."}
              </p>
            </div>

            {/* Optional notes */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Seans Notları (opsiyonel)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                placeholder={isCoach
                  ? "Seans sırasındaki gözlemlerinizi, danışanın tepkilerini veya önemli anları not edin..."
                  : "Bu seans sırasında ne hissettiniz? Hangi konular size önemli geldi?"}
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                maxLength={500}
              />
              <p className="text-xs text-gray-400 mt-1 text-right">{notes.length}/500</p>
            </div>

            <div className="bg-purple-50 border border-purple-100 rounded-lg p-3 mb-4 text-xs text-purple-700">
              🤖 {process.env.NEXT_PUBLIC_APP_URL?.includes("localhost")
                ? "Geliştirme modunda örnek analiz gösterilecek."
                : "OpenAI GPT-4o tarafından analiz oluşturulacak."}
              Seans içerikleri analiz edilmez — yalnızca meta veriler kullanılır.
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {error}
              </div>
            )}

            <button
              onClick={generateAnalysis}
              disabled={loading}
              className="w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Analiz Oluşturuluyor...
                </span>
              ) : "🤖 AI Analizi Oluştur"}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* AI powered badge */}
            <div className="flex items-center gap-2 text-xs text-purple-600 bg-purple-50 border border-purple-100 rounded-lg p-3">
              <span className="text-base">🤖</span>
              <span>
                {analysis.generatedBy === "gpt-4o"
                  ? "Bu analiz OpenAI GPT-4o tarafından oluşturuldu"
                  : "Bu analiz örnek verilerle oluşturuldu (GPT-4o için OPENAI_API_KEY gerekli)"}
              </span>
            </div>

            {/* Coach analysis */}
            {isCoach && analysis.effectiveness && (
              <>
                <AnalysisCard
                  icon="📊"
                  title="Seans Etkinliği"
                  color="blue"
                >
                  {analysis.effectiveness.score && (
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex gap-1">
                        {[1,2,3,4,5,6,7,8,9,10].map((n) => (
                          <div key={n} className={`w-2 h-4 rounded-sm ${n <= analysis.effectiveness.score ? "bg-blue-500" : "bg-gray-200"}`} />
                        ))}
                      </div>
                      <span className="font-bold text-blue-600">{analysis.effectiveness.score}/10</span>
                    </div>
                  )}
                  <p className="text-sm text-gray-700 mb-3">{analysis.effectiveness.summary}</p>
                  {analysis.effectiveness.strengths?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold text-green-700 mb-1">✅ Güçlü Yönler</p>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {analysis.effectiveness.strengths.map((s: string, i: number) => <li key={i}>• {s}</li>)}
                      </ul>
                    </div>
                  )}
                </AnalysisCard>

                <AnalysisCard icon="👤" title="Danışan Etkileşim Analizi" color="purple">
                  <p className="text-sm font-medium text-purple-700 mb-2">
                    Etkileşim Seviyesi: {analysis.clientEngagement?.level}
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {analysis.clientEngagement?.observations?.map((o: string, i: number) => <li key={i}>• {o}</li>)}
                  </ul>
                </AnalysisCard>

                <AnalysisCard icon="📋" title="Takip Edilecek Konular" color="emerald">
                  <ul className="text-sm text-gray-600 space-y-1">
                    {analysis.followUpTopics?.map((t: string, i: number) => <li key={i}>• {t}</li>)}
                  </ul>
                </AnalysisCard>

                <AnalysisCard icon="⚡" title="Koç Gelişim İpuçları" color="orange">
                  <ul className="text-sm text-gray-600 space-y-1">
                    {analysis.coachDevelopmentTips?.map((t: string, i: number) => <li key={i}>• {t}</li>)}
                  </ul>
                </AnalysisCard>
              </>
            )}

            {/* Client analysis */}
            {!isCoach && (
              <>
                <AnalysisCard icon="💡" title="Anahtar Çıkarımlar" color="blue">
                  <ul className="text-sm text-gray-600 space-y-2">
                    {analysis.keyTakeaways?.map((t: string, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-blue-500 mt-0.5">✦</span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </AnalysisCard>

                <AnalysisCard icon="✅" title="Aksiyon Maddeleri" color="emerald">
                  <div className="space-y-2">
                    {analysis.actionItems?.map((item: any, i: number) => (
                      <div key={i} className="flex items-start gap-3 bg-emerald-50 rounded-lg p-3">
                        <span className="text-emerald-500 font-bold text-sm">{i + 1}</span>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{item.task}</p>
                          {item.deadline && <p className="text-xs text-gray-400 mt-0.5">⏰ {item.deadline}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </AnalysisCard>

                <AnalysisCard icon="📈" title="İlerleme Özeti" color="purple">
                  <p className="text-sm text-gray-700">{analysis.progressSummary}</p>
                </AnalysisCard>

                <AnalysisCard icon="🎯" title="Sonraki Seans Önerileri" color="orange">
                  <ul className="text-sm text-gray-600 space-y-1">
                    {analysis.nextSessionSuggestions?.map((s: string, i: number) => <li key={i}>• {s}</li>)}
                  </ul>
                </AnalysisCard>
              </>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setAnalysis(null)}
                className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Yeniden Analiz Et
              </button>
              <Link
                href="/dashboard/sessions"
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors text-center"
              >
                Seanslarıma Dön
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const colorMap: Record<string, { bg: string; border: string; title: string }> = {
  blue: { bg: "bg-blue-50", border: "border-blue-100", title: "text-blue-900" },
  purple: { bg: "bg-purple-50", border: "border-purple-100", title: "text-purple-900" },
  emerald: { bg: "bg-emerald-50", border: "border-emerald-100", title: "text-emerald-900" },
  orange: { bg: "bg-orange-50", border: "border-orange-100", title: "text-orange-900" },
};

function AnalysisCard({ icon, title, color, children }: {
  icon: string; title: string; color: string; children: React.ReactNode;
}) {
  const c = colorMap[color] ?? colorMap.blue;
  return (
    <div className={`${c.bg} rounded-xl border ${c.border} p-5`}>
      <h3 className={`font-semibold ${c.title} mb-3 flex items-center gap-2`}>
        <span>{icon}</span>
        {title}
      </h3>
      {children}
    </div>
  );
}
