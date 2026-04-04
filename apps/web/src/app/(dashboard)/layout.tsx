// All dashboard pages are user-specific and must be rendered dynamically (SSR),
// not statically prerendered at build time.
export const dynamic = "force-dynamic";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
