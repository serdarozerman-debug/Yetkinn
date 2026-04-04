"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";

export default function EarningsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("month");

  useEffect(() => {
    setLoading(true);
    fetch(`/api/coaches/earnings?period=${period}`)
      .then((r) => r.json())
      .then((d) => { setData(d.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [period]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Kazanç Raporu</h1>
            <p className="text-sm text-gray-500 mt-1">Platform komisyonu düşüldükten sonraki net kazancınız</p>
          </div>
          <div className="flex gap-2">
            {[
              { value: "month", label: "Bu Ay" },
              { value: "year", label: "Bu Yıl" },
              { value: "all", label: "Tümü" },
            ].map((p) => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  period === p.value
                    ? "bg-blue-600 text-white"
                    : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
          </div>
        ) : !data ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500">Kazanç verisi yüklenemedi.</p>
          </div>
        ) : (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Net Kazanç", value: `${data.totalEarnings.toLocaleString("tr-TR")} ₺`, icon: "💰", color: "text-green-600" },
                { label: "Tamamlanan Seans", value: String(data.totalSessions), icon: "📅", color: "text-blue-600" },
                { label: "Toplam Saat", value: `${data.totalHours} saat`, icon: "⏰", color: "text-purple-600" },
                { label: "Platform Komisyonu", value: `${data.platformCommission.toLocaleString("tr-TR")} ₺`, icon: "📊", color: "text-orange-600" },
              ].map((card) => (
                <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl">{card.icon}</span>
                    <p className={`text-xl font-bold ${card.color}`}>{card.value}</p>
                  </div>
                  <p className="text-xs text-gray-500">{card.label}</p>
                </div>
              ))}
            </div>

            {/* All-time stats */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 mb-8 text-white">
              <h2 className="font-semibold mb-4">Tüm Zamanlar</h2>
              <div className="grid grid-cols-3 gap-6 text-center">
                <div>
                  <p className="text-2xl font-bold">{data.allTime.totalEarnings.toLocaleString("tr-TR")} ₺</p>
                  <p className="text-blue-200 text-sm mt-0.5">Toplam Kazanç</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{data.allTime.totalSessions}</p>
                  <p className="text-blue-200 text-sm mt-0.5">Toplam Seans</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{data.allTime.totalCommission.toLocaleString("tr-TR")} ₺</p>
                  <p className="text-blue-200 text-sm mt-0.5">Platform Komisyonu</p>
                </div>
              </div>
            </div>

            {/* Monthly chart (simple bar) */}
            {data.monthlyBreakdown.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
                <h2 className="font-semibold text-gray-900 mb-4">Aylık Dağılım</h2>
                <div className="space-y-3">
                  {data.monthlyBreakdown.map((item: any) => {
                    const maxEarnings = Math.max(...data.monthlyBreakdown.map((d: any) => d.earnings));
                    const pct = maxEarnings > 0 ? (item.earnings / maxEarnings) * 100 : 0;
                    return (
                      <div key={item.month} className="flex items-center gap-3">
                        <span className="text-xs text-gray-500 w-20 flex-shrink-0">{item.month}</span>
                        <div className="flex-1 h-6 bg-gray-100 rounded-lg overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-lg transition-all duration-500 flex items-center px-2"
                            style={{ width: `${Math.max(pct, 2)}%` }}
                          />
                        </div>
                        <div className="text-right min-w-28">
                          <span className="text-sm font-medium text-gray-900">{item.earnings.toLocaleString("tr-TR")} ₺</span>
                          <span className="text-xs text-gray-400 ml-2">({item.sessions} seans)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Session detail table */}
            {data.recentSessions.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200">
                <div className="p-5 border-b border-gray-100">
                  <h2 className="font-semibold text-gray-900">Seans Detayları</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Danışan</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Tarih</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Süre</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500">Seans Ücreti</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500">Komisyon (%15)</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500">Net Kazanç</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {data.recentSessions.map((s: any) => (
                        <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{s.clientName}</td>
                          <td className="px-4 py-3 text-xs text-gray-500">
                            {new Date(s.date).toLocaleDateString("tr-TR", { dateStyle: "medium" })}
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-500">{s.durationMinutes} dk</td>
                          <td className="px-4 py-3 text-sm text-right text-gray-700">{s.price.toLocaleString("tr-TR")} ₺</td>
                          <td className="px-4 py-3 text-sm text-right text-orange-500">-{s.commission.toLocaleString("tr-TR")} ₺</td>
                          <td className="px-4 py-3 text-sm text-right font-semibold text-green-600">
                            {s.payout.toLocaleString("tr-TR")} ₺
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {data.recentSessions.length === 0 && (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                <div className="text-4xl mb-3">💰</div>
                <p className="text-gray-600 font-medium">Henüz tamamlanan seans yok</p>
                <p className="text-sm text-gray-400 mt-1">Seanslarınızı tamamladıkça kazançlarınız burada görünecek</p>
                <Link
                  href="/profile/edit"
                  className="mt-4 inline-block bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  Profilimi Tamamla
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
