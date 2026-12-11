import { ImageResponse } from "next/og";
import { decodeShare } from "@/lib/share";
import { scoreColor, scoreLabel } from "@/lib/rank";
import { VIBES } from "@/lib/schema";

export const runtime = "nodejs";

async function font(weight: number, text: string) {
  try {
    const css = await (
      await fetch(
        `https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@${weight}&text=${encodeURIComponent(text)}`,
        { next: { revalidate: 86400 } },
      )
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    return await (await fetch(url)).arrayBuffer();
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const p = decodeShare(searchParams.get("id") ?? "");
  const og = searchParams.get("format") === "og";
  if (!p) return new Response("Not found", { status: 404 });

  const W = og ? 1200 : 1080;
  const H = og ? 630 : 1350;
  const c = scoreColor(p.s);
  const vibe = VIBES[p.v] ?? VIBES.savage;
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "roastmyscreentime.app").replace(/^https?:\/\//, "");

  const allText = `${p.t}${p.h}${p.d}${p.s}${scoreLabel(p.s)}${vibe.label}${site}${p.a.map((a) => a.n + a.m).join("")}BRAIN ROT SCORE/100ROAST MY SCREEN TIMEDAILY get yours →TOP OFFENDERS`;
  const [f8, f5] = await Promise.all([font(800, allText), font(500, allText)]);
  const fonts = [
    ...(f8 ? [{ name: "Brico", data: f8, weight: 800 as const }] : []),
    ...(f5 ? [{ name: "Brico", data: f5, weight: 500 as const }] : []),
  ];

  const pad = og ? 48 : 72;
  return new ImageResponse(
    (
      <div
        style={{
          width: W,
          height: H,
          display: "flex",
          flexDirection: og ? "row" : "column",
          background: "#FFF6E9",
          fontFamily: "Brico",
          padding: pad,
          gap: og ? 40 : 36,
          position: "relative",
        }}
      >
        {/* blobs */}
        <div style={{ position: "absolute", width: 520, height: 520, borderRadius: 520, background: "#7B5CFF", top: -180, right: -160, display: "flex" }} />
        <div style={{ position: "absolute", width: 380, height: 380, borderRadius: 380, background: "#C8FF3D", bottom: -140, left: -120, display: "flex" }} />

        {/* score block */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            background: c,
            border: "6px solid #111",
            borderRadius: 48,
            boxShadow: "14px 14px 0 #111",
            padding: og ? 36 : 48,
            width: og ? 420 : "100%",
            color: "#111",
          }}
        >
          <div style={{ display: "flex", fontSize: og ? 24 : 30, fontWeight: 800, letterSpacing: 2 }}>BRAIN ROT SCORE</div>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <div style={{ display: "flex", fontSize: og ? 200 : 260, fontWeight: 800, lineHeight: 0.85, letterSpacing: -10 }}>{p.s}</div>
            <div style={{ display: "flex", fontSize: og ? 44 : 56, fontWeight: 800, marginLeft: 8, marginBottom: 10 }}>/100</div>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <div style={{ display: "flex", background: "#111", color: "#FFF6E9", padding: "8px 18px", borderRadius: 999, fontSize: og ? 22 : 28, fontWeight: 800 }}>
              {scoreLabel(p.s)}
            </div>
            <div style={{ display: "flex", background: "#FFF6E9", border: "4px solid #111", padding: "4px 16px", borderRadius: 999, fontSize: og ? 22 : 28, fontWeight: 800 }}>
              {p.d} DAILY
            </div>
          </div>
        </div>

        {/* text block */}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: og ? 18 : 28, justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", fontSize: og ? 46 : 64, fontWeight: 800, color: "#111", lineHeight: 1, letterSpacing: -2 }}>
              {p.t}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: og ? 28 : 40,
                fontWeight: 500,
                color: "#111",
                lineHeight: 1.25,
                background: "#fff",
                border: "5px solid #111",
                borderRadius: 32,
                padding: og ? "18px 24px" : "28px 32px",
                boxShadow: "10px 10px 0 #111",
              }}
            >
              “{p.h}”
            </div>
          </div>

          {!og && p.a.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", fontSize: 24, fontWeight: 800, letterSpacing: 2, color: "#111" }}>TOP OFFENDERS</div>
              {p.a.map((a, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 34, fontWeight: 800, color: "#111", borderBottom: "4px dashed #111", paddingBottom: 8 }}>
                  <span style={{ display: "flex" }}>{`${i + 1}. ${a.n}`}</span>
                  <span style={{ display: "flex" }}>{a.m}</span>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", background: "#111", color: "#C8FF3D", padding: "10px 20px", borderRadius: 16, whiteSpace: "nowrap", fontSize: og ? 18 : 24, fontWeight: 800 }}>
              ROAST MY SCREEN TIME
            </div>
            <div style={{ display: "flex", fontSize: og ? 20 : 26, fontWeight: 800, color: "#111", whiteSpace: "nowrap" }}>{`get yours → ${site}`}</div>
          </div>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: fonts.length ? fonts : undefined,
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
    },
  );
}
