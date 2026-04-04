"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/shared/Navbar";

const TYPE_ICONS: Record<string, string> = {
  EMAIL: "📧",
  SMS: "📱",
  PUSH: "🔔",
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  useEffect(() => {
    setLoading(true);
    const url = filter === "unread" ? "/api/notifications?unread=true&pageSize=50" : "/api/notifications?pageSize=50";
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setNotifications(d.data.items);
          setUnreadCount(d.data.unreadCount);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [filter]);

  async function markAllRead() {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => ({ ...n, readAt: new Date().toISOString() })));
      setUnreadCount(0);
    }
  }

  async function markRead(id: string) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: [id] }),
    });
    setNotifications((prev) =>
      prev.map((n) => n.id === id ? { ...n, readAt: new Date().toISOString() } : n)
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Bildirimler</h1>
            {unreadCount > 0 && (
              <p className="text-sm text-blue-600 mt-0.5">{unreadCount} okunmamış bildirim</p>
            )}
          </div>
          <div className="flex gap-2">
            <div className="flex border border-gray-200 rounded-lg overflow-hidden">
              {(["all", "unread"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                    filter === f ? "bg-blue-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {f === "all" ? "Tümü" : "Okunmamış"}
                </button>
              ))}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
              >
                Tümünü Okundu İşaretle
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-4xl mb-3">🔔</div>
              <p className="text-gray-600 font-medium">Bildirim yok</p>
              <p className="text-sm text-gray-400 mt-1">
                {filter === "unread" ? "Tüm bildirimleri okudunuz" : "Henüz bildirim gelmedi"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-4 flex items-start gap-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                    !notif.readAt ? "bg-blue-50/50" : ""
                  }`}
                  onClick={() => !notif.readAt && markRead(notif.id)}
                >
                  <span className="text-xl flex-shrink-0 mt-0.5">{TYPE_ICONS[notif.type] ?? "🔔"}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-medium ${!notif.readAt ? "text-gray-900" : "text-gray-600"}`}>
                        {notif.title}
                      </p>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {!notif.readAt && (
                          <div className="w-2 h-2 bg-blue-600 rounded-full" />
                        )}
                        <p className="text-xs text-gray-400">
                          {new Date(notif.createdAt).toLocaleDateString("tr-TR", { dateStyle: "short" })}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">{notif.body}</p>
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
