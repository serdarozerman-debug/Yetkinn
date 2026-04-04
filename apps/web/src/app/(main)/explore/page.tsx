import { Suspense } from "react";
import { CoachCard } from "@/components/explore/CoachCard";
import type { CoachMentorListItem, PaginatedData } from "@/types/api";
import { SPECIALIZATIONS, SPECIALIZATION_LABELS } from "@yetkinn/shared";
import { Navbar } from "@/components/shared/Navbar";
import { SessionProvider } from "next-auth/react";

interface ExplorePageProps {
  searchParams: Promise<{
    q?: string;
    type?: string;
    specialization?: string | string[];
    icfLevel?: string | string[];
    minPrice?: string;
    maxPrice?: string;
    minRating?: string;
    sortBy?: string;
    page?: string;
  }>;
}

async function getCoaches(params: URLSearchParams): Promise<PaginatedData<CoachMentorListItem>> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/coaches?${params.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch coaches");
  const data = await res.json();
  return data.data;
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const sp = await searchParams;
  const params = new URLSearchParams();

  if (sp.q) params.set("q", sp.q);
  if (sp.type) params.set("type", sp.type);
  if (sp.minPrice) params.set("minPrice", sp.minPrice);
  if (sp.maxPrice) params.set("maxPrice", sp.maxPrice);
  if (sp.minRating) params.set("minRating", sp.minRating);
  if (sp.sortBy) params.set("sortBy", sp.sortBy);
  if (sp.page) params.set("page", sp.page);
  const specs = Array.isArray(sp.specialization) ? sp.specialization : sp.specialization ? [sp.specialization] : [];
  specs.forEach((s) => params.append("specialization", s));

  let result: PaginatedData<CoachMentorListItem>;
  try {
    result = await getCoaches(params);
  } catch {
    result = { items: [], pagination: { total: 0, page: 1, pageSize: 20, totalPages: 0 } };
  }

  return (
    <SessionProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Koç & Mentor Bul</h1>
            <p className="mt-2 text-gray-600">
              {result.pagination.total} koç ve mentor arasından size en uygun olanı seçin
            </p>
          </div>

          <div className="flex gap-8">
            {/* Filters sidebar */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <div className="bg-white rounded-xl border border-gray-200 p-5 sticky top-20">
                <h2 className="font-semibold text-gray-900 mb-4">Filtreler</h2>

                {/* Type */}
                <div className="mb-5">
                  <label className="text-sm font-medium text-gray-700 block mb-2">Tür</label>
                  <div className="space-y-2">
                    {[
                      { value: "", label: "Tümü" },
                      { value: "COACH", label: "Koç" },
                      { value: "MENTOR", label: "Mentor" },
                    ].map((opt) => (
                      <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="type"
                          value={opt.value}
                          defaultChecked={!sp.type ? opt.value === "" : sp.type === opt.value}
                          className="text-blue-600"
                        />
                        <span className="text-sm text-gray-600">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Specializations */}
                <div className="mb-5">
                  <label className="text-sm font-medium text-gray-700 block mb-2">Uzmanlık Alanı</label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {SPECIALIZATIONS.map((s) => (
                      <label key={s} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          name="specialization"
                          value={s}
                          defaultChecked={specs.includes(s)}
                          className="text-blue-600 rounded"
                        />
                        <span className="text-sm text-gray-600">{SPECIALIZATION_LABELS[s]}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* ICF Level */}
                <div className="mb-5">
                  <label className="text-sm font-medium text-gray-700 block mb-2">ICF Seviyesi</label>
                  <div className="space-y-2">
                    {["ACC", "PCC", "MCC"].map((level) => (
                      <label key={level} className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="icfLevel" value={level} className="text-blue-600 rounded" />
                        <span className="text-sm text-gray-600">{level}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Intro session */}
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" name="offersIntro" value="true" className="text-blue-600 rounded" />
                    <span className="text-sm text-gray-600">Ücretsiz tanışma seansı</span>
                  </label>
                </div>
              </div>
            </aside>

            {/* Results */}
            <div className="flex-1">
              {/* Sort bar */}
              <div className="flex items-center justify-between mb-4 bg-white rounded-lg border border-gray-200 px-4 py-2">
                <span className="text-sm text-gray-500">
                  {result.pagination.total} sonuç
                </span>
                <select
                  name="sortBy"
                  defaultValue={sp.sortBy ?? "rating"}
                  className="text-sm border-0 text-gray-700 focus:ring-0 bg-transparent"
                >
                  <option value="rating">En Yüksek Puan</option>
                  <option value="popular">En Popüler</option>
                  <option value="price_asc">Fiyat: Düşükten Yükseğe</option>
                  <option value="price_desc">Fiyat: Yüksekten Düşüğe</option>
                  <option value="experience">Deneyim</option>
                </select>
              </div>

              {result.items.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                  <p className="text-gray-500">Arama kriterlerinize uygun koç/mentor bulunamadı.</p>
                  <p className="text-sm text-gray-400 mt-1">Filtrelerinizi değiştirmeyi deneyin.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {result.items.map((coach) => (
                    <CoachCard key={coach.id} coach={coach} />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {result.pagination.totalPages > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  {Array.from({ length: result.pagination.totalPages }, (_, i) => i + 1).map((p) => (
                    <a
                      key={p}
                      href={`?page=${p}`}
                      className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${
                        p === result.pagination.page
                          ? "bg-blue-600 text-white"
                          : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {p}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </SessionProvider>
  );
}
