import NextAuth from "next-auth";
import { edgeAuthConfig } from "./lib/auth/edge-config";

// Use edge-safe config (no DB calls) for the middleware
export const { auth: middleware } = NextAuth(edgeAuthConfig);
export default middleware;

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - api/auth (NextAuth handlers)
     * - public files (png, jpg, etc)
     */
    "/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
