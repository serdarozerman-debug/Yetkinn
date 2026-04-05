"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { AdminNav } from "@/components/shared/AdminNav";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  SCHEDULED: { label: "Planlandı", color: "bg-blue-100 text-blue-700" },
  IN_PROGRESS: { label: "Devam Ediyor", color: "bg-green-100 text-green-700" },
  COMPLETED: { label: "Tamamlandı", color: "bg-gray-100 text-gray-600" },
  CANCELLED: { label: "İptal", color: "bg-red-100 text-red-600" },
  NO_SHOW: { label: "Katılmadı", color: "bg-orange-100 text-orange-600" },
};

export default function AdminSessionsPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (statusFilter) params.set("status", statusFilter);
    const res = await fetch(`/api/admin/sessions?${params}`);
    const data = await res.json();
    if (data.success) {
      setSessions(data.data.items);
      setTotal(data.data.pagination.total);
    }
    setLoading(false);
  }, [page, statusFilter]);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Seans Yönetimi</h1>
          <span className="text-sm text-gray-500">{total} seans</span>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {Object.entries({ "": "Tümü", ...Object.fromEntries(Object.entries(STATUS_LABELS).map(([k, v]) => [k, v.label])) }).map(([value, label]) => (
              <button
                key={value}
                onClick={() => { setStatusFilter(value); setPage(1); }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  statusFilter === value ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-12 text-gray-400">Seans bulunamadı</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                    <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Danışan</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Koç/Mentor</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Tarih</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Süre</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Durum</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500">Üret</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sessions.map((s: any) => {
                    const statusInfo = STATUS_LABELS[s.status] ?? { label: s.status, color: "bg-gray-100 text-gray-600" };
                    return (
                      <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-sm text-gray-700">{s.user?.firstName} {s.user?.lastName}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{s.coachMentor?.user?.firstName} {s.coachMentor?.user?.lastName}</td>
                        <td className="px-4 py-3 text-xs text-gray-500">
                          {new Date(s.scheduledAt).toLocaleDateString("tr-TR", { dateStyle: "medium" })}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500">{s.durationMinutes} dk</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusInfo.color}`}>
                            {statusInfo.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-right text-gray-700">
                          {Number(s.price).toLocaleString("tr-TR")} ₺
                        </td>
                        <td className="px-4 py-3 text-right">
                          {s.status === "SCHEDULED" && (
                            <button
                              onClick={async () => {
                                if (!confirm("Bu seansı iptal etmek istediğinizden emin misiniz?")) return;
                                await fetch(`/api/bookings/${s.id}`, { method: "DELETE" });
                                fetchSessions();
                              }}
                              className="text-xs border border-red-200 text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                            >
                              İptal Et
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)} className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${p === page ? "bg-blue-600 text-white" : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"}`}>{p}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
