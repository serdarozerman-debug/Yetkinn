"use client";

import { useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";

const ERROR_MESSAGES: Record<string, string> = {
  Configuration: "Sunucu yapılandırma hatası. Lütfen yöneticinizle iletişime geçin.",
  AccessDenied: "Bu sayfaya erişim yetkiniz yok.",
  Verification: "Doğrulama bağlantısı geçersiz veya süresi dolmuş.",
  OAuthSignin: "OAuth giriş başlatılamadı. Lütfen tekrar deneyin.",
  OAuthCallback: "OAuth giriş tamamlanamadı. Lütfen tekrar deneyin.",
  OAuthCreateAccount: "OAuth ile hesap oluşturulamadı.",
  EmailCreateAccount: "E-posta ile hesap oluşturulamadı.",
  Callback: "Giriş işlemi tamamlanamadı. Lütfen tekrar deneyin.",
  OAuthAccountNotLinked:
    "Bu e-posta adresi başka bir giriş yöntemiyle kayıtlı. Lütfen orijinal yönteminizle giriş yapın.",
  EmailSignin: "E-posta gönderilemedi. Lütfen tekrar deneyin.",
  CredentialsSignin: "E-posta veya şifre hatalı.",
  SessionRequired: "Bu sayfaya erişmek için giriş yapmanız gerekiyor.",
  Default: "Giriş sırasında bir hata oluştu.",
};

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session, status } = useSession();

  const errorCode = searchParams?.get("error") ?? "Default";
  const errorMessage = ERROR_MESSAGES[errorCode] ?? ERROR_MESSAGES.Default;

  // Once session is loaded, redirect to the right place
  useEffect(() => {
    if (status === "loading") return;
    if (session?.user?.role === "ADMIN") {
      router.replace("/admin/applications");
    }
  }, [session, status, router]);

  // While checking session, show spinner
  if (status === "loading") {
    return (
      <div className="w-full max-w-md flex items-center justify-center py-16">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  // Admin detected — brief redirect message
  if (session?.user?.role === "ADMIN") {
    return (
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
          <div className="text-5xl mb-4">🔐</div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Admin Paneline Yönlendiriliyorsunuz</h1>
          <p className="text-gray-500 text-sm">Lütfen bekleyin...</p>
        </div>
      </div>
    );
  }

  // Logged-in non-admin user
  if (session?.user) {
    return (
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
          <div className="text-5xl mb-4">ℹ️</div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Bilgi</h1>
          <p className="text-gray-600 text-sm mb-6">{errorMessage}</p>
          <div className="flex flex-col gap-3">
            <Link
              href="/dashboard"
              className="bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Dashboard&apos;a Git
            </Link>
            <Link href="/explore" className="border border-gray-200 text-gray-600 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors">
              Koçları Keşfet
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Not logged in
  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Giriş Hatası</h1>
          <p className="text-gray-600 text-sm">{errorMessage}</p>
          {errorCode !== "Default" && (
            <p className="text-xs text-gray-400 mt-1">Hata kodu: {errorCode}</p>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <Link
            href="/auth/login"
            className="w-full block text-center bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Tekrar Giriş Yap
          </Link>
          {errorCode === "CredentialsSignin" && (
            <Link
              href="/auth/forgot-password"
              className="w-full block text-center border border-gray-200 text-gray-600 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Şifremi Unuttum
            </Link>
          )}
          <Link
            href="/home"
            className="w-full block text-center text-gray-400 hover:text-gray-600 text-sm transition-colors py-2"
          >
            Ana Sayfaya Dön
          </Link>
        </div>

        {/* Quick admin access */}
        <div className="mt-6 pt-5 border-t border-gray-100">
          <p className="text-xs text-gray-400 text-center mb-3">Admin misiniz?</p>
          <Link
            href="/admin/applications"
            className="w-full block text-center bg-gray-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
          >
            🔐 Admin Paneline Git
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md flex items-center justify-center py-16">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
        </div>
      }
    >
      <AuthErrorContent />
    </Suspense>
  );
}
