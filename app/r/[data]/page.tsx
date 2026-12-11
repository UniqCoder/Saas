import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer, Nav } from "@/components/Chrome";
import { decodeShare } from "@/lib/share";
import { scoreLabel } from "@/lib/rank";

type Props = { params: Promise<{ data: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { data } = await params;
  const p = decodeShare(data);
  if (!p) return {};
  const title = `Brain Rot Score: ${p.s}/100 — ${p.t}`;
  const og = `/api/card?format=og&id=${encodeURIComponent(data)}`;
  return {
    title,
    description: p.h,
    openGraph: { title, description: p.h, images: [{ url: og, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description: p.h, images: [og] },
  };
}

export default async function SharePage({ params }: Props) {
  const { data } = await params;
  const p = decodeShare(data);
  if (!p) notFound();
  return (
    <>
      <Nav />
      <main className="wrap share-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="share-img" src={`/api/card?id=${encodeURIComponent(data)}`} alt={`Brain rot score ${p.s}`} />
        <div>
          <span className="chip sticker" style={{ background: "var(--yellow)" }}>Someone just got roasted 💀</span>
          <h1 className="display" style={{ fontSize: "clamp(52px,7vw,96px)", margin: "18px 0" }}>
            They scored <span style={{ color: "var(--pink)" }}>{p.s}</span>. <br />Bet you&apos;re worse.
          </h1>
          <p style={{ fontSize: 20, fontWeight: 500, marginBottom: 28 }}>{scoreLabel(p.s)}. Upload your screen time and find out your Brain Rot Score in 10 seconds. Free.</p>
          <Link href="/roast" className="btn pink" style={{ fontSize: 22, padding: "20px 34px" }}>Roast me too 🔥</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
