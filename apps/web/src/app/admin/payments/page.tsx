"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

const STATUS_COLORS: Record<string, string> = {
  COMPLETED: "bg-green-100 text-green-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  REFUNDED: "bg-blue-100 text-blue-700",
  FAILED: "bg-red-100 text-red-600",
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), pageSize: "20" });
    if (statusFilter) params.set("status", statusFilter);
    const res = await fetch(`/api/admin/payments?${params}`);
    const data = await res.json();
    if (data.success) {
      setPayments(data.data.items);
      setTotal(data.data.pagination.total);
    }
    setLoading(false);
  }, [page, statusFilter]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-lg font-bold text-blue-400">Yetkinn Admin</span>
          <span className="text-gray-500">|</span>
          <Link href="/admin/applications" className="text-sm text-gray-400 hover:text-blue-400">Başvurular</Link>
          <Link href="/admin/users" className="text-sm text-gray-400 hover:text-blue-400">Kullanıcılar</Link>
          <Link href="/admin/payments" className="text-sm hover:text-blue-400">Ödemeler</Link>
          <Link href="/admin/reports" className="text-sm text-gray-400 hover:text-blue-400">Raporlar</Link>
        </div>
        <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">← Platforma Dön</Link>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Ödeme Yönetimi</h1>
          <span className="text-sm text-gray-500">{total} işlem</span>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {[
              { value: "", label: "Tümü" },
              { value: "COMPLETED", label: "Tamamlandı" },
              { value: "PENDING", label: "Bekliyor" },
              { value: "REFUNDED", label: "İade" },
              { value: "FAILED", label: "Başarısız" },
            ].map((f) => (
              <button
                key={f.value}
                onClick={() => { setStatusFilter(f.value); setPage(1); }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  statusFilter === f.value ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>
          ) : payments.length === 0 ? (
            <div className="text-center py-12 text-gray-400">Ödeme bulunamadı</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Kullanıcı</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Tür</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Tarih</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Sağlayıcı</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Durum</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500">Tutar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {payments.map((p: any) => (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-700">{p.user?.firstName} {p.user?.lastName}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{p.type}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{new Date(p.createdAt).toLocaleDateString("tr-TR")}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{p.paymentProvider ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[p.status] ?? "bg-gray-100 text-gray-600"}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-semibold text-gray-900">
                        {Number(p.amount).toLocaleString("tr-TR")} ₺
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
