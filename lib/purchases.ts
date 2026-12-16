import type { CheckoutOrder } from "./clientApi";

const KEY = "roast-autopsy-purchases";
export type Receipt = { recovery: string; created: string; order?: CheckoutOrder };

export function receipts(): Receipt[] {
  try {
    const items: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(items) ? items.filter((x): x is Receipt => typeof x?.recovery === "string" && typeof x?.created === "string") : [];
  } catch {
    return [];
  }
}

export function saveReceipt(item: Receipt) {
  localStorage.setItem(KEY, JSON.stringify([item, ...receipts().filter((x) => x.recovery !== item.recovery)].slice(0, 30)));
}

export function newReceipt(): Receipt {
  const recovery = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
  return { recovery, created: new Date().toISOString() };
}

export function reportLink(receipt: Receipt) {
  return location.origin + "/reports#" + receipt.recovery;
}
