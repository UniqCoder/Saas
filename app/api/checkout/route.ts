import { NextResponse } from "next/server";
import { createOrder, paymentsEnabled, PRICES, type Currency } from "@/lib/payments";
import { clientIp, rateLimit } from "@/lib/ratelimit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!rateLimit(`checkout:${clientIp(req)}`, 20, 60 * 60_000))
    return NextResponse.json({ error: "Too many attempts" }, { status: 429 });
  const body = await req.json().catch(() => null);
  const currency: Currency = body?.currency === "USD" ? "USD" : "INR";

  if (!paymentsEnabled()) {
    if (process.env.NODE_ENV === "production")
      return NextResponse.json({ error: "Payments not configured" }, { status: 503 });
    return NextResponse.json({ demo: true, currency, label: PRICES[currency].label });
  }
  try {
    const order = await createOrder(currency);
    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not start checkout" }, { status: 502 });
  }
}
