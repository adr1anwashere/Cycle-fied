import type { Metadata, Viewport } from "next";
import type React from "react";
import { Fraunces, Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#8FD3F4",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://cycle-fied.vercel.app"),
  title: "Cyclefied: don't throw it yet",
  description:
    "Photograph an item you're about to throw away and get one clear recommendation: repair, donate, sell, recycle, or trash.",
  openGraph: {
    title: "Cyclefied: don't throw it yet",
    description:
      "Snap a photo to see whether to repair, donate, sell, recycle, or toss it.",
    url: "https://cycle-fied.vercel.app",
    siteName: "Cyclefied",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cyclefied: don't throw it yet",
    description:
      "Snap a photo to see whether to repair, donate, sell, recycle, or toss it.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${nunito.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[var(--surface)] text-[var(--ink)]">
        {children}
      </body>
    </html>
  );
}
