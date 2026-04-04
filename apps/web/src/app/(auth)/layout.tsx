import { SessionProvider } from "next-auth/react";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex flex-col">
        <div className="flex items-center justify-between px-6 py-4">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            Yetkinn
          </Link>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          {children}
        </div>
      </div>
    </SessionProvider>
  );
}
