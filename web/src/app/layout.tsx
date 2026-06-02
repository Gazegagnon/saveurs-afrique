import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Saveurs d'Afrique",
    template: "%s · Saveurs d'Afrique",
  },
  description:
    "Recettes faciles d'Afrique de l'Ouest et d'Afrique centrale : apprendre à cuisiner ivoirien, sénégalais, burkinabè, camerounais et plus.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#fdfbf7] text-stone-900">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-stone-200 bg-[#fdfbf7] py-8 text-center text-sm text-stone-500">
          Saveurs d&apos;Afrique — recettes pour apprendre et partager.
        </footer>
      </body>
    </html>
  );
}
