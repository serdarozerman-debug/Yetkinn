"use client";

import { useState } from "react";
import Link from "next/link";

export default function FaqPage() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered =
    activeCategory === "all"
      ? faqItems
      : faqItems.filter((item) => item.category === activeCategory);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-4xl font-bold mb-4">Sıkça Sorulan Sorular</h1>
          <p className="text-blue-100 text-lg">
            Yetkinn hakkında merak ettiğiniz her şeyi burada bulabilirsiniz.
          </p>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat.id
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>

        {/* FAQ accordion */}
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="border border-gray-200 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenId(openId === item.id ? null : item.id)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors"
              >
                <span className="font-medium text-gray-900 pr-4">{item.question}</span>
                <svg
                  className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-200 ${
                    openId === item.id ? "rotate-180" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {openId === item.id && (
                <div className="px-5 pb-5 text-gray-600 text-sm leading-relaxed border-t border-gray-100 pt-3">
                  {item.answer}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Still have questions */}
        <div className="mt-12 bg-blue-50 rounded-2xl p-8 text-center border border-blue-100">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Sorunuz hâlâ yanıtlanmadı mı?</h2>
          <p className="text-gray-600 text-sm mb-6">
            Destek ekibimiz size yardımcı olmaktan memnuniyet duyar.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/contact"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Bize Ulaşın
            </Link>
            <a
              href="mailto:destek@yetkinn.com"
              className="border border-blue-300 text-blue-600 px-6 py-3 rounded-lg font-medium hover:bg-blue-50 transition-colors"
            >
              destek@yetkinn.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

const categories = [
  { id: "all", label: "Tümü", icon: "📋" },
  { id: "general", label: "Genel", icon: "ℹ️" },
  { id: "coach", label: "Koç/Mentor", icon: "🎯" },
  { id: "booking", label: "Rezervasyon", icon: "📅" },
  { id: "payment", label: "Ödeme", icon: "💳" },
  { id: "privacy", label: "Gizlilik", icon: "🔒" },
];

const faqItems = [
  // GENERAL
  {
    id: "g1",
    category: "general",
    question: "Yetkinn nedir?",
    answer: "Yetkinn, ICF sertifikalı koçlar ve deneyimli mentorları bireyler ve kurumlarla buluşturan Türkiye'nin ilk ICF odaklı koçluk ve mentorluk platformudur. Kariyer, liderlik, kişisel gelişim gibi alanlarda online seans imkânı sunar.",
  },
  {
    id: "g2",
    category: "general",
    question: "Koçluk ile mentorluk arasındaki fark nedir?",
    answer: "Koçluk, ICF standartlarında soru sorarak danışanın kendi cevaplarını bulmasını destekleyen bir süreçtir. Mentorluk ise deneyimli bir profesyonelin bilgi ve deneyimini paylaşmasına dayalıdır. Yetkinn her iki hizmeti de sunar.",
  },
  {
    id: "g3",
    category: "general",
    question: "Platforma nasıl kayıt olabilirim?",
    answer: "Kayıt Ol butonuna tıklayarak e-posta veya Google hesabınızla ücretsiz kayıt olabilirsiniz. Kayıt sonrasında kısa bir onboarding anketi doldurarak size en uygun koç/mentor önerilerini alırsınız.",
  },
  {
    id: "g4",
    category: "general",
    question: "Ücretsiz tanışma seansı nedir?",
    answer: "Bazı koç ve mentorlar, danışanların uyumu değerlendirmesi için 15 dakikalık ücretsiz ön görüşme sunmaktadır. Bu görüşmede koç/mentoru tanıyabilir, sorularınızı sorabilir ve başlamak isteyip istemediğinize karar verebilirsiniz.",
  },

  // COACH
  {
    id: "c1",
    category: "coach",
    question: "Koç veya mentor olarak nasıl başvurabilirim?",
    answer: "\"Koç Olarak Katıl\" sayfasından başvuru formunu doldurabilirsiniz. ICF sertifika seviyenizi, uzmanlık alanlarınızı ve seans fiyatınızı belirterek başvurun. Ekibimiz 48 saat içinde başvurunuzu değerlendirir.",
  },
  {
    id: "c2",
    category: "coach",
    question: "ICF sertifikası zorunlu mu?",
    answer: "ICF sertifikası zorunlu değildir, ancak ICF sertifikalı koçlar profillerinde öne çıkarılır ve daha fazla danışan çekme olasılıkları yüksektir. Sertifika başvurusu aşamasında olan koçlar da platforma kabul edilebilir.",
  },
  {
    id: "c3",
    category: "coach",
    question: "ICF seans kanıt sistemi nasıl çalışır?",
    answer: "Platformda tamamladığınız her seans otomatik olarak ICF seans sayacınıza eklenir. Dashboard'unuzdan toplam seans saatinizi takip edebilir, ACC'den PCC'ye veya MCC'ye başvurunuzda kullanmak üzere resmi PDF belgesi indirebilirsiniz.",
  },
  {
    id: "c4",
    category: "coach",
    question: "Platform komisyonu nedir?",
    answer: "Yetkinn, her tamamlanan seans üzerinden %15 komisyon alır. Kalan %85 koç/mentor'a haftalık ödeme olarak aktarılır.",
  },
  {
    id: "c5",
    category: "coach",
    question: "Müsaitlik takvimimi nasıl yönetirim?",
    answer: "Dashboard'unuzdaki 'Müsaitlik Takvimi' bölümünden hangi gün ve saatlerde müsait olduğunuzu belirleyebilirsiniz. Danışanlar yalnızca müsait olduğunuz slotlardan rezervasyon yapabilir.",
  },

  // BOOKING
  {
    id: "b1",
    category: "booking",
    question: "Seans rezervasyonu nasıl yapılır?",
    answer: "Explore sayfasından koç/mentor profiline gidin, 'Seans Rezervasyonu Yap' butonuna tıklayın, uygun tarih ve saati seçin, video platformunu belirleyin ve onaylayın. Tüm süreç 3 adımda tamamlanır.",
  },
  {
    id: "b2",
    category: "booking",
    question: "Seanslar ne kadar sürüyor?",
    answer: "Standart seans süresi 50 dakikadır. Bazı koç/mentorlar 30, 60 veya 90 dakikalık seçenekler de sunabilir.",
  },
  {
    id: "b3",
    category: "booking",
    question: "Seansımı iptal edebilir miyim?",
    answer: "Evet. Seans saatinden 24 saat öncesine kadar iptal ettiğinizde %100 iade yapılır. 24 saat içinde iptal durumunda %50 iade uygulanır.",
  },
  {
    id: "b4",
    category: "booking",
    question: "Seansı nasıl yeniden planlarım?",
    answer: "Dashboard'unuzdaki seans detayından 'Yeniden Planla' seçeneğine tıklayarak koç/mentor ile uygun bir saat belirleyebilirsiniz. Yeniden planlama seans saatinden 24 saat öncesine kadar ücretsizdir.",
  },
  {
    id: "b5",
    category: "booking",
    question: "Seansa nasıl katılırım?",
    answer: "Rezervasyon onaylandıktan sonra seans saatinden 15 dakika önce video linki e-posta ve platform üzerinden gönderilir. Google Meet veya Zoom seçeneğini önceden belirleyebilirsiniz.",
  },

  // PAYMENT
  {
    id: "p1",
    category: "payment",
    question: "Ödeme ne zaman yapılır?",
    answer: "Ödeme seans tamamlandıktan sonra gerçekleşir. Böylece seansın tamamlandığından emin olmadan ücret ödememiş olursunuz.",
  },
  {
    id: "p2",
    category: "payment",
    question: "Hangi ödeme yöntemleri kabul edilir?",
    answer: "Kredi kartı, banka kartı ve iyzico aracılığıyla tüm büyük Türk bankaları desteklenir. Uluslararası ödemeler için Stripe ile Visa, Mastercard ve American Express kabul edilir.",
  },
  {
    id: "p3",
    category: "payment",
    question: "Paket satın alma avantajları nelerdir?",
    answer: "4 seans paketinde %10, 8 seans paketinde %15, 12 seans paketinde %20 indirim uygulanır. Paketler belirli bir koç/mentor için geçerlidir.",
  },

  // PRIVACY
  {
    id: "priv1",
    category: "privacy",
    question: "Seans içerikleri kaydediliyor mu?",
    answer: "Hayır. Yetkinn, seans içeriklerini (video veya ses) hiçbir koşulda kaydetmez veya saklamaz. Görüşmeleriniz tamamen gizlidir.",
  },
  {
    id: "priv2",
    category: "privacy",
    question: "Kişisel verilerim nasıl korunuyor?",
    answer: "Verileriniz TLS 1.3 şifreli bağlantılar ve AES-256 veritabanı şifreleme ile korunur. KVKK ve GDPR kapsamında yasal yükümlülüklerimizi yerine getiriyoruz.",
  },
  {
    id: "priv3",
    category: "privacy",
    question: "Hesabımı silebilir miyim?",
    answer: "Evet. Ayarlar sayfasından hesabınızı kalıcı olarak silebilirsiniz. Hesap silme işlemi sonrasında kişisel verileriniz yasal saklama süreleri dışında imha edilir.",
  },
];
