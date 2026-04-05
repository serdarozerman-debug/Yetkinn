"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/admin/applications", label: "Başvurular" },
  { href: "/admin/users", label: "Kullanıcılar" },
  { href: "/admin/coaches", label: "Koçlar" },
  { href: "/admin/sessions", label: "Seanslar" },
  { href: "/admin/payments", label: "Ödemeler" },
  { href: "/admin/reviews", label: "Değerlendirmeler" },
  { href: "/admin/reports", label: "Raporlar" },
  { href: "/admin/settings", label: "⚙️ Ayarlar" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-1 overflow-x-auto">
        <Link href="/admin/applications" className="text-lg font-bold text-blue-400 mr-3 flex-shrink-0">
          Yetkinn Admin
        </Link>
        <span className="text-gray-600 mr-3">|</span>
        {NAV_LINKS.map((link) => {
          const active = pathname === link.href || (pathname?.startsWith(link.href + "?") ?? false);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm px-3 py-1.5 rounded-lg flex-shrink-0 transition-colors ${
                active
                  ? "bg-blue-600 text-white"
                  : "text-gray-400 hover:text-white hover:bg-gray-800"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
      <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white transition-colors flex-shrink-0 ml-4">
        ← Platforma Dön
      </Link>
    </nav>
  );
}
