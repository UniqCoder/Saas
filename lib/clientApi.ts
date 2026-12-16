import { FREE_BETA } from "@/lib/release";
import { API } from "./api";

export async function post<T>(path: string, body: object): Promise<T> {
  const response = await fetch(API + "/api/" + path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(json.error || "Service unavailable. Please retry."), { status: response.status, order: json.order as CheckoutOrder | undefined });
  return json as T;
}

export function track(event: "upload" | "review" | "roast" | "share" | "checkout" | "ocr_error" | "report_error" | "referral") {
  if (FREE_BETA) return;
  void post("event", { event }).catch(() => {});
}

export type CheckoutOrder = { orderId: string; keyId: string; amount: number; currency: string };

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, callback: () => void) => void;
    };
  }
}

let razorpayScript: Promise<void> | undefined;
export async function openCheckout(options: Record<string, unknown>) {
  if (!window.Razorpay) {
    razorpayScript ??= new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve();
      script.onerror = () => { script.remove(); razorpayScript = undefined; reject(new Error("Could not load checkout. Try again.")); };
      document.body.appendChild(script);
    });
    await razorpayScript;
  }
  const Razorpay = window.Razorpay;
  if (!Razorpay) throw new Error("Checkout is unavailable.");
  return new Promise<boolean>((resolve, reject) => {
    const widget = new Razorpay({
      ...options, theme: { color: "#7B5CFF" },
      handler: () => resolve(true),
      modal: { ondismiss: () => resolve(false) },
    });
    widget.on("payment.failed", () => reject(new Error("Payment failed. Retry the same order.")));
    widget.open();
  });
}
