import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Sertifikalı Koçunuzu{" "}
          <span className="text-blue-600">Bulun</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
          ICF sertifikalı koçlar ve deneyimli mentorlarla kariyer, liderlik ve
          kişisel gelişim hedeflerinize ulaşın.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/explore"
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Koç/Mentor Bul
          </Link>
          <Link
            href="/coach/apply"
            className="border border-blue-600 text-blue-600 px-8 py-3 rounded-lg font-medium hover:bg-blue-50 transition-colors"
          >
            Koç Olarak Katıl
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature) => (
            <div key={feature.title} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="text-3xl mb-4">{feature.icon}</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

const features = [
  {
    icon: "🏆",
    title: "ICF Sertifikalı Koçlar",
    description: "Tüm koçlarımız ICF (ACC/PCC/MCC) sertifikasına sahip. Kalite güvencesi ile platformumuzda yer alıyorlar.",
  },
  {
    icon: "📅",
    title: "Kolay Randevu Sistemi",
    description: "Koçunuzun müsait saatlerinden dilediğinizi seçin, Google Meet veya Zoom üzerinden seansınızı gerçekleştirin.",
  },
  {
    icon: "🎯",
    title: "Akıllı Eşleştirme",
    description: "Hedeflerinize ve tercihlerinize göre en uygun koç/mentor adaylarını size özel olarak listeleriz.",
  },
];
