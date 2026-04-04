// Minimal Pages Router error page.
// Overrides Next.js's built-in /_error SSG to bypass the App Router root layout
// (which uses next-auth/react SessionProvider that causes null-React in build workers).

interface ErrorProps {
  statusCode?: number;
}

export default function Error({ statusCode }: ErrorProps) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, sans-serif",
        backgroundColor: "#f9fafb",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: "5rem", fontWeight: "bold", color: "#2563eb", margin: 0 }}>
          {statusCode ?? "?"}
        </h1>
        <p style={{ color: "#6b7280", marginTop: "1rem" }}>
          {statusCode === 404 ? "Sayfa bulunamadı" : "Bir hata oluştu"}
        </p>
        <a
          href="/home"
          style={{
            display: "inline-block",
            marginTop: "1.5rem",
            backgroundColor: "#2563eb",
            color: "white",
            padding: "0.75rem 1.5rem",
            borderRadius: "0.5rem",
            textDecoration: "none",
            fontWeight: "500",
          }}
        >
          Ana Sayfaya Dön
        </a>
      </div>
    </div>
  );
}

Error.getInitialProps = ({ res, err }: { res?: { statusCode: number }; err?: { statusCode: number } }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};
