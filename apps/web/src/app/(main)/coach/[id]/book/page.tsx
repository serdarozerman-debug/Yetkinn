"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";

const TIME_SLOTS = [
  "09:00", "10:00", "11:00", "12:00",
  "13:00", "14:00", "15:00", "16:00", "17:00",
];

function getNextDays(count: number): Date[] {
  const days: Date[] = [];
  const today = new Date();
  let i = 1;
  while (days.length < count) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    if (d.getDay() !== 0 && d.getDay() !== 6) days.push(d);
    i++;
  }
  return days;
}

export default function BookPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const router = useRouter();
  const { data: session } = useSession();

  const [coach, setCoach] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [platform, setPlatform] = useState<"GOOGLE_MEET" | "ZOOM">("GOOGLE_MEET");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"pick" | "confirm" | "done">("pick");

  const days = getNextDays(10);

  useEffect(() => {
    fetch(`/api/coaches/${id}`)
      .then((r) => r.json())
      .then((d) => setCoach(d.data));
  }, [id]);

  async function handleBook() {
    if (!selectedDate || !selectedTime || !session) return;
    setLoading(true);

    const [h, m] = selectedTime.split(":").map(Number);
    const scheduledAt = new Date(selectedDate);
    scheduledAt.setHours(h, m, 0, 0);

    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        coachMentorId: id,
        scheduledAt: scheduledAt.toISOString(),
        durationMinutes: 50,
        meetingPlatform: platform,
      }),
    });

    setLoading(false);
    if (res.ok) {
      setStep("done");
    }
  }

  if (!coach) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center max-w-md">
          <p className="text-gray-700 mb-4">Rezervasyon yapmak için giriş yapmanız gerekiyor.</p>
          <Link
            href={`/auth/login?callbackUrl=/coach/${id}/book`}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Giriş Yap
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href={`/coach/${id}`} className="text-gray-400 hover:text-gray-600 transition-colors">
            ← Geri
          </Link>
          <h1 className="text-xl font-bold text-gray-900">Seans Rezervasyonu</h1>
        </div>

        {/* Coach summary */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
            {coach.firstName[0]}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{coach.firstName} {coach.lastName}</p>
            <p className="text-sm text-gray-500">
              {coach.sessionPrice.toLocaleString("tr-TR")} {coach.currency} / seans
            </p>
          </div>
        </div>

        {step === "pick" && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            {/* Date selection */}
            <h2 className="font-semibold text-gray-900 mb-4">Tarih Seçin</h2>
            <div className="grid grid-cols-5 gap-2 mb-6">
              {days.map((d) => {
                const isSelected = selectedDate?.toDateString() === d.toDateString();
                return (
                  <button
                    key={d.toISOString()}
                    onClick={() => { setSelectedDate(d); setSelectedTime(null); }}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${
                      isSelected
                        ? "border-blue-600 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <p className="text-xs text-gray-500">
                      {d.toLocaleDateString("tr-TR", { weekday: "short" })}
                    </p>
                    <p className="text-lg font-bold text-gray-900 mt-0.5">{d.getDate()}</p>
                    <p className="text-xs text-gray-400">
                      {d.toLocaleDateString("tr-TR", { month: "short" })}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Time slots */}
            {selectedDate && (
              <>
                <h2 className="font-semibold text-gray-900 mb-4">Saat Seçin</h2>
                <div className="grid grid-cols-3 gap-2 mb-6">
                  {TIME_SLOTS.map((t) => (
                    <button
                      key={t}
                      onClick={() => setSelectedTime(t)}
                      className={`py-2.5 rounded-lg border-2 text-sm font-medium transition-all ${
                        selectedTime === t
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Platform */}
            {selectedTime && (
              <>
                <h2 className="font-semibold text-gray-900 mb-3">Video Platform</h2>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {(["GOOGLE_MEET", "ZOOM"] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPlatform(p)}
                      className={`py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                        platform === p
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {p === "GOOGLE_MEET" ? "🎥 Google Meet" : "💻 Zoom"}
                    </button>
                  ))}
                </div>
              </>
            )}

            <button
              onClick={() => setStep("confirm")}
              disabled={!selectedDate || !selectedTime}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Devam Et
            </button>
          </div>
        )}

        {step === "confirm" && selectedDate && selectedTime && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Rezervasyonu Onayla</h2>
            <div className="bg-gray-50 rounded-xl p-4 space-y-3 text-sm mb-6">
              <div className="flex justify-between">
                <span className="text-gray-500">Koç/Mentor</span>
                <span className="font-medium">{coach.firstName} {coach.lastName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tarih</span>
                <span className="font-medium">
                  {selectedDate.toLocaleDateString("tr-TR", { dateStyle: "full" })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Saat</span>
                <span className="font-medium">{selectedTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Süre</span>
                <span className="font-medium">50 dakika</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Platform</span>
                <span className="font-medium">{platform === "GOOGLE_MEET" ? "Google Meet" : "Zoom"}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-3">
                <span className="font-semibold text-gray-700">Toplam</span>
                <span className="font-bold text-gray-900">
                  {coach.sessionPrice.toLocaleString("tr-TR")} {coach.currency}
                </span>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-3 text-xs text-blue-700 mb-6">
              💡 Ödeme, seans tamamlandıktan sonra gerçekleşir. Ücretsiz iptal: seanstan 24 saat öncesine kadar.
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep("pick")}
                className="px-4 py-3 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Geri
              </button>
              <button
                onClick={handleBook}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {loading ? "İşleniyor..." : "Seansı Onayla"}
              </button>
            </div>
          </div>
        )}

        {step === "done" && (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <div className="text-5xl mb-4">🎉</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Rezervasyonunuz Onaylandı!</h2>
            <p className="text-gray-500 text-sm mb-6">
              Seans detayları e-posta adresinize gönderildi. Video linki, seans başlamadan 15 dakika önce iletilecek.
            </p>
            <div className="flex flex-col gap-3">
              <Link
                href="/dashboard/sessions"
                className="bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Seanslarımı Gör
              </Link>
              <Link
                href="/explore"
                className="border border-gray-200 text-gray-600 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Explore'a Dön
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
