import { auth } from "../../../../../auth";
import { redirect } from "next/navigation";
import { prisma } from "@yetkinn/database";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";

async function getCorporateData(adminUserId: string) {
  try {
    const account = await prisma.corporateAccount.findUnique({
      where: { adminUserId },
      include: {
        employees: {
          include: {
            user: {
              select: { firstName: true, lastName: true, email: true },
            },
          },
        },
      },
    });
    return account;
  } catch {
    return null;
  }
}

export default async function CorporateDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth/login");
  if (session.user.role !== "CORPORATE_ADMIN") redirect("/dashboard");

  const account = await getCorporateData(session.user.id);

  if (!account) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <div className="text-5xl mb-4">🏢</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Kurumsal Hesap Bulunamadı</h1>
          <p className="text-gray-500 mb-6">
            Henüz kurumsal hesabınız oluşturulmamış. Demo talep edin.
          </p>
          <Link href="/corporate#demo" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
            Demo Talep Et
          </Link>
        </div>
      </div>
    );
  }

  const budgetUsagePct = Number(account.totalBudget) > 0
    ? Math.round((Number(account.usedBudget) / Number(account.totalBudget)) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{account.companyName}</h1>
          <p className="text-gray-500 mt-1">Kurumsal Yönetim Paneli</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Toplam Çalışan", value: String(account.employeeCount), icon: "👥" },
            { label: "Aktif Çalışan", value: String(account.employees.length), icon: "✅" },
            { label: "Toplam Bütçe", value: `${Number(account.totalBudget).toLocaleString("tr-TR")} ₺`, icon: "💰" },
            { label: "Kullanılan Bütçe", value: `${budgetUsagePct}%`, icon: "📊" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl">{stat.icon}</span>
                <p className="text-xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <p className="text-xs text-gray-500">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Budget progress */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-900">Bütçe Kullanımı</h2>
            <span className="text-sm text-gray-500">
              {Number(account.usedBudget).toLocaleString("tr-TR")} / {Number(account.totalBudget).toLocaleString("tr-TR")} ₺
            </span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${budgetUsagePct > 80 ? "bg-red-500" : budgetUsagePct > 60 ? "bg-yellow-500" : "bg-blue-600"}`}
              style={{ width: `${budgetUsagePct}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-2">{budgetUsagePct}% kullanıldı</p>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Hızlı İşlemler</h2>
            <div className="space-y-2">
              {[
                { href: "/corporate/employees", label: "Çalışanları Yönet", icon: "👥" },
                { href: "/explore", label: "Koç Havuzuna Göz At", icon: "🔍" },
                { href: "/contact", label: "Destek Al", icon: "📞" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-2 text-sm text-gray-700 hover:text-blue-600 py-2 border-b border-gray-50 last:border-0 transition-colors"
                >
                  <span>{link.icon}</span>
                  <span>{link.label}</span>
                  <svg className="ml-auto w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Sözleşme Bilgileri</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Başlangıç</span>
                <span className="text-gray-700">{new Date(account.contractStart).toLocaleDateString("tr-TR")}</span>
              </div>
              {account.contractEnd && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Bitiş</span>
                  <span className="text-gray-700">{new Date(account.contractEnd).toLocaleDateString("tr-TR")}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Durum</span>
                <span className={`font-medium ${account.status === "active" ? "text-green-600" : "text-red-600"}`}>
                  {account.status === "active" ? "Aktif" : "Pasif"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent employees */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Çalışanlar</h2>
            <Link href="/corporate/employees" className="text-sm text-blue-600 hover:underline">Tümünü Gör</Link>
          </div>
          {account.employees.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <p>Henüz çalışan eklenmemiş</p>
              <Link href="/corporate/employees" className="text-blue-600 text-sm mt-1 hover:underline">Çalışan Ekle →</Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {account.employees.slice(0, 5).map((emp) => (
                <div key={emp.id} className="px-5 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-sm font-bold">
                      {emp.user.firstName[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{emp.user.firstName} {emp.user.lastName}</p>
                      <p className="text-xs text-gray-400">{emp.user.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Bütçe</p>
                    <p className="text-sm font-medium text-gray-700">{Number(emp.allocatedBudget).toLocaleString("tr-TR")} ₺</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
