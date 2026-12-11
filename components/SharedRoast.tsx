"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { renderCard } from "@/lib/card";
import { scoreLabel } from "@/lib/rank";
import { buildRoast, decodeShare, fromShare, type Roast } from "@/lib/roastEngine";

export function SharedRoast() {
  const [roast, setRoast] = useState<Roast | null>(null);
  const [img, setImg] = useState<string | null>(null);
  const [bad, setBad] = useState(false);

  useEffect(() => {
    const sh = decodeShare(location.hash.slice(1));
    const f = sh && fromShare(sh);
    if (!f) return setBad(true);
    const r = buildRoast(f.parsed, f.vibe, f.seed);
    setRoast(r);
    let url = "";
    renderCard(r, location.host).then((b) => setImg((url = URL.createObjectURL(b))));
    return () => URL.revokeObjectURL(url);
  }, []);

  if (bad)
    return (
      <div style={{ textAlign: "center", padding: "90px 0" }}>
        <h1 className="display" style={{ fontSize: "clamp(48px,7vw,90px)" }}>This roast expired<br />(or never existed).</h1>
        <Link href="/roast" className="btn pink" style={{ marginTop: 30 }}>Get your own roast 🔥</Link>
      </div>
    );

  return (
    <div className="share-wrap">
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="share-img" src={img} alt={`Brain rot score ${roast?.score}`} />
      ) : (
        <div className="share-img" style={{ aspectRatio: "4/5", background: "#fff" }} />
      )}
      <div>
        <span className="chip sticker" style={{ background: "var(--yellow)" }}>Someone just got roasted 💀</span>
        <h1 className="display" style={{ fontSize: "clamp(52px,7vw,96px)", margin: "18px 0" }}>
          They scored <span style={{ color: "var(--pink)" }}>{roast?.score ?? "…"}</span>. <br />Bet you&apos;re worse.
        </h1>
        <p style={{ fontSize: 20, fontWeight: 500, marginBottom: 28 }}>
          {roast ? scoreLabel(roast.score) + ". " : ""}Upload your screen time and get your Brain Rot Score in 10 seconds. Free. Your screenshot never leaves your phone.
        </p>
        <Link href="/roast" className="btn pink" style={{ fontSize: 22, padding: "20px 34px" }}>Roast me too 🔥</Link>
      </div>
    </div>
  );
}
