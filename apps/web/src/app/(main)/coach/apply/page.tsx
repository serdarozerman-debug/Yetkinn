"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { SPECIALIZATIONS, SPECIALIZATION_LABELS } from "@yetkinn/shared";

export default function CoachApplyPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    type: "COACH" as "COACH" | "MENTOR" | "BOTH",
    bio: "",
    specializations: [] as string[],
    icfLevel: "NONE" as string,
    icfCertificateUrl: "",
    experienceYears: 0,
    sessionPrice: 500,
    currency: "TRY",
    offersFreefIntro: false,
  });

  function toggleSpec(s: string) {
    setForm((prev) => ({
      ...prev,
      specializations: prev.specializations.includes(s)
        ? prev.specializations.filter((x) => x !== s)
        : [...prev.specializations, s],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/coaches/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setLoading(false);

    if (data.success) {
      router.push("/dashboard?applied=1");
    } else {
      setError(data.error ?? "Başvuru sırasında bir hata oluştu");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Koç / Mentor Olarak Başvur</h1>
          <p className="text-gray-500 mt-1">
            Başvurunuz 48 saat içinde incelenecek ve size e-posta ile bildirim gönderilecektir.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Type */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Hizmet Türü</h2>
            <div className="grid grid-cols-3 gap-3">
              {[
                { v: "COACH", l: "Koç", d: "ICF sertifikalı" },
                { v: "MENTOR", l: "Mentor", d: "Deneyim paylaşımı" },
                { v: "BOTH", l: "İkisi de", d: "Koç ve Mentor" },
              ].map((opt) => (
                <button
                  key={opt.v}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, type: opt.v as any }))}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${
                    form.type === opt.v
                      ? "border-blue-600 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <p className="font-semibold text-gray-900 text-sm">{opt.l}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{opt.d}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Bio */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Biyografi</h2>
            <textarea
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              rows={5}
              placeholder="Kendinizi ve uzmanlıklarınızı tanıtın. Danışanlarınıza nasıl yardımcı olursunuz? (En az 100 karakter)"
              className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
              required
              minLength={100}
            />
            <p className="text-xs text-gray-400 mt-1">{form.bio.length} / min. 100 karakter</p>
          </div>

          {/* Specializations */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Uzmanlık Alanları</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SPECIALIZATIONS.map((s) => {
                const selected = form.specializations.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSpec(s)}
                    className={`py-2 px-3 rounded-lg border-2 text-sm font-medium text-left transition-all ${
                      selected
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    {SPECIALIZATION_LABELS[s as keyof typeof SPECIALIZATION_LABELS]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ICF + Experience */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Sertifikasyon & Deneyim</h2>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">ICF Seviyesi</label>
              <select
                value={form.icfLevel}
                onChange={(e) => setForm((p) => ({ ...p, icfLevel: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="NONE">ICF Sertifikam Yok</option>
                <option value="ACC">ACC — Associate Certified Coach</option>
                <option value="PCC">PCC — Professional Certified Coach</option>
                <option value="MCC">MCC — Master Certified Coach</option>
              </select>
            </div>

            {form.icfLevel !== "NONE" && (
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  ICF Sertifika URL (opsiyonel)
                </label>
                <input
                  type="url"
                  value={form.icfCertificateUrl}
                  onChange={(e) => setForm((p) => ({ ...p, icfCertificateUrl: e.target.value }))}
                  placeholder="https://..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Deneyim Yılı
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={form.experienceYears}
                onChange={(e) => setForm((p) => ({ ...p, experienceYears: Number(e.target.value) }))}
                className="w-32 border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Fiyatlandırma</h2>
            <div className="flex gap-3 items-end">
              <div className="flex-1">
                <label className="text-sm font-medium text-gray-700 block mb-2">Seans Fiyatı</label>
                <input
                  type="number"
                  min={50}
                  value={form.sessionPrice}
                  onChange={(e) => setForm((p) => ({ ...p, sessionPrice: Number(e.target.value) }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Para Birimi</label>
                <select
                  value={form.currency}
                  onChange={(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
                  className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="TRY">TRY</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.offersFreefIntro}
                onChange={(e) => setForm((p) => ({ ...p, offersFreefIntro: e.target.checked }))}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <span className="text-sm text-gray-700">
                Ücretsiz 15 dakikalık tanışma seansı sun
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || form.specializations.length === 0 || form.bio.length < 100}
            className="w-full bg-blue-600 text-white py-4 rounded-xl font-semibold text-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Başvuru gönderiliyor..." : "Başvuruyu Gönder"}
          </button>
        </form>
      </div>
    </div>
  );
}
