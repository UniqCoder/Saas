import { NextResponse } from "next/server";
import { hasAI, visionJSON, RoastRefusedError, Anthropic } from "@/lib/claude";
import { parseImage } from "@/lib/image";
import { mockRoast } from "@/lib/mock";
import { roastSystem } from "@/lib/prompts";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { RoastSchema, VibeSchema } from "@/lib/schema";
import { encodeShare, toPayload } from "@/lib/share";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  if (!rateLimit(`roast:${clientIp(req)}`, 6, 60 * 60_000))
    return NextResponse.json({ error: "Easy, addict. 6 roasts/hour max. Touch grass, come back later." }, { status: 429 });

  const body = await req.json().catch(() => null);
  const vibe = VibeSchema.safeParse(body?.vibe);
  const image = parseImage(body?.image);
  if (!vibe.success || !image)
    return NextResponse.json({ error: "Upload a PNG/JPG/WebP screenshot under 4.5MB." }, { status: 400 });

  try {
    const roast = hasAI()
      ? await visionJSON({
          model: process.env.ROAST_MODEL || "claude-opus-5-5",
          system: roastSystem(vibe.data),
          image,
          instruction: "Roast this screen time screenshot.",
          schema: RoastSchema,
          effort: "low",
          maxTokens: 4000,
        })
      : mockRoast(vibe.data);

    roast.score = Math.max(0, Math.min(100, Math.round(roast.score)));
    roast.roasts = roast.roasts.slice(0, 5);
    roast.top_apps = roast.top_apps.slice(0, 5);

    const shareId = roast.is_screen_time ? encodeShare(toPayload(roast, vibe.data)) : null;
    return NextResponse.json({ roast, shareId, demo: !hasAI() });
  } catch (err) {
    if (err instanceof RoastRefusedError)
      return NextResponse.json({ error: "Even the AI refused to roast this one. Try a different screenshot." }, { status: 422 });
    if (err instanceof Anthropic.RateLimitError)
      return NextResponse.json({ error: "Roast oven overheated. Try again in a minute." }, { status: 503 });
    if (err instanceof Anthropic.APIError) console.error("anthropic", err.status, err.message);
    else console.error(err);
    return NextResponse.json({ error: "Roast failed. The AI got scared. Try again." }, { status: 500 });
  }
}
