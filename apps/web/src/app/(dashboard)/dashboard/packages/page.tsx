"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/shared/Navbar";

const PACKAGE_SIZES = [4, 8, 12];

export default function PackagesPage() {
  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [sessionPrice, setSessionPrice] = useState<number>(0);
  const [form, setForm] = useState({ sessionCount: 4, totalPrice: 0, discountPercentage: 10 });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Get coach's session price to help with suggestions
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.data?.coachMentorProfile?.sessionPrice) {
          setSessionPrice(Number(d.data.coachMentorProfile.sessionPrice));
        }
      });

    fetch("/api/coaches/packages")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setPackages(d.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  function calcSuggestedPrice(sessionCount: number, discount: number) {
    if (sessionPrice <= 0) return 0;
    return Math.round(sessionPrice * sessionCount * (1 - discount / 100));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch("/api/coaches/packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const data = await res.json();
      setPackages((prev) => [...prev, data.data]);
      setShowForm(false);
      setForm({ sessionCount: 4, totalPrice: 0, discountPercentage: 10 });
    }
    setSubmitting(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Bu paketi silmek istediğinizden emin misiniz?")) return;
    const res = await fetch(`/api/coaches/packages?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setPackages((prev) => prev.filter((p) => p.id !== id));
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Paket Yönetimi</h1>
            <p className="text-sm text-gray-500 mt-1">Çoklu seans paketleri oluşturun ve yönetin</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            + Paket Ekle
          </button>
        </div>

        {/* Create form */}
        {showForm && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h2 className="font-semibold text-gray-900 mb-4">Yeni Paket</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Seans Sayısı</label>
                <div className="flex gap-3">
                  {PACKAGE_SIZES.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setForm((p) => ({
                        ...p,
                        sessionCount: size,
                        totalPrice: calcSuggestedPrice(size, p.discountPercentage),
                      }))}
                      className={`px-6 py-3 rounded-xl border-2 font-semibold transition-all ${
                        form.sessionCount === size
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {size} Seans
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">İndirim Oranı (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={form.discountPercentage}
                    onChange={(e) => {
                      const disc = Number(e.target.value);
                      setForm((p) => ({
                        ...p,
                        discountPercentage: disc,
                        totalPrice: calcSuggestedPrice(p.sessionCount, disc),
                      }));
                    }}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  {sessionPrice > 0 && form.discountPercentage > 0 && (
                    <p className="text-xs text-gray-400 mt-1">
                      Önerilen: {calcSuggestedPrice(form.sessionCount, form.discountPercentage).toLocaleString("tr-TR")} ₺
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Toplam Fiyat (₺)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.totalPrice}
                    onChange={(e) => setForm((p) => ({ ...p, totalPrice: Number(e.target.value) }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 border border-gray-200 rounded-lg text-gray-600 text-sm hover:bg-gray-50 transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={submitting || form.totalPrice <= 0}
                  className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {submitting ? "Oluşturuluyor..." : "Paketi Oluştur"}
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
          </div>
        ) : packages.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <div className="text-4xl mb-3">📦</div>
            <p className="text-gray-600 font-medium">Henüz paket oluşturmadınız</p>
            <p className="text-sm text-gray-400 mt-1">
              Paket oluşturmak danışanlarınıza çoklu seans indirimi sunmanızı sağlar
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {packages.map((pkg) => {
              const perSessionPrice = pkg.totalPrice / pkg.sessionCount;
              return (
                <div key={pkg.id} className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                        <span className="text-xl font-bold text-blue-600">{pkg.sessionCount}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{pkg.sessionCount} Seans Paketi</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className="text-sm text-gray-700">{pkg.totalPrice.toLocaleString("tr-TR")} ₺ toplam</p>
                          {pkg.discountPercentage > 0 && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                              %{pkg.discountPercentage} indirim
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {perSessionPrice.toLocaleString("tr-TR", { maximumFractionDigits: 0 })} ₺/seans
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(pkg.id)}
                      className="text-red-400 hover:text-red-600 border border-red-200 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-50 transition-colors"
                    >
                      Sil
                    </button>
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
