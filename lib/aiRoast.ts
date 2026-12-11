"use client";
import type { Parsed } from "./parse";
import type { Share } from "./roastEngine";
import type { Vibe } from "./schema";
import { API } from "./api";

export type AiRoast = { headline: string; tier: string; roasts: string[]; callout: string; challenge: string; teaser: string };
export type AiResult = { roast: AiRoast; sig: string | null };

/** Calls the Worker (Claude Haiku). Throws on anything but a good roast → caller falls back to templates. */
export async function fetchAiRoast(p: Parsed, vibe: Vibe, score: number, avoid: string[], share: Share): Promise<AiResult> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 15_000);
  try {
    const { x: _x, ...plain } = share;
    const r = await fetch(`${API}/api/roast`, {
      method: "POST",
      signal: ctl.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vibe,
        score,
        avoid: avoid.slice(-16).map((a) => a.slice(0, 300)),
        share: plain,
        data: {
          total_minutes: p.totalMinutes,
          pickups: p.pickups,
          notifications: p.notifications,
          apps: p.apps.slice(0, 10).map((a) => ({ name: a.name.slice(0, 40), minutes: a.minutes })),
        },
      }),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j?.roast?.headline || !Array.isArray(j.roast.roasts)) {
      const e = new Error(j?.error || "AI roast unavailable") as Error & { off?: boolean };
      e.off = r.status === 503 && j?.error === "AI roast off";
      throw e;
    }
    return j as AiResult;
  } finally {
    clearTimeout(t);
  }
}

/** Ask the Worker whether a share link's AI headline is really one we signed. */
export async function verifyShare(share: Share): Promise<boolean> {
  if (!share.x) return false;
  const [h, t, g] = share.x;
  const { x: _x, ...plain } = share;
  try {
    const r = await fetch(`${API}/api/verify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ share: plain, h, t, g }) });
    return Boolean((await r.json())?.ok);
  } catch {
    return false;
  }
}
