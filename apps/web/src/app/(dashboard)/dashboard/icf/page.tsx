import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { SessionProvider } from "next-auth/react";

async function getIcfStats() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  try {
    const res = await fetch(`${baseUrl}/api/coaches/icf-stats`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.data;
  } catch {
    return null;
  }
}

export default async function IcfDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");
  if (!["COACH", "MENTOR"].includes(session.user.role)) {
    redirect("/dashboard");
  }

  const stats = await getIcfStats();

  if (!stats) {
    return (
      <SessionProvider>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="max-w-4xl mx-auto px-4 py-8 text-center">
            <p className="text-gray-500">ICF verileri yüklenemedi.</p>
          </div>
        </div>
      </SessionProvider>
    );
  }

  const ICF_LEVELS = [
    { name: "ACC", minHours: 100, color: "bg-blue-500" },
    { name: "PCC", minHours: 500, color: "bg-purple-500" },
    { name: "MCC", minHours: 2500, color: "bg-emerald-500" },
  ];

  return (
    <SessionProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">ICF Seans Kanıt Sistemi</h1>
              <p className="text-gray-500 mt-1 text-sm">
                Platformdaki tüm tamamlanan seanslarınız otomatik kaydedilir.
              </p>
            </div>
            <button className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors">
              PDF İndir
            </button>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
              <p className="text-3xl font-bold text-blue-600">{stats.totalSessions}</p>
              <p className="text-sm text-gray-500 mt-1">Toplam Seans</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
              <p className="text-3xl font-bold text-purple-600">{stats.totalHours.toFixed(1)}</p>
              <p className="text-sm text-gray-500 mt-1">Toplam Saat</p>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-5 text-center">
              <p className="text-3xl font-bold text-emerald-600">
                {stats.icfLevel === "NONE" ? "—" : stats.icfLevel}
              </p>
              <p className="text-sm text-gray-500 mt-1">Mevcut Seviye</p>
            </div>
          </div>

          {/* Progress toward next level */}
          {stats.nextLevel && (
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
              <div className="flex justify-between items-center mb-3">
                <h2 className="font-semibold text-gray-900">
                  {stats.nextLevel} Hedefi
                </h2>
                <span className="text-sm text-gray-500">
                  {stats.hoursRemaining?.toFixed(1)} saat kaldı
                </span>
              </div>
              <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-700"
                  style={{ width: `${stats.progressPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-1.5">
                <span>{stats.totalHours.toFixed(1)} saat</span>
                <span>{stats.progressPercent}%</span>
                <span>{stats.hoursForNext} saat</span>
              </div>
            </div>
          )}

          {/* All ICF levels */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h2 className="font-semibold text-gray-900 mb-4">ICF Sertifikasyon Seviyeleri</h2>
            <div className="space-y-4">
              {ICF_LEVELS.map((level) => {
                const progress = Math.min(100, (stats.totalHours / level.minHours) * 100);
                const achieved = stats.totalHours >= level.minHours;
                return (
                  <div key={level.name}>
                    <div className="flex justify-between items-center mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-800">{level.name}</span>
                        {achieved && (
                          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">
                            ✓ Gereksinim Karşılandı
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-gray-500">
                        {stats.totalHours.toFixed(1)} / {level.minHours} saat
                      </span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${achieved ? "bg-emerald-500" : level.color}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent sessions */}
          {stats.recentSessions?.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="p-5 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">ICF Kayıtlı Seanslar</h2>
                <p className="text-xs text-gray-400 mt-0.5">Son 50 tamamlanan seans</p>
              </div>
              <div className="divide-y divide-gray-50">
                {stats.recentSessions.map((s: any) => (
                  <div key={s.id} className="px-5 py-3 flex justify-between items-center text-sm">
                    <div>
                      <p className="font-medium text-gray-700">{s.clientName}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(s.date).toLocaleDateString("tr-TR", { dateStyle: "medium" })}
                      </p>
                    </div>
                    <span className="text-gray-500">{s.durationMinutes} dk</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </SessionProvider>
  );
}
