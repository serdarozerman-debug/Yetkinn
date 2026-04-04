"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";

export default function CorporateEmployeesPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteBudget, setInviteBudget] = useState<number>(5000);

  useEffect(() => {
    // TODO: GET /api/corporate/employees
    setLoading(false);
    setEmployees([]);
  }, []);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    alert(`Demo: ${inviteEmail} adresine davet gönderildi. Bütçe: ${inviteBudget} ₺`);
    setShowInvite(false);
    setInviteEmail("");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link href="/corporate/dashboard" className="text-sm text-gray-500 hover:text-gray-700">← Kurumsal Panel</Link>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Çalışan Yönetimi</h1>
          </div>
          <button
            onClick={() => setShowInvite(!showInvite)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            + Çalışan Davet Et
          </button>
        </div>

        {/* Invite form */}
        {showInvite && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h2 className="font-semibold text-gray-900 mb-4">Çalışan Davet Et</h2>
            <form onSubmit={handleInvite} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">İş E-postası</label>
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="calisan@sirket.com"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Koçluk Bütçesi (₺)</label>
                  <input
                    type="number"
                    min={0}
                    value={inviteBudget}
                    onChange={(e) => setInviteBudget(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowInvite(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-gray-600 text-sm hover:bg-gray-50 transition-colors">İptal</button>
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">Davet Gönder</button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>
        ) : employees.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <div className="text-5xl mb-4">👥</div>
            <p className="text-gray-600 font-medium">Henüz çalışan eklenmemiş</p>
            <p className="text-sm text-gray-400 mt-1">Çalışanlarınızı davet ederek koçluk programına dahil edin</p>
            <button
              onClick={() => setShowInvite(true)}
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              İlk Çalışanı Davet Et
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Çalışan</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Ayrılan Bütçe</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500">Kullanılan</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {employees.map((emp: any) => (
                    <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-4 text-sm text-gray-700">{emp.user?.firstName} {emp.user?.lastName}</td>
                      <td className="px-4 py-4 text-sm text-gray-700">{Number(emp.allocatedBudget).toLocaleString("tr-TR")} ₺</td>
                      <td className="px-4 py-4 text-sm text-gray-700">{Number(emp.usedBudget).toLocaleString("tr-TR")} ₺</td>
                      <td className="px-4 py-4 text-right">
                        <button className="text-xs text-red-500 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors">Kaldır</button>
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
