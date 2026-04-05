"use client";

import { useState, useEffect } from "react";
import { AdminNav } from "@/components/shared/AdminNav";

interface PlatformSettings {
  commissionRate: number;
  coachProPlanPrice: number;
  coachStarterLimit: number;
  cancelPolicy24h: number;
  cancelPolicySameDay: number;
  introSessionMinutes: number;
  sessionDurationDefault: number;
  packageSizes: number[];
  packageDiscounts: number[];
  platformName: string;
  supportEmail: string;
  kvkkEmail: string;
}

const DEFAULT_SETTINGS: PlatformSettings = {
  commissionRate: 15,
  coachProPlanPrice: 499,
  coachStarterLimit: 10,
  cancelPolicy24h: 100,
  cancelPolicySameDay: 50,
  introSessionMinutes: 15,
  sessionDurationDefault: 50,
  packageSizes: [4, 8, 12],
  packageDiscounts: [10, 15, 20],
  platformName: "Yetkinn",
  supportEmail: "destek@yetkinn.com",
  kvkkEmail: "kvkk@yetkinn.com",
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<"commission" | "plans" | "policies" | "platform">(
    "commission"
  );

  // Fetch settings on mount
  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/admin/settings");
        const data = await res.json();
        if (data.success) {
          setSettings(data.data);
        } else {
          setError(data.error || "Ayarlar yüklenirken bir hata oluştu.");
        }
      } catch {
        setError("Sunucu bağlantı hatası.");
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      } else {
        setError(data.error || "Kaydetme başarısız.");
      }
    } catch {
      setError("Kaydetme sırasında bir hata oluştu.");
    } finally {
      setSaving(false);
    }
  }

  const tabs = [
    { id: "commission", label: "💰 Komisyon" },
    { id: "plans", label: "📦 Planlar & Paketler" },
    { id: "policies", label: "📋 İptal Politikası" },
    { id: "platform", label: "⚙️ Platform" },
  ] as const;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminNav />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Platform Ayarları</h1>
            <p className="text-sm text-gray-500 mt-1">Komisyon, abonelik ve politika yapılandırması</p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className={`px-6 py-2.5 rounded-lg font-medium transition-colors ${
              saving
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {saving ? "Kaydediliyor..." : "Kaydet"}
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            ✗ {error}
          </div>
        )}

        {saved && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
            ✓ Ayarlar kaydedildi
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Commission tab */}
        {activeTab === "commission" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Platform Komisyonu</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Komisyon Oranı (%)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={settings.commissionRate}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, commissionRate: Number(e.target.value) }))
                      }
                      className="w-32 border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <span className="text-sm text-gray-500">
                      Koç/mentor kazancından %{settings.commissionRate} platform payı alınır
                    </span>
                  </div>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 text-sm text-blue-700">
                  <p className="font-medium mb-1">Mevcut Uygulama:</p>
                  <p>
                    1.000 ₺ seans → Koç: {(1000 * (1 - settings.commissionRate / 100)).toLocaleString("tr-TR")} ₺ | Platform:{" "}
                    {(1000 * settings.commissionRate / 100).toLocaleString("tr-TR")} ₺
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Ücretsiz Tanışma Seansı</h2>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Süre (dakika)
                </label>
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={settings.introSessionMinutes}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, introSessionMinutes: Number(e.target.value) }))
                  }
                  className="w-32 border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Plans tab */}
        {activeTab === "plans" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Koç/Mentor Planları</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">
                      Pro Plan Fiyatı (₺/ay)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={settings.coachProPlanPrice}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, coachProPlanPrice: Number(e.target.value) }))
                      }
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">
                      Starter Plan Aylık Seans Limiti
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={settings.coachStarterLimit}
                      onChange={(e) =>
                        setSettings((p) => ({ ...p, coachStarterLimit: Number(e.target.value) }))
                      }
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Paket İndirimleri</h2>
              <div className="space-y-3">
                {settings.packageSizes.map((size, i) => (
                  <div key={size} className="flex items-center gap-4">
                    <span className="text-sm font-medium text-gray-700 w-20">{size} seans</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={settings.packageDiscounts[i]}
                        onChange={(e) => {
                          const newDiscounts = [...settings.packageDiscounts];
                          newDiscounts[i] = Number(e.target.value);
                          setSettings((p) => ({ ...p, packageDiscounts: newDiscounts }));
                        }}
                        className="w-20 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <span className="text-sm text-gray-500">% indirim</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Policies tab */}
        {activeTab === "policies" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-4">İptal ve İade Politikası</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    24 saat öncesi iptal iadesi (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={settings.cancelPolicy24h}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, cancelPolicy24h: Number(e.target.value) }))
                    }
                    className="w-32 border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Gün içi iptal iadesi (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={settings.cancelPolicySameDay}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, cancelPolicySameDay: Number(e.target.value) }))
                    }
                    className="w-32 border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
              <div className="mt-4 bg-gray-50 rounded-lg p-3 text-xs text-gray-500 space-y-1">
                <p>• Danışan katılmazsa: İade yapılmaz, koç/mentor ödemesi alır</p>
                <p>• Koç/mentor katılmazsa: %100 iade</p>
              </div>
            </div>
          </div>
        )}

        {/* Platform tab */}
        {activeTab === "platform" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <h2 className="font-semibold text-gray-900">Platform Bilgileri</h2>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Platform Adı</label>
                <input
                  value={settings.platformName}
                  onChange={(e) => setSettings((p) => ({ ...p, platformName: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">
                  Destek E-postası
                </label>
                <input
                  type="email"
                  value={settings.supportEmail}
                  onChange={(e) => setSettings((p) => ({ ...p, supportEmail: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">KVKK E-postası</label>
                <input
                  type="email"
                  value={settings.kvkkEmail}
                  onChange={(e) => setSettings((p) => ({ ...p, kvkkEmail: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="bg-green-50 rounded-xl border border-green-200 p-4">
              <p className="text-sm font-medium text-green-800 mb-1">✅ Entegre</p>
              <p className="text-xs text-green-700">
                Bu ayarlar artık veritabanında saklanmaktadır. Değişiklikler otomatik olarak
                tüm platform kullanıcılarına yansıtılır.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
