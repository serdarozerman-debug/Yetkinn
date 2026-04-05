import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@yetkinn/database";
import Link from "next/link";
import { AdminNav } from "@/components/shared/AdminNav";

async function getApprovedCoaches() {
  try {
    return await prisma.coachMentorProfile.findMany({
      where: { status: "APPROVED" },
      include: {
        user: { select: { firstName: true, lastName: true, email: true, lastLoginAt: true } },
        _count: { select: { sessions: true } },
      },
      orderBy: { averageRating: "desc" },
      take: 100,
    });
  } catch {
    return [];
  }
}

const ICF_BADGE: Record<string, string> = {
  ACC: "bg-blue-100 text-blue-700",
  PCC: "bg-purple-100 text-purple-700",
  MCC: "bg-emerald-100 text-emerald-700",
  NONE: "bg-gray-100 text-gray-500",
};

export default async function AdminCoachesPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") redirect("/");

  const coaches = await getApprovedCoaches();

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Koç & Mentor Yönetimi</h1>
          <span className="text-sm text-gray-500">{coaches.length} onaylı koç/mentor</span>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {coaches.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p>Henüz onaylı koç/mentor yok</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Koç/Mentor</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Tür</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">ICF</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Puan</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Seans</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Fiyat</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {coaches.map((coach) => (
                    <tr key={coach.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-sm font-bold">
                            {coach.user.firstName[0]}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{coach.user.firstName} {coach.user.lastName}</p>
                            <p className="text-xs text-gray-400">{coach.user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{coach.type}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ICF_BADGE[coach.icfLevel] ?? "bg-gray-100"}`}>
                          {coach.icfLevel}
                          {coach.icfCertificateVerified && " ✓"}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1">
                          <span className="text-yellow-400 text-xs">★</span>
                          <span className="text-sm text-gray-700">{Number(coach.averageRating).toFixed(1)}</span>
                          <span className="text-xs text-gray-400">({coach.reviewCount})</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-700">{coach._count.sessions}</td>
                      <td className="px-4 py-4 text-sm text-gray-700">
                        {Number(coach.sessionPrice).toLocaleString("tr-TR")} {coach.currency}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex gap-2 justify-end flex-wrap">
                          <Link
                            href={`/coach/${coach.id}`}
                            className="text-xs text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                          >
                            Profil
                          </Link>
                          {/* ICF verify toggle */}
                          {coach.icfLevel !== "NONE" && (
                            <form action={async () => {
                              "use server";
                              const { auth: a } = await import("../../../../auth");
                              const s = await a();
                              if (!s?.user || s.user.role !== "ADMIN") return;
                              await prisma.coachMentorProfile.update({
                                where: { id: coach.id },
                                data: { icfCertificateVerified: !coach.icfCertificateVerified },
                              });
                              revalidatePath("/admin/coaches");
                            }}>
                              <button type="submit" className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                                coach.icfCertificateVerified
                                  ? "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                                  : "border-yellow-200 text-yellow-600 hover:bg-yellow-50"
                              }`}>
                                {coach.icfCertificateVerified ? "ICF ✓" : "ICF Onayla"}
                              </button>
                            </form>
                          )}
                          {/* Suspend/Activate */}
                          {coach.status === "APPROVED" ? (
                            <form action={async () => {
                              "use server";
                              const { auth: a } = await import("../../../../auth");
                              const s = await a();
                              if (!s?.user || s.user.role !== "ADMIN") return;
                              await prisma.coachMentorProfile.update({
                                where: { id: coach.id },
                                data: { status: "SUSPENDED" },
                              });
                              revalidatePath("/admin/coaches");
                            }}>
                              <button type="submit" className="text-xs border border-red-200 text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors">
                                Askıya Al
                              </button>
                            </form>
                          ) : coach.status === "SUSPENDED" ? (
                            <form action={async () => {
                              "use server";
                              const { auth: a } = await import("../../../../auth");
                              const s = await a();
                              if (!s?.user || s.user.role !== "ADMIN") return;
                              await prisma.coachMentorProfile.update({
                                where: { id: coach.id },
                                data: { status: "APPROVED" },
                              });
                              revalidatePath("/admin/coaches");
                            }}>
                              <button type="submit" className="text-xs border border-green-200 text-green-600 px-3 py-1.5 rounded-lg hover:bg-green-50 transition-colors">
                                Aktif Et
                              </button>
                            </form>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
