"use client";

import { SessionProvider } from "next-auth/react";

interface ProvidersProps {
  children: React.ReactNode;
}

/**
 * Client-side providers wrapper.
 * SessionProvider fetches session via /api/auth/session — no server prop needed.
 * This avoids pulling next-auth/react into the SSG build worker context.
 */
export function Providers({ children }: ProvidersProps) {
  return <SessionProvider>{children}</SessionProvider>;
}
