"use client";

import { useState } from "react";
import Link from "next/link";

export default function TwoFactorSetupPage() {
  const [step, setStep] = useState<"intro" | "qr" | "verify" | "done">("intro");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mock QR code URL - in production this comes from /api/auth/2fa/setup
  const mockQrUrl = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=otpauth%3A%2F%2Ftotp%2FYetkinn%3Auser%40example.com%3Fsecret%3DJBSWY3DPEHPK3PXP%26issuer%3DYetkinn";

  async function handleStartSetup() {
    setLoading(true);
    // In production: POST /api/auth/2fa/setup to generate secret + QR
    await new Promise((r) => setTimeout(r, 500));
    setLoading(false);
    setStep("qr");
  }

  async function handleVerify() {
    if (code.length !== 6) {
      setError("6 haneli kodu girin");
      return;
    }
    setLoading(true);
    setError(null);
    // In production: POST /api/auth/2fa/verify with TOTP code
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setStep("done");
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-6">
          {["intro", "qr", "verify", "done"].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                s === step ? "bg-blue-600 text-white" :
                ["intro", "qr", "verify", "done"].indexOf(step) > i ? "bg-green-500 text-white" :
                "bg-gray-100 text-gray-400"
              }`}>
                {["intro", "qr", "verify", "done"].indexOf(step) > i ? "✓" : i + 1}
              </div>
              {i < 3 && <div className={`flex-1 h-0.5 ${["intro", "qr", "verify", "done"].indexOf(step) > i ? "bg-green-500" : "bg-gray-200"}`} />}
            </div>
          ))}
        </div>

        {step === "intro" && (
          <div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">2FA Kurulumu</h1>
            <p className="text-gray-500 text-sm mb-6">
              İki faktörlü doğrulama (2FA) ile hesabınıza ekstra güvenlik katmanı ekleyin.
              Her girişte Google Authenticator gibi bir uygulama ile tek kullanımlık kod oluşturun.
            </p>
            <div className="space-y-3 mb-6">
              {["Google Authenticator", "Authy", "Microsoft Authenticator"].map((app) => (
                <div key={app} className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="text-green-500">✓</span>
                  {app} desteklenir
                </div>
              ))}
            </div>
            <button
              onClick={handleStartSetup}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {loading ? "Hazırlanıyor..." : "Başla"}
            </button>
          </div>
        )}

        {step === "qr" && (
          <div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">QR Kodu Tarayın</h1>
            <p className="text-gray-500 text-sm mb-4">
              Authenticator uygulamanızı açın ve bu QR kodu tarayın.
            </p>
            <div className="flex justify-center mb-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mockQrUrl} alt="2FA QR Code" className="w-48 h-48 rounded-xl border border-gray-200" />
            </div>
            <div className="bg-gray-50 rounded-lg p-3 mb-4">
              <p className="text-xs text-gray-500 mb-1">Manuel giriş kodu:</p>
              <p className="font-mono text-sm text-gray-800 break-all">JBSWY3DP EHPK3PXP</p>
            </div>
            <button
              onClick={() => setStep("verify")}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              QR Kodu Taradım →
            </button>
          </div>
        )}

        {step === "verify" && (
          <div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Kodu Doğrulayın</h1>
            <p className="text-gray-500 text-sm mb-4">
              Authenticator uygulamanızdaki 6 haneli kodu girin.
            </p>
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {error}
              </div>
            )}
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              maxLength={6}
              className="w-full text-center text-3xl font-mono tracking-widest border-2 border-gray-300 rounded-xl py-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none mb-4"
            />
            <button
              onClick={handleVerify}
              disabled={loading || code.length !== 6}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {loading ? "Doğrulanıyor..." : "Doğrula"}
            </button>
          </div>
        )}

        {step === "done" && (
          <div className="text-center">
            <div className="text-5xl mb-4">🔒</div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">2FA Etkinleştirildi!</h1>
            <p className="text-gray-500 text-sm mb-6">
              Hesabınız artık iki faktörlü doğrulama ile korunuyor.
            </p>
            <Link
              href="/dashboard/settings"
              className="block w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Ayarlara Dön
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
