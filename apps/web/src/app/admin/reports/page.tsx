"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function AdminReportsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/reports")
      .then((r) => r.json())
      .then((d) => { if (d.success) setData(d.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-lg font-bold text-blue-400">Yetkinn Admin</span>
          <span className="text-gray-500">|</span>
          <Link href="/admin/applications" className="text-sm text-gray-400 hover:text-blue-400">Başvurular</Link>
          <Link href="/admin/users" className="text-sm text-gray-400 hover:text-blue-400">Kullanıcılar</Link>
          <Link href="/admin/coaches" className="text-sm text-gray-400 hover:text-blue-400">Koçlar</Link>
          <Link href="/admin/reports" className="text-sm hover:text-blue-400">Raporlar</Link>
        </div>
        <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">← Platforma Dön</Link>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Platform Raporları</h1>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
          </div>
        ) : !data ? (
          <div className="text-center py-16 text-gray-500">Raporlar yüklenemedi</div>
        ) : (
          <>
            {/* Overview KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Aktif Kullanıcı", value: data.overview.totalUsers, icon: "👤", color: "text-blue-600" },
                { label: "Onaylı Koç/Mentor", value: data.overview.totalCoaches, icon: "🎯", color: "text-purple-600" },
                { label: "Toplam Seans", value: data.overview.totalSessions, icon: "📅", color: "text-indigo-600" },
                { label: "Tamamlanma %", value: `${data.overview.completionRate}%`, icon: "✅", color: "text-green-600" },
                { label: "Platform Geliri", value: `${data.overview.totalRevenue.toLocaleString("tr-TR")} ₺`, icon: "💰", color: "text-yellow-600" },
                { label: "Platform Komisyonu", value: `${data.overview.totalCommission.toLocaleString("tr-TR")} ₺`, icon: "📊", color: "text-orange-600" },
                { label: "Bekleyen Başvuru", value: data.overview.pendingApplications, icon: "⏳", color: "text-red-600" },
                { label: "Tamamlanan Seans", value: data.overview.completedSessions, icon: "🏆", color: "text-emerald-600" },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl">{kpi.icon}</span>
                    <p className={`text-xl font-bold ${kpi.color}`}>{kpi.value}</p>
                  </div>
                  <p className="text-xs text-gray-500">{kpi.label}</p>
                </div>
              ))}
            </div>

            {/* Growth metrics */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
              <h2 className="font-semibold text-gray-900 mb-4">Büyüme Metrikleri</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: "Son 30 gün yeni kullanıcı", value: data.growth.newUsers30d, icon: "📈" },
                  { label: "Son 90 gün yeni kullanıcı", value: data.growth.newUsers90d, icon: "📊" },
                  { label: "Son 30 gün yeni seans", value: data.growth.newSessions30d, icon: "📅" },
                ].map((g) => (
                  <div key={g.label} className="text-center bg-gray-50 rounded-xl p-4">
                    <p className="text-3xl mb-1">{g.icon}</p>
                    <p className="text-2xl font-bold text-gray-900">{g.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{g.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Top coaches */}
            {data.topCoaches.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h2 className="font-semibold text-gray-900 mb-4">En Aktif Koçlar</h2>
                <div className="space-y-3">
                  {data.topCoaches.map((coach: any, i: number) => (
                    <div key={coach.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">
                          {i + 1}
                        </div>
                        <Link href={`/coach/${coach.id}`} className="font-medium text-gray-900 text-sm hover:text-blue-600">
                          {coach.name}
                        </Link>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>{coach.totalSessions} seans</span>
                        <div className="flex items-center gap-1">
                          <span className="text-yellow-400 text-xs">★</span>
                          <span>{coach.averageRating.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
