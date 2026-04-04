// Main app pages (explore, coach profiles, booking) are rendered dynamically
// to support authentication state and real-time data.
export const dynamic = "force-dynamic";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
