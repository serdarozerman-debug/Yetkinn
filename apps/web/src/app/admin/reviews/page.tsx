import { auth } from "../../../../auth";
import { redirect } from "next/navigation";
import { prisma } from "@yetkinn/database";
import Link from "next/link";

async function getReportedReviews() {
  try {
    return await prisma.review.findMany({
      where: { status: { in: ["REPORTED", "VISIBLE"] } },
      include: {
        reviewer: { select: { firstName: true, lastName: true } },
        reviewee: { select: { firstName: true, lastName: true } },
      },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 50,
    });
  } catch {
    return [];
  }
}

const STATUS_BADGE: Record<string, string> = {
  VISIBLE: "bg-green-100 text-green-700",
  HIDDEN: "bg-gray-100 text-gray-600",
  REPORTED: "bg-red-100 text-red-600",
};

export default async function AdminReviewsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") redirect("/");

  const reviews = await getReportedReviews();

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-lg font-bold text-blue-400">Yetkinn Admin</span>
          <span className="text-gray-500">|</span>
          <Link href="/admin/applications" className="text-sm text-gray-400 hover:text-blue-400">Başvurular</Link>
          <Link href="/admin/users" className="text-sm text-gray-400 hover:text-blue-400">Kullanıcılar</Link>
          <Link href="/admin/reviews" className="text-sm hover:text-blue-400">Değerlendirmeler</Link>
          <Link href="/admin/reports" className="text-sm text-gray-400 hover:text-blue-400">Raporlar</Link>
        </div>
        <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">← Platforma Dön</Link>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Değerlendirme Moderasyonu</h1>
          <span className="text-sm text-gray-500">
            {reviews.filter((r) => r.status === "REPORTED").length} raporlanmış
          </span>
        </div>

        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-200 text-gray-400">
              Değerlendirme bulunamadı
            </div>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className={`bg-white rounded-xl border p-5 ${review.status === "REPORTED" ? "border-red-200" : "border-gray-200"}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_BADGE[review.status] ?? "bg-gray-100"}`}>
                        {review.status === "VISIBLE" ? "Görünür" : review.status === "HIDDEN" ? "Gizli" : "Raporlandı"}
                      </span>
                      <div className="flex">
                        {[1,2,3,4,5].map((s) => (
                          <span key={s} className={s <= review.rating ? "text-yellow-400 text-xs" : "text-gray-200 text-xs"}>★</span>
                        ))}
                      </div>
                      <span className="text-xs text-gray-500">
                        {review.reviewer.firstName} → {review.reviewee.firstName} {review.reviewee.lastName}
                      </span>
                    </div>
                    {review.comment && <p className="text-sm text-gray-700">{review.comment}</p>}
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(review.createdAt).toLocaleDateString("tr-TR", { dateStyle: "medium" })}
                    </p>
                  </div>
                  <ReviewActions reviewId={review.id} currentStatus={review.status} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ReviewActions({ reviewId, currentStatus }: { reviewId: string; currentStatus: string }) {
  return (
    <div className="flex gap-2 flex-shrink-0">
      {currentStatus !== "HIDDEN" && (
        <form action={async () => {
          "use server";
          await prisma.review.update({ where: { id: reviewId }, data: { status: "HIDDEN" } });
        }}>
          <button type="submit" className="text-xs border border-red-200 text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors">
            Gizle
          </button>
        </form>
      )}
      {currentStatus === "HIDDEN" && (
        <form action={async () => {
          "use server";
          await prisma.review.update({ where: { id: reviewId }, data: { status: "VISIBLE" } });
        }}>
          <button type="submit" className="text-xs border border-green-200 text-green-600 px-3 py-1.5 rounded-lg hover:bg-green-50 transition-colors">
            Göster
          </button>
        </form>
      )}
    </div>
  );
}
