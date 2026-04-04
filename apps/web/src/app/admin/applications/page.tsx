import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import Link from "next/link";

async function getApplications() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  try {
    const res = await fetch(`${baseUrl}/api/admin/applications?status=PENDING`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data?.items ?? [];
  } catch {
    return [];
  }
}

async function getStats() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  try {
    const res = await fetch(`${baseUrl}/api/admin/stats`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.data;
  } catch {
    return null;
  }
}

export default async function AdminApplicationsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/");
  }

  const [applications, stats] = await Promise.all([getApplications(), getStats()]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin navbar */}
      <nav className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-lg font-bold text-blue-400">Yetkinn Admin</span>
          <span className="text-gray-500">|</span>
          <Link href="/admin/applications" className="text-sm hover:text-blue-400 transition-colors">Başvurular</Link>
          <Link href="/admin/users" className="text-sm text-gray-400 hover:text-blue-400 transition-colors">Kullanıcılar</Link>
        </div>
        <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white transition-colors">
          ← Platforma Dön
        </Link>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Yönetim Paneli</h1>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            {[
              { label: "Kullanıcı", value: stats.totalUsers },
              { label: "Aktif Koç", value: stats.totalCoaches },
              { label: "Toplam Seans", value: stats.totalSessions },
              { label: "Bekleyen Başvuru", value: stats.pendingApplications, highlight: true },
              { label: "Tamamlanma %", value: `${stats.completionRate}%` },
            ].map((s) => (
              <div
                key={s.label}
                className={`bg-white rounded-xl border p-4 ${s.highlight ? "border-orange-300 bg-orange-50" : "border-gray-200"}`}
              >
                <p className={`text-2xl font-bold ${s.highlight ? "text-orange-600" : "text-gray-900"}`}>
                  {s.value}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Applications */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">
              Bekleyen Başvurular ({applications.length})
            </h2>
            <div className="flex gap-2">
              {["PENDING", "APPROVED", "REJECTED"].map((s) => (
                <Link
                  key={s}
                  href={`/admin/applications?status=${s}`}
                  className="text-xs px-3 py-1.5 rounded-full border border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-600 transition-colors"
                >
                  {s === "PENDING" ? "Bekliyor" : s === "APPROVED" ? "Onaylı" : "Reddedildi"}
                </Link>
              ))}
            </div>
          </div>

          {applications.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-3xl mb-2">✅</div>
              <p>Bekleyen başvuru yok</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {applications.map((app: any) => (
                <div key={app.id} className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg flex-shrink-0">
                        {app.user.firstName[0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-900">
                            {app.user.firstName} {app.user.lastName}
                          </p>
                          <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                            {app.type}
                          </span>
                          {app.icfLevel !== "NONE" && (
                            <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                              ICF {app.icfLevel}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">{app.user.email}</p>
                        <p className="text-sm text-gray-600 mt-2 line-clamp-2">{app.bio}</p>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {app.specializations.slice(0, 4).map((s: string) => (
                            <span key={s} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                              {s}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-gray-400 mt-2">
                          {app.experienceYears} yıl deneyim · {Number(app.sessionPrice).toLocaleString("tr-TR")} {app.currency} / seans
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <ApproveRejectButtons profileId={app.id} icfLevel={app.icfLevel} />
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

// Client component for approve/reject
function ApproveRejectButtons({ profileId, icfLevel }: { profileId: string; icfLevel: string }) {
  return (
    <div className="flex flex-col gap-2 flex-shrink-0">
      <form
        action={async () => {
          "use server";
          // Server action: approve
          const { auth: serverAuth } = await import("../../../../auth");
          const session = await serverAuth();
          if (!session?.user) return;
          await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/admin/applications`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              profileId,
              action: "approve",
              icfVerified: icfLevel !== "NONE",
            }),
          });
        }}
      >
        <button
          type="submit"
          className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors"
        >
          ✓ Onayla
        </button>
      </form>
      <form
        action={async () => {
          "use server";
          const { auth: serverAuth } = await import("../../../../auth");
          const session = await serverAuth();
          if (!session?.user) return;
          await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/admin/applications`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ profileId, action: "reject" }),
          });
        }}
      >
        <button
          type="submit"
          className="px-4 py-2 border border-red-200 text-red-500 text-sm font-medium rounded-lg hover:bg-red-50 transition-colors"
        >
          ✗ Reddet
        </button>
      </form>
    </div>
  );
}
