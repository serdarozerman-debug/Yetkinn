import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { auth } from "../../auth";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: {
    default: "Yetkinn — Koçluk ve Mentorluk Platformu",
    template: "%s | Yetkinn",
  },
  description:
    "ICF sertifikalı koçlar ve deneyimli mentorlarla tanışın. Kariyer, liderlik ve kişisel gelişim için en iyi koçluk platformu.",
  keywords: ["koçluk", "mentorluk", "ICF", "kariyer koçluğu", "liderlik"],
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: "https://yetkinn.com",
    siteName: "Yetkinn",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  return (
    <html lang="tr">
      <body className={inter.className}>
        <SessionProvider session={session}>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}
