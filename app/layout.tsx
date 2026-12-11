import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-display" });
const body = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-mono" });

const site = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://roastmyscreentime.pages.dev");

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Roast My Screen Time — get your Brain Rot Score",
  description: "Upload your iPhone or Android screen time. Get roasted savagely, get your Brain Rot Score and a shareable card. Your screenshot never leaves your phone.",
  openGraph: {
    title: "Roast My Screen Time 🔥",
    description: "How rotted is your brain? Upload your screen time. Get destroyed.",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#FFF6E9" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
