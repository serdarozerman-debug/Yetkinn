import { auth } from "../auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Protected routes requiring authentication
const protectedRoutes = ["/dashboard", "/settings", "/messages", "/bookings"];

// Routes only for unauthenticated users
const authRoutes = ["/auth/login", "/auth/register"];

// Admin-only routes
const adminRoutes = ["/admin"];

export default auth((req) => {
  const { nextUrl, auth: session } = req as any;
  const isLoggedIn = !!session?.user;
  const pathname = nextUrl.pathname;

  // Redirect authenticated users away from auth pages
  if (isLoggedIn && authRoutes.some((r) => pathname.startsWith(r))) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  // Protect dashboard and user-only routes
  if (!isLoggedIn && protectedRoutes.some((r) => pathname.startsWith(r))) {
    const callbackUrl = encodeURIComponent(pathname);
    return NextResponse.redirect(new URL(`/auth/login?callbackUrl=${callbackUrl}`, nextUrl));
  }

  // Admin routes guard
  if (adminRoutes.some((r) => pathname.startsWith(r))) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/login", nextUrl));
    }
    if (session?.user?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", nextUrl));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/auth).*)"],
};
