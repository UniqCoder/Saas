import type { Metadata } from "next";
import { Footer, Nav } from "@/components/Chrome";
import { SharedRoast } from "@/components/SharedRoast";

export const metadata: Metadata = {
  title: "Someone got roasted 💀 — Roast My Screen Time",
  description: "They got their Brain Rot Score. Bet yours is worse. Upload your screen time and find out — free.",
};

export default function SharePage() {
  return (
    <>
      <Nav />
      <main className="wrap">
        <SharedRoast />
      </main>
      <Footer />
    </>
  );
}
