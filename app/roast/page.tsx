import type { Metadata } from "next";
import { Footer, Nav } from "@/components/Chrome";
import { RoastApp } from "@/components/RoastApp";

export const metadata: Metadata = { title: "Get roasted — Roast My Screen Time" };

export default function RoastPage() {
  return (
    <>
      <Nav />
      <main className="wrap app-shell">
        <RoastApp />
      </main>
      <Footer />
    </>
  );
}
