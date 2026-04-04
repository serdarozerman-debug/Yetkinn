import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";
import { SessionProvider } from "next-auth/react";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");

  const isCoachOrMentor = ["COACH", "MENTOR"].includes(session.user.role);

  return (
    <SessionProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">
              Merhaba, {session.user.firstName} 👋
            </h1>
            <p className="text-gray-500 mt-1">
              {isCoachOrMentor ? "Koç panelinize hoş geldiniz" : "Kişisel panelinize hoş geldiniz"}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {isCoachOrMentor ? (
              <>
                <StatCard label="Toplam Seans" value="—" icon="📅" />
                <StatCard label="Bu Ay Kazanç" value="—" icon="💰" />
                <StatCard label="ICF Seans Saati" value="—" icon="🏆" />
                <StatCard label="Ortalama Puan" value="—" icon="⭐" />
              </>
            ) : (
              <>
                <StatCard label="Tamamlanan Seans" value="—" icon="✅" />
                <StatCard label="Toplam Seans" value="—" icon="📅" />
                <StatCard label="Favori Koçlar" value="—" icon="❤️" />
                <StatCard label="Okunmamış Mesaj" value="0" icon="💬" />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Upcoming Sessions */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900">Yaklaşan Seanslar</h2>
                <Link href="/dashboard/sessions" className="text-sm text-blue-600 hover:underline">
                  Tümünü gör
                </Link>
              </div>
              <div className="text-center py-12 text-gray-400">
                <div className="text-4xl mb-3">📅</div>
                <p className="font-medium text-gray-600">Henüz seans yok</p>
                <p className="text-sm mt-1">
                  {isCoachOrMentor
                    ? "Profilinizi tamamlayın ve danışanların sizi bulsun"
                    : "İlk seans rezervasyonunuzu yapın"}
                </p>
                <Link
                  href={isCoachOrMentor ? "/profile/edit" : "/explore"}
                  className="mt-4 inline-block bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  {isCoachOrMentor ? "Profili Düzenle" : "Koç Bul"}
                </Link>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Quick actions */}
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="font-semibold text-gray-900 mb-3">Hızlı İşlemler</h3>
                <div className="space-y-2">
                  {isCoachOrMentor ? (
                    <>
                      <QuickLink href="/profile/edit" label="Profili Düzenle" icon="✏️" />
                      <QuickLink href="/dashboard/sessions" label="Seanslarım" icon="📋" />
                      <QuickLink href="/dashboard/earnings" label="Kazanç Raporu" icon="💰" />
                      <QuickLink href="/dashboard/icf" label="ICF Kanıt Raporu" icon="🏆" />
                    </>
                  ) : (
                    <>
                      <QuickLink href="/explore" label="Koç Bul" icon="🔍" />
                      <QuickLink href="/dashboard/sessions" label="Seanslarım" icon="📋" />
                      <QuickLink href="/messages" label="Mesajlar" icon="💬" />
                      <QuickLink href="/settings" label="Ayarlar" icon="⚙️" />
                    </>
                  )}
                </div>
              </div>

              {/* Profile completion */}
              {!session.user.onboardingCompleted && (
                <div className="bg-blue-50 rounded-xl border border-blue-200 p-5">
                  <h3 className="font-semibold text-blue-900 mb-1">Profili Tamamla</h3>
                  <p className="text-sm text-blue-700 mb-3">
                    Daha iyi eşleşme için onboarding anketini doldurun.
                  </p>
                  <Link
                    href="/auth/onboarding"
                    className="text-sm font-medium text-blue-600 hover:underline"
                  >
                    Şimdi tamamla →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </SessionProvider>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-xs text-gray-500 mt-0.5">{label}</p>
        </div>
      </div>
    </div>
  );
}

function QuickLink({ href, label, icon }: { href: string; label: string; icon: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 text-sm text-gray-700 hover:text-blue-600 py-2 border-b border-gray-50 last:border-0 transition-colors"
    >
      <span>{icon}</span>
      <span>{label}</span>
      <svg className="ml-auto w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  );
}
