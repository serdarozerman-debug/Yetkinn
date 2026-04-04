import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Fiyatlandırma — Yetkinn",
  description: "Yetkinn koçluk ve mentorluk seans fiyatları ve paket seçenekleri.",
};

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-4xl font-bold mb-4">Şeffaf Fiyatlandırma</h1>
          <p className="text-blue-100 text-lg">
            Gizli ücret yok. Seans tamamlanmadan ödeme alınmaz.
          </p>
        </div>
      </section>

      {/* User pricing */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Danışan Fiyatları</h2>
            <p className="mt-3 text-gray-500 max-w-xl mx-auto">
              Koç ve mentorlar kendi seans fiyatlarını belirler.
              Aşağıdaki aralıklar platform genelindeki tipik fiyatlardır.
            </p>
          </div>

          {/* Price range cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {priceRanges.map((range) => (
              <div
                key={range.level}
                className={`rounded-2xl p-6 border-2 ${range.highlighted ? "border-blue-600 bg-blue-50" : "border-gray-200 bg-white"}`}
              >
                {range.highlighted && (
                  <div className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full inline-block mb-3">
                    En Popüler
                  </div>
                )}
                <h3 className="text-lg font-bold text-gray-900 mb-1">{range.level}</h3>
                <p className="text-3xl font-bold text-blue-600 mb-1">{range.price}</p>
                <p className="text-sm text-gray-500 mb-4">seans başına (50 dk)</p>
                <ul className="space-y-2">
                  {range.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                      <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Package discounts */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl border border-emerald-200 p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-center">Paket İndirimleri</h3>
            <p className="text-gray-600 text-sm text-center mb-6">
              Birden fazla seans satın alarak tasarruf edin
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {packages.map((pkg) => (
                <div key={pkg.sessions} className="bg-white rounded-xl p-5 text-center border border-emerald-200">
                  <p className="text-3xl font-bold text-emerald-600 mb-1">{pkg.sessions}</p>
                  <p className="text-sm text-gray-500 mb-2">seans paketi</p>
                  <div className="bg-emerald-100 text-emerald-700 rounded-lg px-3 py-1.5 font-semibold text-sm">
                    %{pkg.discount} indirim
                  </div>
                  <p className="text-xs text-gray-400 mt-2">Örn: 1.000₺ seans → {pkg.examplePrice}₺/seans</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Coach/Mentor subscription */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Koç & Mentor Planları</h2>
            <p className="mt-3 text-gray-500">Platforma erişmek için aylık abonelik</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {coachPlans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-8 border-2 ${plan.highlighted ? "border-blue-600 bg-blue-600 text-white" : "border-gray-200 bg-white"}`}
              >
                {plan.highlighted && (
                  <div className="bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full inline-block mb-3">
                    ✨ Önerilen
                  </div>
                )}
                <h3 className={`text-xl font-bold mb-1 ${plan.highlighted ? "text-white" : "text-gray-900"}`}>
                  {plan.name}
                </h3>
                <p className={`text-4xl font-bold mb-1 ${plan.highlighted ? "text-white" : "text-blue-600"}`}>
                  {plan.price}
                </p>
                <p className={`text-sm mb-6 ${plan.highlighted ? "text-blue-100" : "text-gray-500"}`}>/ ay</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className={`flex items-center gap-2 text-sm ${plan.highlighted ? "text-blue-100" : "text-gray-600"}`}>
                      <svg className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? "text-yellow-300" : "text-green-500"}`} fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/coach/apply"
                  className={`w-full block text-center py-3 rounded-xl font-semibold transition-colors ${
                    plan.highlighted
                      ? "bg-white text-blue-600 hover:bg-blue-50"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  Hemen Başla
                </Link>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-gray-500 mt-6">
            + Her seans üzerinden %15 platform komisyonu
          </p>
        </div>
      </section>

      {/* Trust */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Güvenli Ödeme Garantisi</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {trustItems.map((item) => (
              <div key={item.label} className="text-center">
                <div className="text-4xl mb-2">{item.icon}</div>
                <p className="text-sm font-medium text-gray-700">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-blue-600 text-white text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-4">Hemen Başlayın</h2>
          <p className="text-blue-100 mb-8">Ücretsiz kayıt olun, ilk tanışma seansınızı planlayın.</p>
          <Link
            href="/auth/register"
            className="bg-white text-blue-700 px-8 py-4 rounded-xl font-semibold hover:bg-blue-50 transition-colors"
          >
            Ücretsiz Kayıt Ol
          </Link>
        </div>
      </section>
    </div>
  );
}

const priceRanges = [
  {
    level: "Başlangıç",
    price: "500–800₺",
    highlighted: false,
    features: [
      "Yeni koç/mentor profilleri",
      "ACC seviyesi ICF",
      "1–3 yıl deneyim",
      "Ücretsiz tanışma seansı",
    ],
  },
  {
    level: "Profesyonel",
    price: "800–1.500₺",
    highlighted: true,
    features: [
      "PCC seviyesi ICF sertifikalı",
      "5+ yıl deneyim",
      "4.5+ yıldız değerlendirme",
      "Ücretsiz tanışma seansı",
      "Paket seçeneği",
    ],
  },
  {
    level: "Uzman",
    price: "1.500–3.000₺",
    highlighted: false,
    features: [
      "MCC seviyesi ICF sertifikalı",
      "10+ yıl deneyim",
      "Üst düzey yönetici koçluğu",
      "Özelleştirilmiş program",
      "Kurumsal destek",
    ],
  },
];

const packages = [
  { sessions: 4, discount: 10, examplePrice: "900" },
  { sessions: 8, discount: 15, examplePrice: "850" },
  { sessions: 12, discount: 20, examplePrice: "800" },
];

const coachPlans = [
  {
    name: "Starter",
    price: "0₺",
    highlighted: false,
    features: [
      "Platforma kayıt",
      "Profil oluşturma",
      "Sınırlı arama görünürlüğü",
      "Aylık 10 seans limiti",
      "ICF seans takibi",
    ],
  },
  {
    name: "Pro",
    price: "499₺",
    highlighted: true,
    features: [
      "Sınırsız seans",
      "Üst sırada görünürlük",
      "Öne çıkarılmış profil rozeti",
      "ICF PDF sertifika belgesi",
      "Gelişmiş analitik & raporlar",
      "Öncelikli destek",
      "Paket satışı oluşturma",
    ],
  },
];

const trustItems = [
  { icon: "🔒", label: "TLS 1.3 Şifreleme" },
  { icon: "💳", label: "iyzico & Stripe" },
  { icon: "🛡️", label: "PCI DSS Uyumlu" },
  { icon: "↩️", label: "Kolay İade" },
];
