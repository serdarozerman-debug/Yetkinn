"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";

// Favorites stored in localStorage for now (backend can be added with a Favorite model later)
export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load favorited coach IDs from localStorage
    const saved = JSON.parse(localStorage.getItem("yetkinn_favorites") ?? "[]") as string[];
    if (saved.length === 0) {
      setLoading(false);
      return;
    }
    // Fetch coach details for saved IDs
    Promise.all(
      saved.map((id) =>
        fetch(`/api/coaches/${id}`)
          .then((r) => r.json())
          .then((d) => d.data)
          .catch(() => null)
      )
    ).then((coaches) => {
      setFavorites(coaches.filter(Boolean));
      setLoading(false);
    });
  }, []);

  function removeFavorite(coachId: string) {
    const saved = JSON.parse(localStorage.getItem("yetkinn_favorites") ?? "[]") as string[];
    const updated = saved.filter((id) => id !== coachId);
    localStorage.setItem("yetkinn_favorites", JSON.stringify(updated));
    setFavorites((prev) => prev.filter((c) => c.id !== coachId));
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Favori Koçlar</h1>
          <Link
            href="/explore"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Koç Keşfet
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <div className="text-5xl mb-4">❤️</div>
            <p className="text-gray-600 font-medium">Favori koçunuz yok</p>
            <p className="text-sm text-gray-400 mt-1">
              Koç profillerinde kalp ikonuna tıklayarak favorilerinize ekleyebilirsiniz
            </p>
            <Link
              href="/explore"
              className="mt-4 inline-block bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Koçları Keşfet
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {favorites.map((coach) => (
              <div key={coach.id} className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg flex-shrink-0">
                      {coach.firstName[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 truncate">
                        {coach.firstName} {coach.lastName}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {coach.type === "COACH" ? "Koç" : coach.type === "MENTOR" ? "Mentor" : "Koç & Mentor"}
                        {coach.icfLevel !== "NONE" && ` · ICF ${coach.icfLevel}`}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-yellow-400 text-xs">★</span>
                        <span className="text-xs text-gray-600">{Number(coach.averageRating).toFixed(1)}</span>
                        <span className="text-xs text-gray-400">({coach.reviewCount})</span>
                        <span className="text-xs text-gray-500">· {Number(coach.sessionPrice).toLocaleString("tr-TR")} ₺</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFavorite(coach.id)}
                    className="text-red-400 hover:text-red-600 transition-colors text-xl flex-shrink-0"
                    title="Favorilerden çıkar"
                  >
                    ❤️
                  </button>
                </div>
                <div className="flex gap-2 mt-4">
                  <Link
                    href={`/coach/${coach.id}`}
                    className="flex-1 text-center border border-gray-200 text-gray-700 py-2 rounded-lg text-xs font-medium hover:bg-gray-50 transition-colors"
                  >
                    Profil
                  </Link>
                  <Link
                    href={`/coach/${coach.id}/book`}
                    className="flex-1 text-center bg-blue-600 text-white py-2 rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors"
                  >
                    Rezervasyon
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
