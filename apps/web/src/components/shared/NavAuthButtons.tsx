"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export function NavAuthButtons({ mobile }: { mobile?: boolean }) {
  const { data: session } = useSession();

  if (mobile) {
    return session?.user ? (
      <>
        <Link href="/dashboard" className="text-gray-600 hover:text-gray-900 font-medium">
          Dashboard
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="text-left text-red-500 font-medium"
        >
          Çıkış Yap
        </button>
      </>
    ) : (
      <>
        <Link href="/auth/login" className="text-gray-600 hover:text-gray-900 font-medium">
          Giriş Yap
        </Link>
        <Link
          href="/auth/register"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium text-center"
        >
          Kayıt Ol
        </Link>
      </>
    );
  }

  return session?.user ? (
    <>
      <Link href="/dashboard" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
        Dashboard
      </Link>
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-600">{session.user.firstName}</span>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="text-sm text-red-500 hover:text-red-700 transition-colors"
        >
          Çıkış
        </button>
      </div>
    </>
  ) : (
    <div className="flex items-center gap-3">
      <Link href="/auth/login" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
        Giriş Yap
      </Link>
      <Link
        href="/auth/register"
        className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm"
      >
        Kayıt Ol
      </Link>
    </div>
  );
}
