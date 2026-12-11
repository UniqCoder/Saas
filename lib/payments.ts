import "server-only";
import crypto from "node:crypto";

export const PRICES = {
  INR: { amount: 4900, label: "₹49" },
  USD: { amount: 199, label: "$1.99" },
} as const;
export type Currency = keyof typeof PRICES;

export const paymentsEnabled = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

export async function createOrder(currency: Currency) {
  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: PRICES[currency].amount,
      currency,
      receipt: `autopsy_${Date.now()}`,
      notes: { product: "full_psychological_autopsy" },
    }),
  });
  if (!res.ok) throw new Error(`razorpay order failed ${res.status}`);
  return (await res.json()) as { id: string; amount: number; currency: string };
}

/** Razorpay checkout signature: HMAC_SHA256(order_id|payment_id, key_secret). */
export function verifyPayment(orderId: string, paymentId: string, signature: string) {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return signature.length === expected.length && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}
