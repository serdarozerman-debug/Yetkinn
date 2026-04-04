"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState } from "react";

// Dynamically import auth buttons — prevents next-auth/react module-level
// code from running in Next.js 15 SSG build workers (where React is null).
const NavAuthButtons = dynamic(
  () => import("./NavAuthButtons").then((m) => m.NavAuthButtons),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center gap-3">
        <Link href="/auth/login" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">Giriş Yap</Link>
        <Link href="/auth/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm">Kayıt Ol</Link>
      </div>
    ),
  }
);

const NavAuthButtonsMobile = dynamic(
  () => import("./NavAuthButtons").then((m) => ({ default: (p: { mobile?: boolean }) => <m.NavAuthButtons {...p} /> })),
  {
    ssr: false,
    loading: () => (
      <>
        <Link href="/auth/login" className="text-gray-600 hover:text-gray-900 font-medium">Giriş Yap</Link>
        <Link href="/auth/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium text-center">Kayıt Ol</Link>
      </>
    ),
  }
);

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-blue-600">Yetkinn</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/explore"
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Koç/Mentor Bul
            </Link>
            <Link
              href="/about"
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Hakkımızda
            </Link>
            <NavAuthButtons />
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 text-gray-500 hover:text-gray-900"
            aria-label="Menüyü aç"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 flex flex-col gap-4">
            <Link href="/explore" className="text-gray-600 hover:text-gray-900 font-medium">
              Koç/Mentor Bul
            </Link>
            <Link href="/about" className="text-gray-600 hover:text-gray-900 font-medium">
              Hakkımızda
            </Link>
            <NavAuthButtonsMobile mobile />
          </div>
        )}
      </div>
    </nav>
  );
}
