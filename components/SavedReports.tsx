"use client";
import { useEffect, useState } from "react";
import { AutopsyView } from "./RoastApp";
import { openCheckout, post, type CheckoutOrder } from "@/lib/clientApi";
import { receipts, reportLink, type Receipt } from "@/lib/purchases";
import type { Autopsy } from "@/lib/schema";

export function SavedReports() {
  const [items, setItems] = useState<Receipt[]>([]);
  const [selected, setSelected] = useState("");
  const [report, setReport] = useState<Autopsy>();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [unpaidOrder, setUnpaidOrder] = useState<CheckoutOrder>();

  useEffect(() => {
    setItems(receipts());
    const key = location.hash.slice(1);
    if (/^[a-f0-9]{64}$/.test(key)) void recover(key);
  }, []);

  async function recover(key: string, resume = false) {
    setSelected(key);
    setBusy(true);
    setUnpaidOrder(undefined);
    setReport(undefined);
    setStatus("");
    try {
      const order = unpaidOrder;
      if (resume && order) {
        const paid = await openCheckout({ key: order.keyId, order_id: order.orderId, amount: order.amount, currency: order.currency, name: "Roast My Screen Time" });
        if (!paid) { setUnpaidOrder(order); return; }
      }
      const result = await post<{ autopsy?: Autopsy; pending?: boolean }>("autopsy", { recovery: key });
      if (result.autopsy) {
        setReport(result.autopsy);
      } else setStatus("Your report is processing. Check again in a moment.");
    } catch (error) {
      const issue = error as { status?: number; order?: CheckoutOrder };
      if (issue.status === 402) setUnpaidOrder(issue.order);
      setStatus((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <h1 className="display app-title">Saved reports</h1>
    <p>Open a purchase from this browser or use your private recovery link on another device. Reports are available for 90 days.</p>
    <ul>
      {items.map((item) => <li key={item.recovery} style={{ marginBlock: 12 }}>
        <button className="chip" disabled={busy} onClick={() => recover(item.recovery)}>{new Date(item.created).toLocaleString()}</button>{" "}
        <button className="chip" onClick={async () => {
          try { await navigator.clipboard.writeText(reportLink(item)); setStatus("Private recovery link copied."); }
          catch { setStatus("Open the recovery link and copy it from your address bar."); location.hash = item.recovery; }
        }}>Copy recovery link</button>
      </li>)}
    </ul>
    {busy && <p role="status">Checking purchase…</p>}
    {status && <p role="status">{status}</p>}
    {selected && !busy && !report && <button className="btn ink" onClick={() => recover(selected)}>Check again</button>}{" "}
    {unpaidOrder &&
      <button className="btn pink" disabled={busy} onClick={() => recover(selected, true)}>Resume checkout</button>}
    {report && <AutopsyView a={report} />}
  </>;
}
