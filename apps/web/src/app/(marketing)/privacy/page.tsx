import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gizlilik Politikası — Yetkinn",
  description: "Yetkinn platformunun gizlilik politikası ve kişisel veri işleme prensipleri.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="bg-gray-50 border-b border-gray-200 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl font-bold text-gray-900">Gizlilik Politikası</h1>
          <p className="mt-2 text-gray-500 text-sm">Son güncelleme: 1 Nisan 2026</p>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 prose prose-gray">
        <Section title="1. Giriş">
          <p>
            Yetkinn Teknoloji A.Ş. (&quot;Yetkinn&quot;, &quot;biz&quot;, &quot;bizim&quot;) olarak, yetkinn.com platformunu kullanan
            kullanıcılarımızın (&quot;siz&quot;, &quot;kullanıcı&quot;) gizliliğini korumayı taahhüt ediyoruz. Bu Gizlilik
            Politikası, kişisel verilerinizi nasıl topladığımızı, kullandığımızı ve koruduğumuzu
            açıklamaktadır. Türkiye&apos;de geçerli olan 6698 sayılı Kişisel Verilerin Korunması Kanunu
            (KVKK) ve uygulanabilir AB Genel Veri Koruma Yönetmeliği (GDPR) kapsamında
            yükümlülüklerimizi yerine getirmekteyiz.
          </p>
        </Section>

        <Section title="2. Topladığımız Veriler">
          <SubSection title="2.1 Kayıt ve Profil Verileri">
            <ul>
              <li>Ad, soyad, e-posta adresi, telefon numarası</li>
              <li>Profil fotoğrafı ve biyografi</li>
              <li>Koç/mentor için: ICF sertifika bilgileri, uzmanlık alanları, müsaitlik takvimi</li>
              <li>Onboarding anketi cevapları (hedefler, tercihler, bütçe)</li>
            </ul>
          </SubSection>
          <SubSection title="2.2 Kullanım Verileri">
            <ul>
              <li>Platform kullanım istatistikleri (görüntülenen sayfalar, tıklamalar)</li>
              <li>Cihaz ve tarayıcı bilgileri, IP adresi</li>
              <li>Oturum süresi ve etkileşim verileri</li>
            </ul>
          </SubSection>
          <SubSection title="2.3 Seans Verileri">
            <ul>
              <li>Rezervasyon tarihi, saati ve seans süresi</li>
              <li>Video görüşme bağlantı bilgileri (Google Meet / Zoom link)</li>
              <li>ICF seans saati kayıtları (yalnızca koç/mentor için)</li>
              <li>
                <strong>
                  Seans içerikleri (video/ses kayıtları) Yetkinn tarafından hiçbir koşulda
                  kaydedilmez veya saklanmaz.
                </strong>
              </li>
            </ul>
          </SubSection>
          <SubSection title="2.4 Ödeme Verileri">
            <ul>
              <li>
                Ödeme işlemleri iyzico ve Stripe aracılığıyla gerçekleştirilir. Kart bilgileriniz
                Yetkinn sunucularında saklanmaz.
              </li>
              <li>İşlem geçmişi, fatura ve iade bilgileri</li>
            </ul>
          </SubSection>
        </Section>

        <Section title="3. Verileri Nasıl Kullanıyoruz">
          <ul>
            <li>Platform hizmetlerini sunmak ve geliştirmek</li>
            <li>Koç/mentor eşleştirme algoritmasını çalıştırmak</li>
            <li>Seans hatırlatmaları ve bildirimler göndermek</li>
            <li>Teknik destek sağlamak</li>
            <li>Yasal yükümlülüklerimizi yerine getirmek</li>
            <li>Analiz ve platform iyileştirmeleri için anonim istatistikler oluşturmak</li>
          </ul>
        </Section>

        <Section title="4. Veri Güvenliği">
          <p>
            Kişisel verilerinizi korumak için endüstri standardı güvenlik önlemleri uyguluyoruz:
          </p>
          <ul>
            <li>TLS 1.3 şifreli bağlantılar</li>
            <li>AES-256 veritabanı şifreleme</li>
            <li>Düzenli güvenlik denetimleri</li>
            <li>Erişim kontrolü ve yetkilendirme</li>
          </ul>
        </Section>

        <Section title="5. Veri Paylaşımı">
          <p>
            Kişisel verilerinizi, hizmet sunumu için gerekli olmadıkça üçüncü taraflarla paylaşmıyoruz.
            Veriler şu durumlarda paylaşılabilir:
          </p>
          <ul>
            <li>Hizmet sağlayıcılar (Stripe, iyzico, SendGrid, AWS, Google Meet, Zoom)</li>
            <li>Yasal zorunluluk halinde yetkili devlet kurumları</li>
          </ul>
        </Section>

        <Section title="6. KVKK Kapsamındaki Haklarınız">
          <ul>
            <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme</li>
            <li>İşlenen verilerinize ilişkin bilgi talep etme</li>
            <li>Verilerin işlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme</li>
            <li>Yurt içinde veya yurt dışında verilerin aktarıldığı üçüncü kişileri öğrenme</li>
            <li>Eksik veya yanlış işlenen verilerin düzeltilmesini isteme</li>
            <li>KVKK&apos;nın 7. maddesi kapsamında silinmesini veya yok edilmesini isteme</li>
            <li>İşlemeye itiraz etme ve zararın giderilmesini talep etme</li>
          </ul>
          <p>
            Bu haklarınızı kullanmak için{" "}
            <a href="mailto:kvkk@yetkinn.com" className="text-blue-600 hover:underline">
              kvkk@yetkinn.com
            </a>{" "}
            adresine başvurabilirsiniz.
          </p>
        </Section>

        <Section title="7. Çerezler (Cookies)">
          <p>
            Platform deneyimini iyileştirmek için zorunlu, analitik ve tercih çerezleri kullanıyoruz.
            Tarayıcı ayarlarınızdan çerez tercihlerinizi yönetebilirsiniz.
          </p>
        </Section>

        <Section title="8. İletişim">
          <p>
            Gizlilik politikamıza ilişkin sorularınız için:
            <br />
            <strong>Yetkinn Teknoloji A.Ş.</strong>
            <br />
            E-posta:{" "}
            <a href="mailto:privacy@yetkinn.com" className="text-blue-600 hover:underline">
              privacy@yetkinn.com
            </a>
            <br />
            Adres: İstanbul, Türkiye
          </p>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <h2 className="text-xl font-bold text-gray-900 mb-3">{title}</h2>
      <div className="text-gray-700 space-y-2 leading-relaxed">{children}</div>
    </div>
  );
}

function SubSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h3 className="text-base font-semibold text-gray-800 mb-2">{title}</h3>
      <div className="text-gray-600">{children}</div>
    </div>
  );
}
