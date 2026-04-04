"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

const STEPS = 3;

const GOALS = [
  { id: "career_transition", label: "Kariyer Geçişi", icon: "🔄" },
  { id: "leadership", label: "Liderlik Geliştirme", icon: "🎯" },
  { id: "performance", label: "Performans Artışı", icon: "📈" },
  { id: "work_life_balance", label: "İş-Hayat Dengesi", icon: "⚖️" },
  { id: "entrepreneurship", label: "Girişimcilik", icon: "🚀" },
  { id: "personal_growth", label: "Kişisel Gelişim", icon: "🌱" },
  { id: "confidence", label: "Özgüven Geliştirme", icon: "💪" },
  { id: "academic", label: "Akademik/Kariyer Planı", icon: "🎓" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState({
    goals: [] as string[],
    coachingType: "coach" as "coach" | "mentor" | "both",
    budget: "" as string,
    frequency: "" as string,
  });

  function toggleGoal(id: string) {
    setAnswers((prev) => ({
      ...prev,
      goals: prev.goals.includes(id)
        ? prev.goals.filter((g) => g !== id)
        : [...prev.goals, id],
    }));
  }

  async function handleComplete() {
    setLoading(true);
    await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(answers),
    });
    router.push("/explore");
  }

  const firstName = session?.user?.firstName ?? "Hoş Geldiniz";

  return (
    <div className="w-full max-w-lg">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-gray-400 mb-2">
            <span>Adım {step} / {STEPS}</span>
            <span>{Math.round((step / STEPS) * 100)}% tamamlandı</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-500"
              style={{ width: `${(step / STEPS) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1 — Goals */}
        {step === 1 && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">
              Merhaba, {firstName}! 👋
            </h2>
            <p className="text-gray-500 text-sm mb-6">
              Hangi hedeflere ulaşmak istiyorsunuz? (Birden fazla seçebilirsiniz)
            </p>
            <div className="grid grid-cols-2 gap-3">
              {GOALS.map((goal) => {
                const selected = answers.goals.includes(goal.id);
                return (
                  <button
                    key={goal.id}
                    onClick={() => toggleGoal(goal.id)}
                    className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all text-sm ${
                      selected
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-xl">{goal.icon}</span>
                    <span className="font-medium">{goal.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setStep(2)}
              disabled={answers.goals.length === 0}
              className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Devam Et
            </button>
          </div>
        )}

        {/* Step 2 — Type + Budget */}
        {step === 2 && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">Tercihleriniz</h2>
            <p className="text-gray-500 text-sm mb-6">
              Ne tür desteğe ihtiyacınız var?
            </p>
            <div className="space-y-5">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Hizmet türü
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: "coach", label: "Koç", desc: "Hedef odaklı" },
                    { value: "mentor", label: "Mentor", desc: "Deneyim paylaşımı" },
                    { value: "both", label: "İkisi de", desc: "Fark etmez" },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setAnswers((p) => ({ ...p, coachingType: opt.value as any }))}
                      className={`p-3 rounded-xl border-2 text-center transition-all ${
                        answers.coachingType === opt.value
                          ? "border-blue-600 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <p className="font-medium text-sm text-gray-800">{opt.label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Seans bütçesi (seans başına)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {["0-500 TRY", "500-1000 TRY", "1000-2000 TRY", "2000+ TRY"].map((b) => (
                    <button
                      key={b}
                      onClick={() => setAnswers((p) => ({ ...p, budget: b }))}
                      className={`py-2.5 px-3 rounded-lg border-2 text-sm font-medium transition-all ${
                        answers.budget === b
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">
                  Seans sıklığı
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { v: "weekly", l: "Haftalık" },
                    { v: "biweekly", l: "2 Haftada" },
                    { v: "monthly", l: "Aylık" },
                  ].map((f) => (
                    <button
                      key={f.v}
                      onClick={() => setAnswers((p) => ({ ...p, frequency: f.v }))}
                      className={`py-2.5 rounded-lg border-2 text-sm font-medium transition-all ${
                        answers.frequency === f.v
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-gray-200 text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {f.l}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-3 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Geri
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!answers.budget || !answers.frequency}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Devam Et
              </button>
            </div>
          </div>
        )}

        {/* Step 3 — Summary */}
        {step === 3 && (
          <div>
            <div className="text-center mb-6">
              <div className="text-5xl mb-3">🎉</div>
              <h2 className="text-xl font-bold text-gray-900">Harika!</h2>
              <p className="text-gray-500 text-sm mt-1">
                Tercihleri kaydettik. Şimdi size özel koç/mentor önerileri hazır.
              </p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Hedefler</span>
                <span className="font-medium text-gray-700">
                  {answers.goals.length} hedef seçildi
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tür</span>
                <span className="font-medium text-gray-700 capitalize">{answers.coachingType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Bütçe</span>
                <span className="font-medium text-gray-700">{answers.budget}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Sıklık</span>
                <span className="font-medium text-gray-700">{answers.frequency}</span>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setStep(2)}
                className="px-4 py-3 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Geri
              </button>
              <button
                onClick={handleComplete}
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {loading ? "Kaydediliyor..." : "Koçları Keşfet →"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
