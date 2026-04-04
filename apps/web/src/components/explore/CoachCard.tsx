import Link from "next/link";
import Image from "next/image";
import type { CoachMentorListItem } from "@/types/api";
import { ICF_LEVEL_LABELS, SPECIALIZATION_LABELS } from "@yetkinn/shared";

interface CoachCardProps {
  coach: CoachMentorListItem;
}

export function CoachCard({ coach }: CoachCardProps) {
  const fullName = `${coach.firstName} ${coach.lastName}`;
  const typeLabel = coach.type === "COACH" ? "Koç" : coach.type === "MENTOR" ? "Mentor" : "Koç & Mentor";

  return (
    <Link href={`/coach/${coach.id}`} className="block group">
      <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md hover:border-blue-200 transition-all duration-200">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className="relative w-16 h-16 rounded-full overflow-hidden bg-blue-100 flex-shrink-0">
            {coach.avatarUrl ? (
              <Image
                src={coach.avatarUrl}
                alt={fullName}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-blue-600 text-xl font-bold">
                {coach.firstName[0]}{coach.lastName[0]}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                {fullName}
              </h3>
              <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium whitespace-nowrap">
                {typeLabel}
              </span>
            </div>

            {/* ICF Badge */}
            {coach.icfLevel !== "NONE" && (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium mt-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" />
                </svg>
                ICF {coach.icfLevel}
              </span>
            )}

            {/* Rating */}
            <div className="flex items-center gap-1 mt-1">
              <span className="text-yellow-400 text-sm">★</span>
              <span className="text-sm font-medium text-gray-700">
                {coach.averageRating.toFixed(1)}
              </span>
              <span className="text-xs text-gray-400">({coach.reviewCount} değerlendirme)</span>
            </div>
          </div>
        </div>

        {/* Bio */}
        {coach.bio && (
          <p className="mt-3 text-sm text-gray-600 line-clamp-2">{coach.bio}</p>
        )}

        {/* Specializations */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {coach.specializations.slice(0, 3).map((s) => (
            <span
              key={s}
              className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full"
            >
              {SPECIALIZATION_LABELS[s as keyof typeof SPECIALIZATION_LABELS] ?? s}
            </span>
          ))}
          {coach.specializations.length > 3 && (
            <span className="text-xs text-gray-400">+{coach.specializations.length - 3}</span>
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
          <div>
            <span className="text-lg font-bold text-gray-900">
              {coach.sessionPrice.toLocaleString("tr-TR")} {coach.currency}
            </span>
            <span className="text-sm text-gray-400"> / seans</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span>{coach.totalSessions}+ seans</span>
            {coach.offersFreefIntro && (
              <span className="text-green-600 font-medium">Ücretsiz tanışma</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
