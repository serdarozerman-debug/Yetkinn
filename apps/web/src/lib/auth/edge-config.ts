/**
 * Edge-safe NextAuth config — NO database calls.
 * Used only in middleware (Edge Runtime).
 * Full server-side auth is in src/lib/auth/config.ts
 */
import type { NextAuthConfig } from "next-auth";

export const edgeAuthConfig: NextAuthConfig = {
  providers: [], // providers are handled in full config
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const pathname = nextUrl.pathname;

      const protectedPaths = ["/dashboard", "/settings", "/messages", "/bookings", "/profile"];
      const authPaths = ["/auth/login", "/auth/register"];
      const adminPaths = ["/admin"];

      // Redirect authenticated users away from auth pages
      if (isLoggedIn && authPaths.some((p) => pathname.startsWith(p))) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      // Protect user routes
      if (!isLoggedIn && protectedPaths.some((p) => pathname.startsWith(p))) {
        const callbackUrl = encodeURIComponent(pathname);
        return Response.redirect(new URL(`/auth/login?callbackUrl=${callbackUrl}`, nextUrl));
      }

      // Admin guard
      if (adminPaths.some((p) => pathname.startsWith(p))) {
        if (!isLoggedIn) {
          return Response.redirect(new URL("/auth/login", nextUrl));
        }
        if ((auth?.user as any)?.role !== "ADMIN") {
          return Response.redirect(new URL("/", nextUrl));
        }
      }

      return true;
    },
  },
  pages: {
    signIn: "/auth/login",
  },
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
};
