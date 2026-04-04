"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/shared/Navbar";

export default function CoachReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [avgRating, setAvgRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [respondingTo, setRespondingTo] = useState<string | null>(null);
  const [responseText, setResponseText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/reviews?pageSize=50")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setReviews(d.data.items);
          setAvgRating(d.data.averageRating);
          setReviewCount(d.data.reviewCount);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function handleRespond(reviewId: string) {
    if (!responseText.trim()) return;
    setSubmitting(true);
    const res = await fetch(`/api/reviews/${reviewId}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ response: responseText.trim() }),
    });
    if (res.ok) {
      setReviews((prev) =>
        prev.map((r) => r.id === reviewId ? { ...r, response: responseText.trim() } : r)
      );
      setRespondingTo(null);
      setResponseText("");
    }
    setSubmitting(false);
  }

  const ratingDist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
    pct: reviews.length > 0 ? (reviews.filter((r) => r.rating === star).length / reviews.length) * 100 : 0,
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Değerlendirmelerim</h1>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
          </div>
        ) : (
          <>
            {/* Summary */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Average */}
                <div className="text-center">
                  <p className="text-6xl font-bold text-yellow-400">{avgRating.toFixed(1)}</p>
                  <div className="flex justify-center gap-1 mt-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span key={s} className={s <= Math.round(avgRating) ? "text-yellow-400 text-xl" : "text-gray-200 text-xl"}>★</span>
                    ))}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{reviewCount} değerlendirme</p>
                </div>
                {/* Distribution */}
                <div className="space-y-2">
                  {ratingDist.map(({ star, count, pct }) => (
                    <div key={star} className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 w-4">{star}</span>
                      <span className="text-yellow-400 text-xs">★</span>
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-gray-400 w-6">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Reviews list */}
            {reviews.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                <div className="text-4xl mb-3">⭐</div>
                <p className="text-gray-600 font-medium">Henüz değerlendirme yok</p>
                <p className="text-sm text-gray-400 mt-1">Seanslarınızı tamamladıkça değerlendirmeler burada görünecek</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.id} className="bg-white rounded-xl border border-gray-200 p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold flex-shrink-0">
                          {review.reviewerName[0]}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{review.reviewerName}</p>
                          <p className="text-xs text-gray-400">
                            {new Date(review.sessionDate).toLocaleDateString("tr-TR", { dateStyle: "medium" })}
                          </p>
                        </div>
                      </div>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <span key={s} className={s <= review.rating ? "text-yellow-400" : "text-gray-200"}>★</span>
                        ))}
                      </div>
                    </div>

                    {review.comment && (
                      <p className="text-sm text-gray-700 mb-3">{review.comment}</p>
                    )}

                    {/* Existing response */}
                    {review.response && (
                      <div className="bg-blue-50 rounded-lg p-3 border border-blue-100 mb-3">
                        <p className="text-xs font-medium text-blue-700 mb-1">Yanıtınız:</p>
                        <p className="text-sm text-blue-800">{review.response}</p>
                      </div>
                    )}

                    {/* Respond form */}
                    {respondingTo === review.id ? (
                      <div className="mt-3">
                        <textarea
                          value={responseText}
                          onChange={(e) => setResponseText(e.target.value)}
                          rows={3}
                          placeholder="Değerlendirmeye yanıtınızı yazın..."
                          className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                        />
                        <div className="flex gap-2 mt-2">
                          <button
                            onClick={() => handleRespond(review.id)}
                            disabled={submitting || !responseText.trim()}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                          >
                            {submitting ? "Gönderiliyor..." : "Yanıtla"}
                          </button>
                          <button
                            onClick={() => { setRespondingTo(null); setResponseText(""); }}
                            className="border border-gray-200 text-gray-500 px-4 py-2 rounded-lg text-xs font-medium hover:bg-gray-50 transition-colors"
                          >
                            İptal
                          </button>
                        </div>
                      </div>
                    ) : !review.response && (
                      <button
                        onClick={() => setRespondingTo(review.id)}
                        className="text-xs text-blue-600 hover:text-blue-800 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                      >
                        Yanıtla
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
