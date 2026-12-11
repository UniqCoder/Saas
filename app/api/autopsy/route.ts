import { NextResponse } from "next/server";
import { hasAI, visionJSON, RoastRefusedError, Anthropic } from "@/lib/claude";
import { parseImage } from "@/lib/image";
import { mockAutopsy } from "@/lib/mock";
import { paymentsEnabled, verifyPayment } from "@/lib/payments";
import { autopsySystem } from "@/lib/prompts";
import { AutopsySchema, VibeSchema } from "@/lib/schema";

export const runtime = "nodejs";
export const maxDuration = 120;

// Per-instance replay guard: a payment unlocks max 3 attempts (covers retries on failure).
// Move to Redis/DB for multi-instance prod (see PLAN.md).
const uses = new Map<string, number>();

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const vibe = VibeSchema.safeParse(body?.vibe);
  const image = parseImage(body?.image);
  if (!vibe.success || !image) return NextResponse.json({ error: "Bad input" }, { status: 400 });

  const demo = !paymentsEnabled();
  if (demo) {
    if (process.env.NODE_ENV === "production")
      return NextResponse.json({ error: "Payments not configured" }, { status: 503 });
  } else {
    const p = body?.payment ?? {};
    const ok =
      typeof p.order_id === "string" &&
      typeof p.payment_id === "string" &&
      typeof p.signature === "string" &&
      verifyPayment(p.order_id, p.payment_id, p.signature);
    if (!ok) return NextResponse.json({ error: "Payment not verified" }, { status: 402 });
    const n = uses.get(p.payment_id) ?? 0;
    if (n >= 3) return NextResponse.json({ error: "This payment was already used" }, { status: 409 });
    uses.set(p.payment_id, n + 1);
  }

  try {
    const autopsy = hasAI()
      ? await visionJSON({
          model: process.env.AUTOPSY_MODEL || "claude-opus-5-5",
          system: autopsySystem(vibe.data),
          image,
          instruction: "Perform the full psychological autopsy on this screen time screenshot.",
          schema: AutopsySchema,
          effort: "medium",
          maxTokens: 12000,
        })
      : mockAutopsy();
    return NextResponse.json({ autopsy, demo: demo || !hasAI() });
  } catch (err) {
    if (err instanceof RoastRefusedError)
      return NextResponse.json({ error: "The AI declined this one. Email us for a refund." }, { status: 422 });
    if (err instanceof Anthropic.APIError) console.error("anthropic", err.status, err.message);
    else console.error(err);
    return NextResponse.json({ error: "Autopsy failed. Retry — your payment is still valid." }, { status: 500 });
  }
}
