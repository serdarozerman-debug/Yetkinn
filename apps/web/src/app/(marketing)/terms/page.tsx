import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Kullanım Koşulları — Yetkinn",
  description: "Yetkinn platformunu kullanım koşulları ve hizmet sözleşmesi.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white">
      <section className="bg-gray-50 border-b border-gray-200 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl font-bold text-gray-900">Kullanım Koşulları</h1>
          <p className="mt-2 text-gray-500 text-sm">Son güncelleme: 1 Nisan 2026</p>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="space-y-8 text-gray-700 leading-relaxed">

          <Section title="1. Taraflar ve Kabul">
            <p>
              Bu Kullanım Koşulları, Yetkinn Teknoloji A.Ş. (&quot;Yetkinn&quot;) ile yetkinn.com platformunu
              kullanan bireysel kullanıcılar, koçlar ve mentorlar (&quot;Kullanıcı&quot;) arasındaki
              sözleşmeyi düzenler. Platforma kayıt olarak veya herhangi bir şekilde kullanarak
              bu koşulları kabul etmiş sayılırsınız.
            </p>
          </Section>

          <Section title="2. Hizmetin Kapsamı">
            <p>Yetkinn, aşağıdaki hizmetleri sunar:</p>
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li>ICF sertifikalı koçlar ve mentorlarla eşleştirme</li>
              <li>Online seans rezervasyonu ve yönetimi</li>
              <li>Video görüşme altyapısı (Google Meet / Zoom entegrasyonu)</li>
              <li>ICF seans kanıt sistemi (koçlar için)</li>
              <li>Güvenli ödeme işlemleri</li>
              <li>Mesajlaşma ve bildirim sistemi</li>
            </ul>
          </Section>

          <Section title="3. Kullanıcı Yükümlülükleri">
            <ul className="list-disc list-inside space-y-1">
              <li>Gerçek ve doğru bilgilerle kayıt olmak</li>
              <li>Hesap güvenliğinizi korumak; şifrenizi üçüncü kişilerle paylaşmamak</li>
              <li>Platforma zararlı, yanıltıcı veya yasadışı içerik yüklememek</li>
              <li>Diğer kullanıcıları taciz etmemek veya kötüye kullanmamak</li>
              <li>Telif hakkı ve fikri mülkiyet haklarına uymak</li>
              <li>18 yaşından büyük olmak (18 yaşından küçükler için ebeveyn/vasi onayı gereklidir)</li>
            </ul>
          </Section>

          <Section title="4. Koç/Mentor Yükümlülükleri">
            <ul className="list-disc list-inside space-y-1">
              <li>ICF sertifika bilgilerinin doğru ve güncel olması</li>
              <li>Mesleki etik kurallarına uymak</li>
              <li>Seans saatlerine uymak ve önceden haber vermeden iptal etmemek</li>
              <li>Danışan bilgilerini gizli tutmak</li>
              <li>Platform komisyonu ve abonelik ücretlerini düzenli ödemek</li>
            </ul>
          </Section>

          <Section title="5. Ödeme ve İade Politikası">
            <p className="font-medium mb-2">Ödeme Koşulları:</p>
            <ul className="list-disc list-inside space-y-1 mb-4">
              <li>Ödemeler iyzico (Türkiye) veya Stripe (uluslararası) aracılığıyla işlenir</li>
              <li>Seans ücreti seans tamamlandıktan sonra koça/mentora aktarılır</li>
              <li>Platform komisyonu: %15 (koç/mentor ödemesinden)</li>
            </ul>
            <p className="font-medium mb-2">İptal ve İade Politikası:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Seans saatinden 24 saat önce iptal: %100 iade</li>
              <li>24 saat içinde iptal: %50 iade</li>
              <li>Kullanıcı katılmadıysa: İade yapılmaz, koç/mentor ödemesi alır</li>
              <li>Koç/mentor katılmadıysa: %100 iade</li>
            </ul>
          </Section>

          <Section title="6. Fikri Mülkiyet">
            <p>
              Yetkinn platformu, logosu, tasarımı ve içerikleri Yetkinn Teknoloji A.Ş.&apos;ye aittir.
              Kullanıcılar, platform içeriğini ticari amaçla kopyalayamaz, çoğaltamaz veya dağıtamaz.
              Koçlar ve mentorlar, profillerinde yayımladıkları içeriklerin yasal sorumluluğunu
              üstlenir.
            </p>
          </Section>

          <Section title="7. Sorumluluk Sınırlaması">
            <p>
              Yetkinn, koçlar ve mentorlar tarafından verilen hizmetlerin kalitesini garanti etmez.
              Platform, koç/mentor ile kullanıcı arasında bir aracı olarak hizmet vermektedir.
              Yetkinn, platformun kesintisiz çalışmasını taahhüt etmekle birlikte teknik aksaklıklar
              nedeniyle ortaya çıkabilecek doğrudan veya dolaylı zararlardan sorumlu tutulamaz.
            </p>
          </Section>

          <Section title="8. Hesap Askıya Alma ve Sonlandırma">
            <p>Yetkinn aşağıdaki durumlarda hesabınızı askıya alabilir veya sonlandırabilir:</p>
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li>Kullanım koşullarının ihlali</li>
              <li>Sahte veya yanıltıcı bilgi verilmesi</li>
              <li>Diğer kullanıcılara zarar verecek davranışlar</li>
              <li>Yasal mevzuata aykırı eylemler</li>
            </ul>
          </Section>

          <Section title="9. Uygulanacak Hukuk">
            <p>
              Bu sözleşme Türk Hukukuna tabidir. Uyuşmazlıklar İstanbul Mahkemelerinde
              çözüme kavuşturulur.
            </p>
          </Section>

          <Section title="10. İletişim">
            <p>
              Sorularınız için:{" "}
              <a href="mailto:legal@yetkinn.com" className="text-blue-600 hover:underline">
                legal@yetkinn.com
              </a>
            </p>
          </Section>

          <div className="pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Gizlilik politikamız için{" "}
              <Link href="/privacy" className="text-blue-600 hover:underline">
                buraya tıklayın
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-3">{title}</h2>
      {children}
    </div>
  );
}
