"use client";
import { FREE_BETA } from "@/lib/release";
import Link from "next/link";
import { useEffect, useState } from "react";
import { track } from "@/lib/clientApi";
import { renderCard } from "@/lib/card";
import { scoreLabel } from "@/lib/rank";
import { buildRoast, decodeShare, fromShare, type Roast } from "@/lib/roastEngine";
import { verifyShare } from "@/lib/aiRoast";

export function SharedRoast() {
  const [roast, setRoast] = useState<Roast | null>(null);
  const [img, setImg] = useState<string | null>(null);
  const [bad, setBad] = useState(false);

  useEffect(() => {
    track("referral");
    const sh = decodeShare(location.hash.slice(1));
    const f = sh && fromShare(sh);
    if (!f) return setBad(true);
    const base = buildRoast(f.parsed, f.vibe, f.seed);
    const x = sh.x;
    const signed = Array.isArray(x) && x.length === 3 && x.every((v) => typeof v === "string") && x[0].length <= 200 && x[1].length <= 60;
    let url = "";
    let live = true;
    // AI headline is shown only if our Worker signed it; otherwise the template headline from the numbers
    (!FREE_BETA && signed ? verifyShare(sh) : Promise.resolve(false)).then(async (ok) => {
      const r = ok && x ? { ...base, headline: x[0], tier: x[1] } : base;
      if (!live) return;
      setRoast(r);
      const b = await renderCard(r, location.host);
      if (live) setImg((url = URL.createObjectURL(b)));
    });
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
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
