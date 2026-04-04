"use client";

import { useState, useEffect, type ReactNode, type ComponentType } from "react";

/**
 * Lazily loads next-auth/react and mounts SessionProvider only after hydration.
 *
 * This is the only way to prevent Next.js 15's SSG build worker from loading
 * next-auth/react's module-level code (which uses React context APIs that are
 * null in the build worker environment).
 *
 * Children are always rendered immediately (SSR-safe).
 * useSession() will return { status: 'loading' } briefly until SessionProvider mounts.
 */
export function DynamicProviders({ children }: { children: ReactNode }) {
  const [SessionProvider, setSessionProvider] = useState<ComponentType<{ children: ReactNode }> | null>(null);

  useEffect(() => {
    // Lazy import after mount — never runs during SSG
    import("next-auth/react").then(({ SessionProvider: SP }) => {
      setSessionProvider(() => SP as ComponentType<{ children: ReactNode }>);
    });
  }, []);

  if (!SessionProvider) {
    // Pre-mount: render children without provider (SSR + pre-hydration safe)
    return <>{children}</>;
  }

  return <SessionProvider>{children}</SessionProvider>;
}
