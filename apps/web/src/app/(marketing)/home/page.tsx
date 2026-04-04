import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Yetkinn — Sertifikalı Koçunuzu Bulun",
  description:
    "ICF sertifikalı koçlar ve deneyimli mentorlarla kariyer, liderlik ve kişisel gelişim hedeflerinize ulaşın.",
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-300 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 mb-6 text-sm">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              Türkiye&apos;nin ilk ICF odaklı koçluk platformu
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Kariyer ve Hayat Hedeflerinize{" "}
              <span className="text-yellow-300">Sertifikalı Koçunuzla</span>{" "}
              Ulaşın
            </h1>
            <p className="text-xl text-blue-100 mb-8 leading-relaxed">
              ICF sertifikalı koçlar ve deneyimli mentorlarla eşleşin. Kariyer geçişi,
              liderlik gelişimi ve kişisel dönüşüm için güvenilir platformunuz.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/explore"
                className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-colors shadow-lg"
              >
                Koç Bul
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link
                href="/coach/apply"
                className="inline-flex items-center justify-center gap-2 border-2 border-white/50 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white/10 transition-colors"
              >
                Koç Olarak Katıl
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-3xl font-bold text-yellow-300">{s.value}</p>
                <p className="text-sm text-gray-400 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Nasıl Çalışır?</h2>
            <p className="mt-3 text-gray-500 max-w-xl mx-auto">
              3 adımda koçluk yolculuğunuza başlayın
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div key={step.title} className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl mx-auto mb-4 font-bold">
                  {i + 1}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specializations */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Uzmanlık Alanları</h2>
            <p className="mt-3 text-gray-500">Her ihtiyaç için uzman koç ve mentorlar</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {specializations.map((spec) => (
              <Link
                key={spec.label}
                href={`/explore?specialization=${spec.slug}`}
                className="group flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all"
              >
                <span className="text-2xl">{spec.icon}</span>
                <span className="text-sm font-medium text-gray-700 group-hover:text-blue-700">
                  {spec.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ICF Value Prop */}
      <section className="py-20 bg-gradient-to-r from-emerald-50 to-teal-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 rounded-full px-4 py-1.5 mb-4 text-sm font-medium">
                ✓ ICF Sertifikasyon Sistemi
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Koçlar için Özel:{" "}
                <span className="text-emerald-600">ICF Seans Kanıt Sistemi</span>
              </h2>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Platformumuzda tamamlanan her seans otomatik olarak kaydedilir. ACC&apos;den PCC&apos;ye,
                PCC&apos;den MCC&apos;ye geçiş başvurularınızda Yetkinn seans kayıtlarınızı resmi
                kanıt olarak kullanabilirsiniz.
              </p>
              <ul className="space-y-3">
                {icfFeatures.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-gray-600">
                    <svg className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/auth/register?role=COACH"
                className="mt-8 inline-block bg-emerald-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-emerald-700 transition-colors"
              >
                Koç Olarak Başvur
              </Link>
            </div>
            <div className="bg-white rounded-2xl border border-emerald-200 shadow-sm p-8">
              <h3 className="font-semibold text-gray-900 mb-4">ICF İlerleme Takibi</h3>
              <div className="space-y-4">
                {icfLevels.map((level) => (
                  <div key={level.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700">{level.name}</span>
                      <span className="text-gray-500">{level.hours} seans saati</span>
                    </div>
                    <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${level.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-gray-400">
                * Yetkinn platformu seans saatlerinizi otomatik takip eder
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-blue-600 text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Hemen Başlayın</h2>
          <p className="text-blue-100 mb-8">
            Ücretsiz hesap oluşturun ve ilk tanışma seansınızı planlayın.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/register"
              className="bg-white text-blue-700 px-8 py-4 rounded-xl font-semibold hover:bg-blue-50 transition-colors"
            >
              Ücretsiz Kayıt Ol
            </Link>
            <Link
              href="/explore"
              className="border-2 border-white/50 text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/10 transition-colors"
            >
              Koçlara Göz At
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

const stats = [
  { value: "500+", label: "Aktif Koç & Mentor" },
  { value: "5.000+", label: "Tamamlanan Seans" },
  { value: "4.8★", label: "Ortalama Değerlendirme" },
  { value: "ICF", label: "Standartlarında Kalite" },
];

const steps = [
  {
    title: "Onboarding Anketi",
    description: "Hedeflerinizi, ilgi alanlarınızı ve bütçenizi belirtin. Yapay zeka destekli sistemimiz size en uygun koç/mentorları önerir.",
  },
  {
    title: "Koç/Mentor Seçin",
    description: "Önerilen profilleri inceleyin, değerlendirmeleri okuyun ve ücretsiz tanışma seansı ayarlayın.",
  },
  {
    title: "Seans Başlayın",
    description: "Google Meet veya Zoom üzerinden güvenli, zamanlanmış seansınıza katılın. Her seans otomatik kayıt altına alınır.",
  },
];

const specializations = [
  { slug: "career", label: "Kariyer Koçluğu", icon: "💼" },
  { slug: "leadership", label: "Liderlik", icon: "🎯" },
  { slug: "life", label: "Yaşam Koçluğu", icon: "🌱" },
  { slug: "executive", label: "Yönetici Koçluğu", icon: "👔" },
  { slug: "startup", label: "Girişimcilik", icon: "🚀" },
  { slug: "wellness", label: "Wellness", icon: "✨" },
  { slug: "finance", label: "Finans Mentorluğu", icon: "📈" },
  { slug: "technology", label: "Teknoloji Mentorluğu", icon: "💻" },
];

const icfFeatures = [
  "Her tamamlanan seans otomatik ICF sayacına eklenir",
  "Toplam seans saatinizi anlık takip edin",
  "Resmi ICF seans kanıt belgesi PDF olarak indirin",
  "ACC → PCC → MCC ilerlemenizi görsel olarak takip edin",
];

const icfLevels = [
  { name: "ACC", hours: "100 seans saati", progress: 75 },
  { name: "PCC", hours: "500 seans saati", progress: 45 },
  { name: "MCC", hours: "2500 seans saati", progress: 20 },
];
