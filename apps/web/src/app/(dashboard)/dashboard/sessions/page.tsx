"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  SCHEDULED:  { label: "Planlandı",   color: "bg-blue-100 text-blue-700" },
  IN_PROGRESS:{ label: "Devam Ediyor",color: "bg-green-100 text-green-700" },
  COMPLETED:  { label: "Tamamlandı",  color: "bg-gray-100 text-gray-600" },
  CANCELLED:  { label: "İptal",       color: "bg-red-100 text-red-600" },
  NO_SHOW:    { label: "Katılmadı",   color: "bg-orange-100 text-orange-700" },
};

export default function SessionsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  useEffect(() => {
    setLoading(true);
    fetch("/api/bookings?pageSize=50")
      .then((r) => r.json())
      .then((d) => {
        setBookings(d.data?.items ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const now = new Date();
  const upcoming = bookings.filter(
    (b) => new Date(b.session.scheduledAt) > now && b.status !== "CANCELLED"
  );
  const past = bookings.filter(
    (b) => new Date(b.session.scheduledAt) <= now || b.status === "CANCELLED"
  );
  const displayed = tab === "upcoming" ? upcoming : past;

  async function handleCancel(bookingId: string) {
    if (!confirm("Bu seansı iptal etmek istediğinizden emin misiniz?")) return;
    const res = await fetch(`/api/bookings/${bookingId}`, { method: "DELETE" });
    if (res.ok) {
      setBookings((prev) =>
        prev.map((b) => b.id === bookingId ? { ...b, status: "CANCELLED" } : b)
      );
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Seanslarım</h1>
          <Link
            href="/explore"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Yeni Seans Ekle
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setTab("upcoming")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              tab === "upcoming"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Yaklaşan ({upcoming.length})
          </button>
          <button
            onClick={() => setTab("past")}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              tab === "past"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            Geçmiş ({past.length})
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
          </div>
        ) : displayed.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <div className="text-4xl mb-3">📅</div>
            <p className="text-gray-600 font-medium">
              {tab === "upcoming" ? "Yaklaşan seans yok" : "Geçmiş seans yok"}
            </p>
            {tab === "upcoming" && (
              <Link
                href="/explore"
                className="mt-4 inline-block bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Koç Bul
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {displayed.map((booking) => {
              const s = booking.session;
              const coach = s.coachMentor;
              const date = new Date(s.scheduledAt);
              const statusInfo = STATUS_LABELS[s.status] ?? { label: s.status, color: "bg-gray-100 text-gray-600" };
              const canCancel = s.status === "SCHEDULED" && date > now;

              return (
                <div key={booking.id} className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold flex-shrink-0">
                        {coach?.user?.firstName?.[0] ?? "K"}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {coach?.user?.firstName} {coach?.user?.lastName}
                        </p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {date.toLocaleDateString("tr-TR", { dateStyle: "full" })} —{" "}
                          {date.toLocaleTimeString("tr-TR", { timeStyle: "short" })}
                        </p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          {s.durationMinutes} dk · {s.meetingPlatform === "GOOGLE_MEET" ? "Google Meet" : "Zoom"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${statusInfo.color}`}>
                        {statusInfo.label}
                      </span>
                      <p className="text-sm font-semibold text-gray-900 mt-1">
                        {Number(s.price).toLocaleString("tr-TR")} TRY
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2">
                    {s.status === "SCHEDULED" && s.meetingLink && (
                      <a
                        href={s.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm bg-green-600 text-white px-3 py-1.5 rounded-lg font-medium hover:bg-green-700 transition-colors"
                      >
                        Seansa Katıl
                      </a>
                    )}
                    {s.status === "COMPLETED" && (
                      <Link
                        href={`/sessions/${s.id}/review`}
                        className="text-sm border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                      >
                        Değerlendir
                      </Link>
                    )}
                    {canCancel && (
                      <button
                        onClick={() => handleCancel(booking.id)}
                        className="text-sm border border-red-200 text-red-500 px-3 py-1.5 rounded-lg font-medium hover:bg-red-50 transition-colors"
                      >
                        İptal Et
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
