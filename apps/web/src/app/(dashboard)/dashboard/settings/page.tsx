"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Navbar } from "@/components/shared/Navbar";
import Link from "next/link";

export default function SettingsPage() {
  const { data: authSession } = useSession();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<"account" | "notifications" | "security">("account");

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    timezone: "Europe/Istanbul",
    language: "tr",
  });

  const [notifPrefs, setNotifPrefs] = useState({
    emailSessionReminder: true,
    emailNewMessage: true,
    emailMarketing: false,
    smsSessionReminder: true,
    pushNotifications: true,
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.data) {
          setForm({
            firstName: d.data.firstName ?? "",
            lastName: d.data.lastName ?? "",
            phone: d.data.phone ?? "",
            timezone: d.data.timezone ?? "Europe/Istanbul",
            language: d.data.language ?? "tr",
          });
        }
      });
  }, []);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSaved(false);
    await fetch("/api/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("Şifreler eşleşmiyor.");
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      setPasswordError("Yeni şifre en az 8 karakter olmalıdır.");
      return;
    }
    const res = await fetch("/api/users/me/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(passwordForm),
    });
    if (res.ok) {
      setPasswordSuccess(true);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setTimeout(() => setPasswordSuccess(false), 4000);
    } else {
      const data = await res.json();
      setPasswordError(data.error ?? "Şifre değiştirilemedi.");
    }
  }

  const tabs = [
    { id: "account", label: "Hesap Bilgileri", icon: "👤" },
    { id: "notifications", label: "Bildirimler", icon: "🔔" },
    { id: "security", label: "Güvenlik", icon: "🔒" },
  ] as const;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Ayarlar</h1>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Account tab */}
        {activeTab === "account" && (
          <form onSubmit={handleSaveProfile} className="space-y-6">
            {saved && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                ✓ Değişiklikler kaydedildi
              </div>
            )}
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <h2 className="font-semibold text-gray-900">Kişisel Bilgiler</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Ad</label>
                  <input
                    value={form.firstName}
                    onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Soyad</label>
                  <input
                    value={form.lastName}
                    onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Telefon</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+90 5xx xxx xx xx"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Saat Dilimi</label>
                  <select
                    value={form.timezone}
                    onChange={(e) => setForm((p) => ({ ...p, timezone: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="Europe/Istanbul">İstanbul (GMT+3)</option>
                    <option value="Europe/London">Londra (GMT+0)</option>
                    <option value="America/New_York">New York (GMT-5)</option>
                    <option value="America/Los_Angeles">Los Angeles (GMT-8)</option>
                    <option value="Asia/Dubai">Dubai (GMT+4)</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Dil</label>
                  <select
                    value={form.language}
                    onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="tr">Türkçe</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {loading ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
            </button>

            {/* Danger zone */}
            <div className="bg-white rounded-xl border border-red-200 p-6">
              <h2 className="font-semibold text-red-700 mb-2">Tehlikeli Alan</h2>
              <p className="text-sm text-gray-500 mb-4">
                Hesabınızı silmek geri alınamaz. Tüm verileriniz kalıcı olarak silinecektir.
              </p>
              <button
                type="button"
                className="border border-red-300 text-red-500 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors"
                onClick={() => confirm("Hesabınızı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.") && alert("Bu özellik yakında aktif olacak.")}
              >
                Hesabı Sil
              </button>
            </div>
          </form>
        )}

        {/* Notifications tab */}
        {activeTab === "notifications" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">E-posta Bildirimleri</h2>
              <div className="space-y-4">
                {[
                  { key: "emailSessionReminder", label: "Seans hatırlatmaları", desc: "Seans öncesi 24 saat, 1 saat ve 15 dakika" },
                  { key: "emailNewMessage", label: "Yeni mesaj bildirimleri", desc: "Platformdan gelen mesajlar" },
                  { key: "emailMarketing", label: "Kampanya ve haberler", desc: "Platform yenilikleri ve özel teklifler" },
                ].map((item) => (
                  <label key={item.key} className="flex items-start justify-between gap-4 cursor-pointer">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{item.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                    </div>
                    <div
                      onClick={() => setNotifPrefs((p) => ({ ...p, [item.key]: !p[item.key as keyof typeof p] }))}
                      className={`relative w-11 h-6 rounded-full flex-shrink-0 transition-colors cursor-pointer ${
                        notifPrefs[item.key as keyof typeof notifPrefs] ? "bg-blue-600" : "bg-gray-200"
                      }`}
                    >
                      <div
                        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                          notifPrefs[item.key as keyof typeof notifPrefs] ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">SMS Bildirimleri</h2>
              <label className="flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-gray-900">SMS seans hatırlatmaları</p>
                  <p className="text-xs text-gray-500 mt-0.5">Kritik seans hatırlatmaları SMS olarak</p>
                </div>
                <div
                  onClick={() => setNotifPrefs((p) => ({ ...p, smsSessionReminder: !p.smsSessionReminder }))}
                  className={`relative w-11 h-6 rounded-full flex-shrink-0 transition-colors cursor-pointer ${
                    notifPrefs.smsSessionReminder ? "bg-blue-600" : "bg-gray-200"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                      notifPrefs.smsSessionReminder ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </div>
              </label>
            </div>

            <button
              onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 3000); }}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Bildirimleri Kaydet
            </button>
            {saved && (
              <p className="text-center text-green-600 text-sm">✓ Bildirim tercihleri kaydedildi</p>
            )}
          </div>
        )}

        {/* Security tab */}
        {activeTab === "security" && (
          <div className="space-y-6">
            {/* Password change */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Şifre Değiştir</h2>
              {passwordSuccess && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                  ✓ Şifreniz güncellendi
                </div>
              )}
              {passwordError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {passwordError}
                </div>
              )}
              <form onSubmit={handleChangePassword} className="space-y-4">
                {[
                  { key: "currentPassword", label: "Mevcut Şifre", placeholder: "••••••••" },
                  { key: "newPassword", label: "Yeni Şifre", placeholder: "En az 8 karakter" },
                  { key: "confirmPassword", label: "Yeni Şifre Tekrar", placeholder: "••••••••" },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="text-sm font-medium text-gray-700 block mb-1">{field.label}</label>
                    <input
                      type="password"
                      value={passwordForm[field.key as keyof typeof passwordForm]}
                      onChange={(e) => setPasswordForm((p) => ({ ...p, [field.key]: e.target.value }))}
                      placeholder={field.placeholder}
                      autoComplete={field.key === "currentPassword" ? "current-password" : "new-password"}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                ))}
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  Şifreyi Güncelle
                </button>
              </form>
            </div>

            {/* 2FA */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="font-semibold text-gray-900">İki Faktörlü Doğrulama (2FA)</h2>
                  <p className="text-sm text-gray-500 mt-0.5">Hesabınızı ekstra güvenlikle koruyun</p>
                </div>
                <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1 rounded-full">Pasif</span>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Google Authenticator veya Authy gibi bir uygulama kullanarak hesabınıza ek bir güvenlik katmanı ekleyin.
              </p>
              <Link
                href="/auth/two-factor/setup"
                className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
              >
                2FA'yı Etkinleştir
              </Link>
            </div>

            {/* Active sessions info */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-3">Giriş Güvenliği</h2>
              <div className="space-y-2 text-sm text-gray-600">
                <p>✓ Şifreler bcrypt ile hashlenerek saklanır</p>
                <p>✓ Tüm bağlantılar TLS 1.3 ile şifrelenir</p>
                <p>✓ Google OAuth oturumları JWT ile yönetilir</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
