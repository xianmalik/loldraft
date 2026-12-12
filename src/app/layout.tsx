import "@/app/globals.css";
import { Inter, JetBrains_Mono } from "next/font/google";

const fontSans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const fontMono = JetBrains_Mono({ subsets: ["latin"], weight: ["500"], variable: "--font-mono" });

import type { Metadata } from "next";
import ChampionDataProvider from "@/components/ChampionDataProvider";
import { Toaster } from "@/components/ui/sonner";
import { getSiteUrl } from "@/lib/const";

const title = "ArenaDraft";
const description = "League of Legends draft tool";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title,
  description,
  openGraph: {
    title,
    description,
    images: [{ url: "/api/og", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/api/og"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${fontSans.variable} ${fontMono.variable}`}>
      <body className="font-sans">
        <ChampionDataProvider>
          {children}
          <Toaster />
        </ChampionDataProvider>
      </body>
    </html>
  );
}
