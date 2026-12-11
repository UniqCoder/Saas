import "server-only";
import crypto from "node:crypto";
import type { Roast, SharePayload, Vibe } from "./schema";

const secret = () => process.env.APP_SECRET || "dev-secret-change-me";

const sign = (body: string) =>
  crypto.createHmac("sha256", secret()).update(body).digest("base64url").slice(0, 16);

export function toPayload(r: Roast, vibe: Vibe): SharePayload {
  return {
    s: r.score,
    t: r.tier.slice(0, 40),
    h: r.headline.slice(0, 160),
    d: r.total_daily.slice(0, 16),
    v: vibe,
    a: r.top_apps.slice(0, 3).map((x) => ({ n: x.name.slice(0, 24), m: x.time.slice(0, 10) })),
  };
}

/** Signed, stateless share id: base64url(json).sig — no DB needed, can't be forged. */
export function encodeShare(p: SharePayload): string {
  const body = Buffer.from(JSON.stringify(p)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function decodeShare(id: string): SharePayload | null {
  const [body, sig] = decodeURIComponent(id).split(".");
  if (!body || !sig || id.length > 2000) return null;
  const expected = sign(body);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SharePayload;
  } catch {
    return null;
  }
}
