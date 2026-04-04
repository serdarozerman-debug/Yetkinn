"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/shared/Navbar";

const DAYS = [
  { key: "monday", label: "Pazartesi" },
  { key: "tuesday", label: "Salı" },
  { key: "wednesday", label: "Çarşamba" },
  { key: "thursday", label: "Perşembe" },
  { key: "friday", label: "Cuma" },
  { key: "saturday", label: "Cumartesi" },
  { key: "sunday", label: "Pazar" },
];

const TIME_SLOTS = [
  "08:00", "09:00", "10:00", "11:00", "12:00", "13:00",
  "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00",
];

type Schedule = Record<string, string[]>;

export default function AvailabilityPage() {
  const [schedule, setSchedule] = useState<Schedule>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/coaches/availability")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setSchedule(d.data.schedule ?? {});
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  function toggleSlot(day: string, time: string) {
    setSchedule((prev) => {
      const current = prev[day] ?? [];
      const updated = current.includes(time)
        ? current.filter((t) => t !== time)
        : [...current, time].sort();
      return { ...prev, [day]: updated };
    });
  }

  function toggleAllDay(day: string) {
    const current = schedule[day] ?? [];
    const allSelected = TIME_SLOTS.every((t) => current.includes(t));
    setSchedule((prev) => ({
      ...prev,
      [day]: allSelected ? [] : [...TIME_SLOTS],
    }));
  }

  async function handleSave() {
    setSaving(true);
    const res = await fetch("/api/coaches/availability", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schedule }),
    });
    setSaving(false);
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center py-20">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Müsaitlik Takvimi</h1>
            <p className="text-sm text-gray-500 mt-1">
              Danışanlar yalnızca seçtiğiniz saatlerden rezervasyon yapabilir
            </p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {saving ? "Kaydediliyor..." : "Kaydet"}
          </button>
        </div>

        {saved && (
          <div className="mb-6 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
            ✓ Müsaitlik takvimi güncellendi
          </div>
        )}

        {/* Legend */}
        <div className="flex items-center gap-4 mb-4 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-blue-600" />
            <span>Müsait</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gray-100 border border-gray-200" />
            <span>Müsait Değil</span>
          </div>
        </div>

        {/* Schedule grid */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 w-32">Gün</th>
                {TIME_SLOTS.map((time) => (
                  <th key={time} className="px-1 py-3 text-xs font-medium text-gray-500 min-w-12">
                    {time}
                  </th>
                ))}
                <th className="px-3 py-3 text-xs font-semibold text-gray-500">Tümü</th>
              </tr>
            </thead>
            <tbody>
              {DAYS.map((day) => {
                const daySlots = schedule[day.key] ?? [];
                const allSelected = TIME_SLOTS.every((t) => daySlots.includes(t));
                return (
                  <tr key={day.key} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{day.label}</td>
                    {TIME_SLOTS.map((time) => {
                      const selected = daySlots.includes(time);
                      return (
                        <td key={time} className="px-1 py-3 text-center">
                          <button
                            onClick={() => toggleSlot(day.key, time)}
                            className={`w-10 h-8 rounded-lg text-xs font-medium transition-all ${
                              selected
                                ? "bg-blue-600 text-white hover:bg-blue-700"
                                : "bg-gray-100 text-gray-400 hover:bg-gray-200 border border-gray-200"
                            }`}
                          >
                            {selected ? "✓" : ""}
                          </button>
                        </td>
                      );
                    })}
                    <td className="px-3 py-3 text-center">
                      <button
                        onClick={() => toggleAllDay(day.key)}
                        className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
                          allSelected
                            ? "bg-red-100 text-red-600 hover:bg-red-200"
                            : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                        }`}
                      >
                        {allSelected ? "Temizle" : "Tümü"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="mt-6 bg-blue-50 rounded-xl border border-blue-100 p-4">
          <h3 className="font-medium text-gray-900 mb-2 text-sm">Seçili Müsaitlik Özeti</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {DAYS.map((day) => {
              const slots = schedule[day.key] ?? [];
              return (
                <div key={day.key} className={`text-xs rounded-lg p-2 ${slots.length > 0 ? "bg-white border border-blue-200" : "bg-gray-50 border border-gray-100"}`}>
                  <p className="font-medium text-gray-700">{day.label}</p>
                  <p className={slots.length > 0 ? "text-blue-600" : "text-gray-400"}>
                    {slots.length > 0 ? `${slots.length} saat` : "Müsait değil"}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
