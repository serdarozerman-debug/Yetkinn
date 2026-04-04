import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Hakkımızda — Yetkinn",
  description: "Yetkinn, Türkiye'nin ilk ICF odaklı koçluk ve mentorluk marketplace'idir.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 mb-6 text-sm">
            🇹🇷 Türkiye&apos;nin İlk ICF Koçluk Platformu
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-6">
            Koçluk ve Mentorluğu<br />
            <span className="text-yellow-300">Herkes için Erişilebilir</span> Kılıyoruz
          </h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            Yetkinn, ICF sertifikalı koçları ve deneyimli mentorları bireyler ve kurumlarla
            buluşturan Türkiye merkezli, küresel ölçekli bir platform.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-gray-900 text-white py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {platformStats.map((s) => (
              <div key={s.label}>
                <p className="text-3xl font-bold text-yellow-300">{s.value}</p>
                <p className="text-sm text-gray-400 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Misyonumuz</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Yetkinn&apos;in amacı, kaliteli koçluk ve mentorluk hizmetlerine erişimi
                demokratikleştirmektir. ICF standartlarını merkeze alarak, hem koçların
                mesleki gelişimine katkı sağlarken hem de danışanların kariyer ve kişisel
                gelişim hedeflerine ulaşmasını kolaylaştırıyoruz.
              </p>
              <p className="text-gray-600 leading-relaxed mb-6">
                Hiwell&apos;in terapi alanındaki başarılı modelini ilham alarak, koçluk
                ekosistemi için özel olarak tasarlanmış bir platform inşa ettik. ICF sertifika
                takip sistemi, koçların hem danışanlarına daha iyi hizmet vermesini hem de
                kendi mesleki belgelerini kolayca yönetmesini sağlıyor.
              </p>
              <div className="flex gap-4">
                <Link
                  href="/explore"
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Koç Bul
                </Link>
                <Link
                  href="/coach/apply"
                  className="border border-blue-600 text-blue-600 px-6 py-3 rounded-lg font-medium hover:bg-blue-50 transition-colors"
                >
                  Koç Olarak Katıl
                </Link>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
              <h3 className="font-semibold text-gray-900 mb-4">Neden Yetkinn?</h3>
              <ul className="space-y-3">
                {whyItems.map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="text-2xl flex-shrink-0">{item.icon}</span>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{item.title}</p>
                      <p className="text-gray-500 text-xs mt-0.5">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ICF Focus */}
      <section className="py-20 bg-emerald-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 rounded-full px-4 py-1.5 mb-4 text-sm font-medium">
            ✓ ICF Sertifikasyon Ortağı
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            ICF Standartlarında Koçluk
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto mb-10">
            International Coaching Federation (ICF) dünyanın en prestijli koçluk sertifikasyon
            kuruluşudur. Yetkinn, ICF sertifikalı koçları ön plana çıkarırken koçların ACC, PCC ve
            MCC sertifikasyon süreçlerini platform üzerinden takip etmelerine olanak tanır.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {icfLevels.map((level) => (
              <div key={level.name} className="bg-white rounded-xl border border-emerald-200 p-6">
                <p className="text-2xl font-bold text-emerald-600 mb-1">{level.name}</p>
                <p className="text-sm font-medium text-gray-700 mb-2">{level.fullName}</p>
                <p className="text-xs text-gray-500">{level.hours} seans saati gereklidir</p>
                <div className="mt-3 h-2 bg-emerald-100 rounded-full">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${level.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How we work */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Nasıl Çalışıyoruz?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItems.map((item, i) => (
              <div key={item.title} className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl mx-auto mb-4 font-bold">
                  {i + 1}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Kurucu Ekip</h2>
            <p className="mt-3 text-gray-500">Yetkinn&apos;i hayata geçiren kişiler</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {teamMembers.map((member) => (
              <div key={member.name} className="bg-white rounded-xl border border-gray-200 p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-2xl font-bold mx-auto mb-4">
                  {member.name[0]}
                </div>
                <p className="font-semibold text-gray-900">{member.name}</p>
                <p className="text-sm text-blue-600 mt-0.5">{member.title}</p>
                <p className="text-xs text-gray-500 mt-2">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-blue-600 text-white text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-4">Yetkinn Topluluğuna Katılın</h2>
          <p className="text-blue-100 mb-8">
            Kariyer ve kişisel gelişim yolculuğunuza bugün başlayın.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/register"
              className="bg-white text-blue-700 px-8 py-4 rounded-xl font-semibold hover:bg-blue-50 transition-colors"
            >
              Ücretsiz Kayıt Ol
            </Link>
            <Link
              href="/contact"
              className="border-2 border-white/50 text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/10 transition-colors"
            >
              Bize Ulaşın
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

const platformStats = [
  { value: "500+", label: "Aktif Koç & Mentor" },
  { value: "5.000+", label: "Tamamlanan Seans" },
  { value: "4.8★", label: "Ortalama Değerlendirme" },
  { value: "50+", label: "Kurumsal Müşteri" },
];

const whyItems = [
  {
    icon: "🏆",
    title: "ICF Odaklı Kalite",
    desc: "Yalnızca ICF sertifikalı veya başvuru aşamasındaki koçlar",
  },
  {
    icon: "🔒",
    title: "%100 Gizlilik",
    desc: "Seans içerikleri hiçbir şekilde kaydedilmez veya üçüncü kişilerle paylaşılmaz",
  },
  {
    icon: "🎯",
    title: "Akıllı Eşleştirme",
    desc: "Onboarding anketi ile size en uygun koç/mentor önerilir",
  },
  {
    icon: "🤝",
    title: "Ücretsiz Tanışma",
    desc: "15 dakikalık ücretsiz ön görüşme ile uyumu test edin",
  },
  {
    icon: "📊",
    title: "ICF Takip Sistemi",
    desc: "Koçlar için otomatik seans saati sayacı ve sertifika kanıt belgesi",
  },
  {
    icon: "🏢",
    title: "B2C & B2B",
    desc: "Bireysel kullanıcılar ve kurumsal çözümler için tek platform",
  },
];

const icfLevels = [
  { name: "ACC", fullName: "Associate Certified Coach", hours: "100", progress: 33 },
  { name: "PCC", fullName: "Professional Certified Coach", hours: "500", progress: 66 },
  { name: "MCC", fullName: "Master Certified Coach", hours: "2500", progress: 100 },
];

const howItems = [
  {
    title: "Onboarding ve Eşleştirme",
    desc: "Hedeflerinizi, tercihlerinizi ve bütçenizi belirlediğinizde yapay zeka destekli sistemimiz en uygun koç/mentorları önerir.",
  },
  {
    title: "Ücretsiz Tanışma Seansı",
    desc: "Seçtiğiniz koç veya mentorla 15 dakikalık ücretsiz tanışma seansı yapın. Uyumu değerlendirin.",
  },
  {
    title: "Seans ve Gelişim Takibi",
    desc: "Google Meet veya Zoom üzerinden seansınıza katılın. Her seans otomatik ICF sayacına eklenir, ilerlemeniz takip edilir.",
  },
];

const teamMembers = [
  {
    name: "Ahmet Yılmaz",
    title: "CEO & Co-Founder",
    bio: "10+ yıl teknoloji girişimcisi. Önceki çıkışlar: 2 SaaS startup.",
  },
  {
    name: "Zeynep Kaya",
    title: "CTO & Co-Founder",
    bio: "Ex-Google mühendis. Full-stack & AI altyapı uzmanı.",
  },
  {
    name: "Mehmet Demir",
    title: "CPO & Co-Founder",
    bio: "PCC sertifikalı koç. ICF Türkiye üyesi. UX tasarım deneyimi.",
  },
];
