"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";

export default function ClientsPage() {
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/coaches/clients")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setClients(d.data.items);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = search
    ? clients.filter((c) =>
        `${c.user.firstName} ${c.user.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
        c.user.email.toLowerCase().includes(search.toLowerCase())
      )
    : clients;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Danışanlarım</h1>
            <p className="text-sm text-gray-500 mt-1">{clients.length} danışan</p>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Danışan ara (ad, soyad, e-posta)..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <div className="text-4xl mb-3">👤</div>
            <p className="text-gray-600 font-medium">
              {search ? "Arama sonucu bulunamadı" : "Henüz danışan yok"}
            </p>
            {!search && (
              <p className="text-sm text-gray-400 mt-1">Seanslar tamamlandıkça danışanlar burada görünecek</p>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Danışan</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Toplam Seans</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Tamamlanan</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Yaklaşan</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Son Seans</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((client) => (
                    <tr key={client.user.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm flex-shrink-0">
                            {client.user.firstName[0]}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-sm">
                              {client.user.firstName} {client.user.lastName}
                            </p>
                            <p className="text-xs text-gray-400">{client.user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-700">{client.totalSessions}</td>
                      <td className="px-4 py-4">
                        <span className="text-sm text-green-600 font-medium">{client.completedSessions}</span>
                      </td>
                      <td className="px-4 py-4">
                        {client.upcomingSessions > 0 ? (
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                            {client.upcomingSessions} yaklaşan
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs text-gray-500">
                        {client.lastSessionAt
                          ? new Date(client.lastSessionAt).toLocaleDateString("tr-TR", { dateStyle: "medium" })
                          : "—"}
                      </td>
                      <td className="px-4 py-4 text-right">
                        <Link
                          href={`/dashboard/messages?partner=${client.user.id}`}
                          className="text-xs text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
                        >
                          Mesaj Gönder
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
