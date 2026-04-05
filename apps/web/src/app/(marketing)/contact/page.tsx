"use client";

import { useState } from "react";
import Link from "next/link";

// Force dynamic rendering to prevent SSG issues with next-auth
export const dynamic = "force-dynamic";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // In production, POST to /api/contact or send via SendGrid
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    setSent(true);
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-4xl font-bold mb-4">Bize Ulaşın</h1>
          <p className="text-blue-100 text-lg">Sorularınız için buradayız.</p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact info */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">İletişim Bilgileri</h2>
            <div className="space-y-4">
              {contactItems.map((item) => (
                <div key={item.label} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                  <span className="text-2xl">{item.icon}</span>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{item.label}</p>
                    <p className="text-gray-600 text-sm mt-0.5">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <h3 className="font-semibold text-gray-900 mb-3">Hızlı Yanıt Süreleri</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p>📧 E-posta: 24 saat içinde</p>
                <p>💬 Canlı destek: Pazartesi–Cuma 09:00–18:00</p>
                <p>🤖 SSS: <Link href="/faq" className="text-blue-600 hover:underline">Hemen cevap al</Link></p>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="font-semibold text-gray-900 mb-3">Sosyal Medya</h3>
              <div className="flex gap-3">
                {socialLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-blue-100 hover:text-blue-600 transition-colors"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Contact form */}
          <div>
            {sent ? (
              <div className="text-center py-12">
                <div className="text-5xl mb-4">✅</div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Mesajınız Gönderildi!</h2>
                <p className="text-gray-500 text-sm">En geç 24 saat içinde size geri döneceğiz.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">Ad Soyad</label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="Adınız Soyadınız"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">E-posta</label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="ornek@email.com"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Konu</label>
                  <select
                    value={form.subject}
                    onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="">Konu seçin</option>
                    <option value="general">Genel Soru</option>
                    <option value="coach_apply">Koç/Mentor Başvurusu</option>
                    <option value="corporate">Kurumsal İşbirliği</option>
                    <option value="technical">Teknik Sorun</option>
                    <option value="billing">Ödeme / Fatura</option>
                    <option value="privacy">Gizlilik / KVKK</option>
                    <option value="other">Diğer</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Mesaj</label>
                  <textarea
                    required
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    rows={5}
                    placeholder="Mesajınızı yazın..."
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                    minLength={20}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {loading ? "Gönderiliyor..." : "Mesaj Gönder"}
                </button>
                <p className="text-xs text-gray-400 text-center">
                  Mesajınızı göndererek{" "}
                  <Link href="/privacy" className="underline">Gizlilik Politikası</Link>
                  &apos;mızı kabul etmiş olursunuz.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const contactItems = [
  { icon: "📧", label: "Genel Destek", value: "destek@yetkinn.com" },
  { icon: "🏢", label: "Kurumsal Çözümler", value: "kurumsal@yetkinn.com" },
  { icon: "🔒", label: "KVKK / Gizlilik", value: "kvkk@yetkinn.com" },
  { icon: "📍", label: "Adres", value: "Levent, İstanbul, Türkiye" },
];

const socialLinks = [
  { label: "LinkedIn", icon: "in", href: "https://linkedin.com/company/yetkinn" },
  { label: "Twitter/X", icon: "𝕏", href: "https://twitter.com/yetkinn" },
  { label: "Instagram", icon: "📷", href: "https://instagram.com/yetkinn" },
];
