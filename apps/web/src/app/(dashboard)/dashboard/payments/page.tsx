"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/shared/Navbar";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  COMPLETED: { label: "Tamamlandı", color: "bg-green-100 text-green-700" },
  PENDING: { label: "Bekliyor", color: "bg-yellow-100 text-yellow-700" },
  REFUNDED: { label: "İade Edildi", color: "bg-blue-100 text-blue-700" },
  FAILED: { label: "Başarısız", color: "bg-red-100 text-red-600" },
};

const TYPE_LABELS: Record<string, string> = {
  SESSION: "Seans",
  PACKAGE: "Paket",
  SUBSCRIPTION: "Abonelik",
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  useEffect(() => {
    setLoading(true);
    fetch(`/api/payments?page=${page}&pageSize=${pageSize}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setPayments(d.data.items);
          setTotal(d.data.pagination.total);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [page]);

  const totalSpent = payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + p.amount, 0);

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Ödeme Geçmişi</h1>
          <span className="text-sm text-gray-500">{total} işlem</span>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Toplam Harcama", value: `${totalSpent.toLocaleString("tr-TR")} ₺`, icon: "💳" },
            { label: "Toplam İşlem", value: String(total), icon: "📄" },
            { label: "Tamamlanan", value: String(payments.filter((p) => p.status === "COMPLETED").length), icon: "✅" },
          ].map((card) => (
            <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-3">
              <span className="text-2xl">{card.icon}</span>
              <div>
                <p className="text-xl font-bold text-gray-900">{card.value}</p>
                <p className="text-xs text-gray-500">{card.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Payments list */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
            </div>
          ) : payments.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-4xl mb-3">💳</div>
              <p className="text-gray-600 font-medium">Henüz ödeme işlemi yok</p>
              <p className="text-sm text-gray-400 mt-1">İlk seansınızı rezerve ettiğinizde burada görünecek</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {payments.map((payment) => {
                const statusInfo = STATUS_LABELS[payment.status] ?? { label: payment.status, color: "bg-gray-100 text-gray-600" };
                return (
                  <div key={payment.id} className="p-5 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 text-lg flex-shrink-0">
                        💳
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900 text-sm">
                            {payment.session?.coachName ?? "Platform Ödemesi"}
                          </p>
                          <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                            {TYPE_LABELS[payment.type] ?? payment.type}
                          </span>
                        </div>
                        {payment.session && (
                          <p className="text-xs text-gray-400 mt-0.5">
                            {new Date(payment.session.scheduledAt).toLocaleDateString("tr-TR", { dateStyle: "medium" })}
                            {" · "}
                            {payment.session.durationMinutes} dk
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-0.5">
                          {new Date(payment.createdAt).toLocaleDateString("tr-TR", { dateStyle: "medium" })}
                          {payment.paymentProvider && ` · ${payment.paymentProvider}`}
                        </p>
                        {payment.status === "REFUNDED" && payment.refundAmount && (
                          <p className="text-xs text-blue-600 mt-1">
                            ↩ {Number(payment.refundAmount).toLocaleString("tr-TR")} ₺ iade edildi
                            {payment.refundReason && ` — ${payment.refundReason}`}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-gray-900">
                        {payment.amount.toLocaleString("tr-TR")} {payment.currency === "TRY" ? "₺" : payment.currency}
                      </p>
                      <span className={`inline-block text-xs font-medium px-2 py-1 rounded-full mt-1 ${statusInfo.color}`}>
                        {statusInfo.label}
                      </span>
                      {payment.invoiceUrl && (
                        <div className="mt-1">
                          <a
                            href={payment.invoiceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:underline"
                          >
                            Fatura İndir
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                  p === page ? "bg-blue-600 text-white" : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
