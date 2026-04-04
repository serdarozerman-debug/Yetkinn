import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CoachMentorDetail } from "@/types/api";
import { SPECIALIZATION_LABELS } from "@yetkinn/shared";
import { Navbar } from "@/components/shared/Navbar";
import { SessionProvider } from "next-auth/react";

interface CoachProfilePageProps {
  params: Promise<{ id: string }>;
}

async function getCoach(id: string): Promise<CoachMentorDetail | null> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  try {
    const res = await fetch(`${baseUrl}/api/coaches/${id}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.data;
  } catch {
    return null;
  }
}

export default async function CoachProfilePage({ params }: CoachProfilePageProps) {
  const { id } = await params;
  const coach = await getCoach(id);

  if (!coach) return notFound();

  const fullName = `${coach.firstName} ${coach.lastName}`;
  const typeLabel = coach.type === "COACH" ? "Koç" : coach.type === "MENTOR" ? "Mentor" : "Koç & Mentor";

  return (
    <SessionProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Profile info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Profile header card */}
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-start gap-5">
                  <div className="relative w-20 h-20 rounded-full overflow-hidden bg-blue-100 flex-shrink-0">
                    {coach.avatarUrl ? (
                      <Image src={coach.avatarUrl} alt={fullName} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-blue-600 text-2xl font-bold">
                        {coach.firstName[0]}{coach.lastName[0]}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-2xl font-bold text-gray-900">{fullName}</h1>
                      <span className="text-sm bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                        {typeLabel}
                      </span>
                    </div>

                    {coach.icfLevel !== "NONE" && (
                      <div className="flex items-center gap-1 mt-1 text-emerald-700 text-sm font-medium">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" />
                        </svg>
                        ICF {coach.icfLevel} Sertifikalı
                      </div>
                    )}

                    <div className="flex items-center gap-4 mt-3 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <span className="text-yellow-400">★</span>
                        <strong>{coach.averageRating.toFixed(1)}</strong>
                        <span className="text-gray-400">({coach.reviewCount})</span>
                      </span>
                      <span>{coach.totalSessions}+ seans</span>
                      <span>{coach.experienceYears}+ yıl deneyim</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {coach.specializations.map((s) => (
                        <span key={s} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          {SPECIALIZATION_LABELS[s as keyof typeof SPECIALIZATION_LABELS] ?? s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {coach.bio && (
                  <div className="mt-5 pt-5 border-t border-gray-100">
                    <h2 className="font-semibold text-gray-900 mb-2">Hakkında</h2>
                    <p className="text-gray-600 leading-relaxed">{coach.bio}</p>
                  </div>
                )}
              </div>

              {/* Reviews */}
              {coach.recentReviews.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <h2 className="font-semibold text-gray-900 mb-4">
                    Değerlendirmeler ({coach.reviewCount})
                  </h2>
                  <div className="space-y-4">
                    {coach.recentReviews.map((review) => (
                      <div key={review.id} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-sm font-medium">
                            {review.reviewerName[0]}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{review.reviewerName}</p>
                            <div className="flex">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <span key={i} className={i < review.rating ? "text-yellow-400" : "text-gray-200"}>★</span>
                              ))}
                            </div>
                          </div>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-gray-600">{review.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Booking card */}
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-20">
                <div className="text-center mb-4">
                  <p className="text-3xl font-bold text-gray-900">
                    {coach.sessionPrice.toLocaleString("tr-TR")} {coach.currency}
                  </p>
                  <p className="text-sm text-gray-500">/ seans (50 dk)</p>
                </div>

                {coach.offersFreefIntro && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4 text-center">
                    <p className="text-green-700 text-sm font-medium">✓ Ücretsiz tanışma seansı mevcut</p>
                    <p className="text-green-600 text-xs mt-0.5">15 dakikalık ücretsiz görüşme</p>
                  </div>
                )}

                <Link
                  href={`/coach/${coach.id}/book`}
                  className="w-full block text-center bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Seans Rezervasyonu Yap
                </Link>

                {coach.packages && coach.packages.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-sm font-medium text-gray-700 mb-3">Paket Seçenekleri</p>
                    {coach.packages.map((pkg) => (
                      <div key={pkg.id} className="flex justify-between items-center py-2 text-sm border-b border-gray-50 last:border-0">
                        <span className="text-gray-600">{pkg.sessionCount} seans</span>
                        <div className="text-right">
                          <span className="font-medium text-gray-900">
                            {pkg.totalPrice.toLocaleString("tr-TR")} TRY
                          </span>
                          {Number(pkg.discountPercentage) > 0 && (
                            <span className="ml-1 text-xs text-green-600">
                              %{Number(pkg.discountPercentage)} indirim
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <p className="mt-4 text-xs text-gray-400 text-center">
                  Ücretsiz iptal: Seanstan 24 saat öncesine kadar
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SessionProvider>
  );
}
