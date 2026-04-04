"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function SessionReviewPage() {
  const params = useParams<{ id: string }>();
  const sessionId = params?.id ?? "";
  const router = useRouter();

  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch session details to show context
    fetch(`/api/bookings?pageSize=100`)
      .then((r) => r.json())
      .then((d) => {
        const booking = (d.data?.items ?? []).find((b: any) => b.session.id === sessionId);
        if (booking) setSession(booking.session);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [sessionId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      setError("Lütfen bir puan seçin.");
      return;
    }
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, rating, comment }),
    });

    const data = await res.json();
    setSubmitting(false);

    if (data.success) {
      setDone(true);
    } else {
      setError(data.error ?? "Değerlendirme gönderilemedi.");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center max-w-md w-full">
          <div className="text-6xl mb-4">⭐</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Değerlendirme Gönderildi!</h2>
          <p className="text-gray-500 text-sm mb-6">
            Geri bildiriminiz koçun profil puanını iyileştirmeye katkı sağlıyor. Teşekkür ederiz!
          </p>
          {/* AI Analysis CTA */}
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 mb-6 text-left">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">🤖</span>
              <p className="font-medium text-purple-900 text-sm">Yapay Zeka Seans Analizi</p>
            </div>
            <p className="text-xs text-purple-700">
              Bu seansınızı AI ile analiz edin; anahtar çıkarımlar, aksiyon maddeleri ve bir sonraki seans önerileri alın.
            </p>
            <Link
              href={`/sessions/${sessionId}/analysis`}
              className="mt-3 inline-block bg-purple-600 text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-purple-700 transition-colors"
            >
              AI Analizi Gör →
            </Link>
          </div>
          <div className="flex gap-3">
            <Link
              href="/dashboard/sessions"
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm"
            >
              Seanslarıma Dön
            </Link>
            <Link
              href="/explore"
              className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors text-sm"
            >
              Koç Bul
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const coachName = session
    ? `${session.coachMentor?.user?.firstName ?? ""} ${session.coachMentor?.user?.lastName ?? ""}`.trim()
    : "Koç/Mentor";

  const ratingLabels = ["", "Çok Kötü", "Kötü", "Orta", "İyi", "Mükemmel"];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-lg mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dashboard/sessions" className="text-gray-400 hover:text-gray-600">
            ← Geri
          </Link>
          <h1 className="text-xl font-bold text-gray-900">Seansı Değerlendir</h1>
        </div>

        {/* Session context */}
        {session && (
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
              {coachName[0]}
            </div>
            <div>
              <p className="font-medium text-gray-900 text-sm">{coachName}</p>
              <p className="text-xs text-gray-500">
                {new Date(session.scheduledAt).toLocaleDateString("tr-TR", { dateStyle: "full" })}
                {" · "}
                {session.durationMinutes} dakika
              </p>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-1">Seansınız Nasıldı?</h2>
          <p className="text-gray-500 text-sm mb-6">
            Geri bildiriminiz hem koç/mentoru hem de platformu iyileştirmemize yardımcı olur.
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Star rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Puan (1-5)</label>
              <div className="flex gap-3 justify-center mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="text-4xl transition-transform hover:scale-110 focus:outline-none"
                  >
                    <span className={star <= (hoverRating || rating) ? "text-yellow-400" : "text-gray-200"}>
                      ★
                    </span>
                  </button>
                ))}
              </div>
              {(hoverRating || rating) > 0 && (
                <p className="text-center text-sm font-medium text-gray-700">
                  {ratingLabels[hoverRating || rating]}
                </p>
              )}
            </div>

            {/* Comment */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Yorum (opsiyonel)
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                placeholder="Bu seansın size nasıl bir katkısı oldu? Koç/mentor ile deneyiminizi paylaşın..."
                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                maxLength={1000}
              />
              <p className="text-xs text-gray-400 mt-1 text-right">{comment.length}/1000</p>
            </div>

            {/* Privacy note */}
            <div className="bg-blue-50 rounded-lg p-3 text-xs text-blue-700">
              🔒 Yorumunuz diğer kullanıcılar tarafından görüntülenebilir, ancak kimliğiniz korunur.
            </div>

            <div className="flex gap-3">
              <Link
                href="/dashboard/sessions"
                className="px-4 py-3 border border-gray-200 rounded-lg text-gray-600 text-sm hover:bg-gray-50 transition-colors"
              >
                Şimdi Değil
              </Link>
              <button
                type="submit"
                disabled={submitting || rating === 0}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {submitting ? "Gönderiliyor..." : "Değerlendirmeyi Gönder"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
