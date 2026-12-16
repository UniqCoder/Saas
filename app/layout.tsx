import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
