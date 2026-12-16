"use client";
import { useState } from "react";
import { APPS, matchApp } from "@/lib/apps";
import type { Parsed, ParsedApp } from "@/lib/parse";

type Row = { key: number; name: string; h: string; m: string };
let k = 0;
const toRow = (a: ParsedApp): Row => ({ key: ++k, name: a.name, h: String(Math.floor(a.minutes / 60) || ""), m: String(a.minutes % 60 || "") });
const mins = (h: string, m: string) => (parseInt(h) || 0) * 60 + (parseInt(m) || 0);

export function ReviewApps({
  initial,
  failed,
  onConfirm,
  onReupload,
}: {
  initial: Parsed;
  failed: boolean;
  onConfirm: (p: Parsed) => void;
  onReupload: () => void;
}) {
  const [rows, setRows] = useState<Row[]>(() => (initial.apps.length ? initial.apps.map(toRow) : [{ key: ++k, name: "", h: "", m: "" }]));
  const [th, setTh] = useState(String(Math.floor(initial.totalMinutes / 60) || ""));
  const [tm, setTm] = useState(String(initial.totalMinutes % 60 || ""));
  const [pk, setPk] = useState(initial.pickups ? String(initial.pickups) : "");
  const [err, setErr] = useState<string | null>(null);

  const upd = (key: number, patch: Partial<Row>) => setRows((r) => r.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  const appSum = rows.reduce((s, r) => s + mins(r.h, r.m), 0);

  function submit() {
    const apps: ParsedApp[] = [];
    for (const r of rows) {
      const minutes = mins(r.h, r.m);
      const name = r.name.trim().slice(0, 28);
      if (!name || minutes <= 0) continue;
      const known = matchApp(name);
      const merged = known ? apps.find((a) => a.id === known.id) : undefined;
      if (merged) merged.minutes += minutes;
      else apps.push(known ? { name: known.name, id: known.id, cat: known.cat, minutes } : { name, id: null, cat: "other", minutes });
    }
    apps.sort((a, b) => b.minutes - a.minutes);
    const total = Math.max(mins(th, tm), apps.reduce((s, a) => s + a.minutes, 0));
    if (total < 1) return setErr("Add at least your daily total or one app with its time.");
    if (total > 24 * 60) return setErr("That's more than 24 hours a day. Even you can't do that. Use the daily number.");
    const p = parseInt(pk);
    onConfirm({ totalMinutes: total, apps: apps.slice(0, 10), pickups: p > 0 && p < 2000 ? p : null, notifications: initial.notifications, weekly: false });
  }

  const num = (v: string, max: number) => v.replace(/\D/g, "").slice(0, max);

  return (
    <div style={{ maxWidth: 760, marginInline: "auto" }}>
      <span className="eyebrow">Quick check · 10 seconds</span>
      <h1 className="display app-title">{failed ? "Help us read it." : "Did we get it right?"}</h1>
      <p style={{ fontSize: 18, fontWeight: 500, marginBottom: 26 }}>
        {failed
          ? "We couldn't read that screenshot clearly. Type your top apps below — or try a sharper screenshot."
          : initial.apps.length === 0
            ? "We found your daily total. Add any apps you want included in the roast."
            : "Fix anything we misread. The more accurate the numbers, the more personal the roast."}
        {initial.weekly && !failed && " We converted weekly totals to daily averages."}
      </p>

      <div className="card review">
        <div className="review-total">
          <label>
            <span className="eyebrow">Daily total</span>
            <div className="hm">
              <input inputMode="numeric" aria-label="Total hours" value={th} onChange={(e) => setTh(num(e.target.value, 2))} placeholder="0" /> <b>h</b>
              <input inputMode="numeric" aria-label="Total minutes" value={tm} onChange={(e) => setTm(num(e.target.value, 2))} placeholder="0" /> <b>m</b>
            </div>
          </label>
          <label>
            <span className="eyebrow">Pickups / day (optional)</span>
            <div className="hm">
              <input inputMode="numeric" aria-label="Pickups" value={pk} onChange={(e) => setPk(num(e.target.value, 4))} placeholder="—" style={{ width: 90 }} />
            </div>
          </label>
        </div>

        <datalist id="known-apps">
          {APPS.map((a) => <option key={a.id} value={a.name} />)}
        </datalist>

        <div className="eyebrow" style={{ margin: "22px 0 10px" }}>Apps</div>
        <div className="review-rows">
          {rows.map((r, i) => {
            const known = r.name.trim() ? matchApp(r.name) : null;
            return (
              <div key={r.key} className="review-row">
                <span className="rank">{i + 1}</span>
                <div className="name-wrap">
                  <input className="app-name" list="known-apps" aria-label="App name" value={r.name} placeholder="App name (e.g. Instagram)" onChange={(e) => upd(r.key, { name: e.target.value })} />
                  {r.name.trim() && known && known.name.toLowerCase() !== r.name.trim().toLowerCase() && (
                    <button className="suggest" onClick={() => upd(r.key, { name: known.name })}>→ {known.name}?</button>
                  )}
                </div>
                <div className="hm">
                  <input inputMode="numeric" aria-label="Hours" value={r.h} onChange={(e) => upd(r.key, { h: num(e.target.value, 2) })} placeholder="0" /> <b>h</b>
                  <input inputMode="numeric" aria-label="Minutes" value={r.m} onChange={(e) => upd(r.key, { m: num(e.target.value, 2) })} placeholder="0" /> <b>m</b>
                </div>
                <button className="x" aria-label="Remove app" onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}>×</button>
              </div>
            );
          })}
        </div>
        {rows.length < 10 && (
          <button className="btn ghost sm" style={{ marginTop: 14 }} onClick={() => setRows((rs) => [...rs, { key: ++k, name: "", h: "", m: "" }])}>
            + Add app
          </button>
        )}
        {appSum > mins(th, tm) && mins(th, tm) > 0 && (
          <p style={{ marginTop: 12, fontSize: 14, fontWeight: 600 }}>Apps add up to more than your total — we&apos;ll use the bigger number.</p>
        )}
      </div>

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 24 }}>
        <button className="btn pink" onClick={submit} style={{ fontSize: 22, padding: "18px 34px" }}>Looks right — roast me 🔥</button>
        <button className="btn ghost sm" onClick={onReupload}>Upload a different screenshot</button>
      </div>
      {err && <div className="err">{err}</div>}
    </div>
  );
}
