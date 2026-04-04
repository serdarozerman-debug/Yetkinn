"use client";

import { useState } from "react";
import Link from "next/link";

export default function CorporatePage() {
  const [form, setForm] = useState({ company: "", name: "", email: "", phone: "", employees: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    setSent(true);
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-900 to-blue-900 text-white py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 mb-6 text-sm">
              🏢 Kurumsal Çözümler
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold mb-6">
              Çalışanlarınızın<br />
              <span className="text-yellow-300">Potansiyelini Ortaya Çıkarın</span>
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              Yetkinn Kurumsal, şirketinize özel koçluk programlarıyla çalışan performansını ve
              bağlılığını artırır. 50+ şirket bize güveniyor.
            </p>
            <div className="flex gap-4">
              <a href="#demo" className="bg-yellow-400 text-gray-900 px-8 py-4 rounded-xl font-semibold hover:bg-yellow-300 transition-colors">
                Demo Talep Et
              </a>
              <Link href="/pricing" className="border-2 border-white/30 text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/10 transition-colors">
                Fiyatları Gör
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section className="bg-gray-50 py-10 border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <p className="text-center text-sm text-gray-500 mb-6">Bize güvenen şirketler</p>
          <div className="flex flex-wrap justify-center gap-8 items-center opacity-60">
            {["TechCorp", "İnnova", "Sabancı DX", "Garanti BBVA", "Türk Telekom", "ENGIE"].map((co) => (
              <span key={co} className="text-gray-500 font-semibold text-sm">{co}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Why corporate coaching */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Neden Kurumsal Koçluk?</h2>
            <p className="mt-3 text-gray-500">Araştırmalar ne söylüyor?</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {roiStats.map((stat) => (
              <div key={stat.label} className="text-center bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
                <p className="text-4xl font-bold text-blue-600 mb-2">{stat.value}</p>
                <p className="text-sm font-medium text-gray-700">{stat.label}</p>
                <p className="text-xs text-gray-500 mt-1">{stat.source}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Nasıl Çalışır?</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
            {corporateSteps.map((step, i) => (
              <div key={step.title} className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-xl mx-auto mb-3 font-bold">
                  {i + 1}
                </div>
                <p className="text-sm font-semibold text-gray-900 mb-1">{step.title}</p>
                <p className="text-xs text-gray-500">{step.desc}</p>
                {i < corporateSteps.length - 1 && (
                  <div className="hidden md:block text-gray-300 text-2xl mt-4">→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Kurumsal Panel Özellikleri</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {corpFeatures.map((f) => (
              <div key={f.title} className="border border-gray-200 rounded-xl p-5">
                <span className="text-3xl mb-3 block">{f.icon}</span>
                <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
                <p className="text-sm text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo form */}
      <section id="demo" className="py-20 bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3">Demo Talep Edin</h2>
            <p className="text-blue-100">Kurumsal danışmanlarımız 24 saat içinde size ulaşacak.</p>
          </div>
          {sent ? (
            <div className="bg-white rounded-2xl p-10 text-center">
              <div className="text-5xl mb-4">✅</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Talebiniz Alındı!</h3>
              <p className="text-gray-500 text-sm">Ekibimiz 24 saat içinde sizinle iletişime geçecek.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { key: "company", label: "Şirket Adı", placeholder: "Şirketiniz" },
                  { key: "name", label: "Ad Soyad", placeholder: "Adınız" },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="text-sm font-medium text-gray-700 block mb-1">{f.label}</label>
                    <input
                      required
                      value={form[f.key as keyof typeof form]}
                      onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                      placeholder={f.placeholder}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">İş E-postası</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="ornek@sirket.com"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Çalışan Sayısı</label>
                  <select
                    required
                    value={form.employees}
                    onChange={(e) => setForm((p) => ({ ...p, employees: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="">Seçin</option>
                    <option value="10-50">10–50</option>
                    <option value="50-200">50–200</option>
                    <option value="200-1000">200–1.000</option>
                    <option value="1000+">1.000+</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Notunuz (opsiyonel)</label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  rows={3}
                  placeholder="İhtiyaçlarınızı kısaca açıklayın..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {loading ? "Gönderiliyor..." : "Demo Talep Et →"}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

const roiStats = [
  { value: "+36%", label: "Çalışan verimliliği artışı", source: "Journal of Tech Behavioral Science" },
  { value: "+58%", label: "Şirkete bağlılık artışı", source: "ICF Global Report" },
  { value: "-60%", label: "Çalışan devri azalması", source: "Gallup Research" },
  { value: "5x", label: "Koçluğa yapılan yatırımın geri dönüşü", source: "Manchester Consulting" },
];

const corporateSteps = [
  { title: "İhtiyaç Analizi", desc: "Şirketinize özel ihtiyaç değerlendirmesi" },
  { title: "Koç Havuzu", desc: "Onaylı koç listesi oluşturma" },
  { title: "Çalışan Kaydı", desc: "Çalışanlar platforma davet edilir" },
  { title: "Bireysel Seans", desc: "Çalışanlar koçlarıyla birebir seanslar yapar" },
  { title: "Raporlama", desc: "Haftalık kullanım ve başarı raporları" },
];

const corpFeatures = [
  { icon: "👥", title: "Çalışan Yönetimi", desc: "Çalışanları kolayca ekle, bütçe ata ve yönet" },
  { icon: "💰", title: "Bütçe Kontrolü", desc: "Şirket bütçesini ve bireysel limitleri belirle" },
  { icon: "📊", title: "Kullanım Raporları", desc: "Haftalık seans ve memnuniyet istatistikleri" },
  { icon: "🎯", title: "Koç Havuzu", desc: "Şirketinize uygun koç/mentor listesi" },
  { icon: "🔒", title: "%100 Gizlilik", desc: "Seans içerikleri şirket yönetimiyle paylaşılmaz" },
  { icon: "📋", title: "Bireysel Fatura", desc: "Tüm ödemeler toplu fatura ile yönetilir" },
];
