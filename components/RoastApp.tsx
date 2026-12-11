"use client";
import { useEffect, useRef, useState } from "react";
import type { Autopsy, Roast, Vibe } from "@/lib/schema";
import { VIBES } from "@/lib/schema";
import { scoreColor, scoreLabel } from "@/lib/rank";
import { ScoreDial } from "./ScoreDial";

type Phase = "pick" | "loading" | "result";
type RazorpayResp = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
declare global {
  interface Window {
    Razorpay?: new (o: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void };
  }
}

const LOADING = [
  "Reading your crimes…",
  "Counting your pickups. Oh no.",
  "Calculating hours lost to Reels…",
  "Consulting Sharma ji…",
  "Sharpening the roast…",
  "Measuring brain rot levels…",
];

/** Downscale to ≤1568px long edge JPEG: faster upload, cheaper vision tokens. */
async function prepImage(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1568 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.85);
}

function loadRazorpay() {
  return new Promise<boolean>((res) => {
    if (window.Razorpay) return res(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => res(true);
    s.onerror = () => res(false);
    document.body.appendChild(s);
  });
}

export function RoastApp() {
  const [phase, setPhase] = useState<Phase>("pick");
  const [img, setImg] = useState<string | null>(null);
  const [vibe, setVibe] = useState<Vibe>("savage");
  const [over, setOver] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [roast, setRoast] = useState<Roast | null>(null);
  const [shareId, setShareId] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);
  const [msg, setMsg] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [autopsy, setAutopsy] = useState<Autopsy | null>(null);
  const [paying, setPaying] = useState(false);
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      if (!Intl.DateTimeFormat().resolvedOptions().timeZone.startsWith("Asia/Kolkata") && !navigator.language.endsWith("IN"))
        setCurrency("USD");
    } catch {}
  }, []);
  useEffect(() => {
    if (phase !== "loading") return;
    const i = setInterval(() => setMsg((m) => (m + 1) % LOADING.length), 1600);
    return () => clearInterval(i);
  }, [phase]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  async function onFile(f?: File | null) {
    setErr(null);
    if (!f) return;
    if (!/^image\/(png|jpe?g|webp|heic|heif)$/.test(f.type)) return setErr("That's not an image. Even your uploads are confused.");
    if (f.size > 20 * 1024 * 1024) return setErr("Max 20MB. What did you screenshot, a movie?");
    try {
      setImg(await prepImage(f));
    } catch {
      setErr("Couldn't read that image. Try a PNG or JPG screenshot.");
    }
  }

  async function doRoast() {
    if (!img) return;
    setPhase("loading");
    setErr(null);
    try {
      const r = await fetch("/api/roast", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: img, vibe }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Roast failed");
      setRoast(j.roast);
      setShareId(j.shareId);
      setDemo(j.demo);
      setAutopsy(null);
      setPhase("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setErr((e as Error).message);
      setPhase("pick");
    }
  }

  const shareUrl = shareId ? `${location.origin}/r/${shareId}` : "";
  const cardUrl = shareId ? `/api/card?id=${encodeURIComponent(shareId)}` : "";

  async function share() {
    if (!shareId || !roast) return;
    const text = `My Brain Rot Score is ${roast.score}/100 💀 "${roast.headline}" — get roasted:`;
    try {
      const blob = await (await fetch(cardUrl)).blob();
      const file = new File([blob], "brain-rot-score.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text, url: shareUrl });
      if (navigator.share) return await navigator.share({ text, url: shareUrl });
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
    await navigator.clipboard.writeText(`${text} ${shareUrl}`);
    setToast("Link copied. Go ruin your group chat.");
  }

  async function runAutopsy(payment?: { order_id: string; payment_id: string; signature: string }) {
    const r = await fetch("/api/autopsy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: img, vibe, payment }),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || "Autopsy failed");
    setAutopsy(j.autopsy);
    setTimeout(() => document.getElementById("autopsy")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  async function unlock() {
    setPaying(true);
    setErr(null);
    try {
      const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currency }) });
      const o = await r.json();
      if (!r.ok) throw new Error(o.error || "Checkout failed");
      if (o.demo) {
        setToast("Demo mode: payment skipped");
        await runAutopsy();
        return;
      }
      if (!(await loadRazorpay()) || !window.Razorpay) throw new Error("Payment widget blocked. Disable your adblocker?");
      await new Promise<void>((resolve, reject) => {
        const rz = new window.Razorpay!({
          key: o.keyId,
          order_id: o.orderId,
          amount: o.amount,
          currency: o.currency,
          name: "Roast My Screen Time",
          description: "Full Psychological Autopsy",
          theme: { color: "#7B5CFF" },
          handler: (resp: RazorpayResp) =>
            runAutopsy({ order_id: resp.razorpay_order_id, payment_id: resp.razorpay_payment_id, signature: resp.razorpay_signature })
              .then(resolve)
              .catch(reject),
          modal: { ondismiss: () => resolve() },
        });
        rz.on("payment.failed", () => reject(new Error("Payment failed. Your brain rot remains unexplained.")));
        rz.open();
      });
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setPaying(false);
    }
  }

  function reset() {
    setPhase("pick");
    setImg(null);
    setRoast(null);
    setShareId(null);
    setAutopsy(null);
  }

  /* ---------------- PICK ---------------- */
  if (phase === "pick")
    return (
      <div style={{ maxWidth: 900, marginInline: "auto" }}>
        <span className="eyebrow">Step 1 of 2</span>
        <h1 className="display app-title">Drop the evidence.</h1>
        <p style={{ fontSize: 18, fontWeight: 500, marginBottom: 28, maxWidth: 620 }}>
          iPhone: <b>Settings → Screen Time → See All Activity</b>. Android: <b>Settings → Digital Wellbeing</b>. Screenshot the app list.
        </p>

        <div
          className={`drop ${over ? "over" : ""}`}
          role="button"
          tabIndex={0}
          onClick={() => input.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); onFile(e.dataTransfer.files?.[0]); }}
        >
          <input ref={input} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt="Your screen time screenshot" className="preview" />
          ) : (
            <div>
              <div className="big-ico">📱</div>
              <div className="display" style={{ fontSize: 34 }}>Tap or drop your screenshot</div>
              <p style={{ marginTop: 8, fontWeight: 500 }}>PNG / JPG · never stored · roasted in ~10s</p>
            </div>
          )}
        </div>

        <span className="eyebrow" style={{ display: "block", marginTop: 34 }}>Step 2 of 2 · pick your executioner</span>
        <div className="vibe-pick">
          {(Object.keys(VIBES) as Vibe[]).map((k) => (
            <button key={k} className="vibe-opt" aria-pressed={vibe === k} onClick={() => setVibe(k)}>
              <span style={{ fontSize: 26 }}>{VIBES[k].emoji}</span>
              <b>{VIBES[k].label}</b>
              <small>{VIBES[k].blurb}</small>
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
          <button className="btn pink" disabled={!img} onClick={doRoast} style={{ fontSize: 22, padding: "18px 34px" }}>
            Roast me 🔥
          </button>
          {img && <button className="btn ghost sm" onClick={() => setImg(null)}>Change screenshot</button>}
        </div>
        {err && <div className="err">{err}</div>}
      </div>
    );

  /* ---------------- LOADING ---------------- */
  if (phase === "loading")
    return (
      <div className="loading">
        <div className="spinner" />
        <h2 className="display" style={{ fontSize: "clamp(36px,5vw,60px)" }}>{LOADING[msg]}</h2>
        <p style={{ marginTop: 12, fontWeight: 600 }}>Don&apos;t open Instagram while you wait. We&apos;ll know.</p>
      </div>
    );

  /* ---------------- RESULT ---------------- */
  if (!roast) return null;
  if (!roast.is_screen_time)
    return (
      <div style={{ maxWidth: 760, marginInline: "auto", textAlign: "center" }}>
        <div style={{ fontSize: 80 }}>🤨</div>
        <h1 className="display app-title">That&apos;s not screen time.</h1>
        <div className="card headline-card" style={{ textAlign: "left", margin: "20px 0" }}><q>{roast.headline}</q></div>
        <button className="btn pink" onClick={reset}>Upload the real one</button>
      </div>
    );

  return (
    <div>
      {demo && <div className="chip" style={{ background: "var(--yellow)", marginBottom: 16 }}>Demo mode — add ANTHROPIC_API_KEY for real roasts</div>}
      <div className="result-grid">
        <aside className="card score-card" style={{ background: scoreColor(roast.score) }}>
          <span className="eyebrow">Brain rot score</span>
          <ScoreDial score={roast.score} />
          <span className="chip" style={{ background: "var(--ink)", color: "var(--paper)" }}>{scoreLabel(roast.score)}</span>
          <h2 className="display" style={{ fontSize: 40, marginTop: 16 }}>{roast.tier}</h2>
          <p className="mono" style={{ fontWeight: 700, marginTop: 8 }}>{roast.total_daily} / day</p>
          <div style={{ display: "grid", gap: 10, marginTop: 22 }}>
            <button className="btn ink" onClick={share}>Share my shame 📤</button>
            {shareId && (
              <a className="btn ghost sm" href={cardUrl} download="brain-rot-score.png">Download card</a>
            )}
            <button className="btn ghost sm" onClick={reset}>Roast another</button>
          </div>
        </aside>

        <div style={{ display: "grid", gap: 18 }}>
          <div className="card headline-card"><span className="eyebrow" style={{ color: "var(--lime)" }}>The verdict</span><br /><br /><q>{roast.headline}</q></div>

          {roast.roasts.map((l, i) => (
            <div key={i} className="card roast-line" style={{ animationDelay: `${0.15 * i}s` }}>
              <span className="n" style={{ background: ["var(--lime)", "var(--yellow)", "var(--sky)", "var(--pink)", "var(--orange)"][i % 5] }}>{i + 1}</span>
              <span>{l}</span>
            </div>
          ))}

          {roast.top_apps.length > 0 && (
            <div className="card app-table">
              <div className="eyebrow" style={{ padding: "14px 24px 4px" }}>Top offenders</div>
              {roast.top_apps.map((a) => (
                <div key={a.name} className="app-row">
                  <b>{a.name}</b>
                  <span className="t">{a.time}</span>
                  <small>{a.burn}</small>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 18 }}>
            <div className="card" style={{ padding: 24, background: "var(--yellow)" }}>
              <span className="eyebrow">Per year that&apos;s</span>
              <p className="display" style={{ fontSize: 26, marginTop: 8, lineHeight: 1.05 }}>{roast.equivalent}</p>
            </div>
            <div className="card" style={{ padding: 24, background: "var(--mint)" }}>
              <span className="eyebrow">Prescription</span>
              <p style={{ fontWeight: 600, marginTop: 8, lineHeight: 1.45 }}>{roast.prescription}</p>
            </div>
          </div>

          {!autopsy && (
            <div className="card paywall">
              <span className="chip" style={{ color: "var(--ink)", background: "var(--lime)" }}>🧠 Full Psychological Autopsy</span>
              <h3 className="display">That was the roast. <br />Want the diagnosis?</h3>
              <p style={{ fontWeight: 500, lineHeight: 1.5, maxWidth: 560 }}>Find out <i>why</i> you scroll: your archetype, dopamine map, avoidance pattern, personal triggers and a 7-day plan built from your actual apps.</p>
              <div className="blur-list" aria-hidden>
                <div>Archetype: The ████████ ██████████</div>
                <div>Cause of death: ███ ██ █ ████████ █████</div>
                <div>Trigger #1: ██████ ██ ███ ████ → fix: █████ ███</div>
              </div>
              <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <button className="btn" onClick={unlock} disabled={paying}>
                  {paying ? "Dissecting…" : `Unlock for ${currency === "INR" ? "₹49" : "$1.99"} →`}
                </button>
                <button className="chip" onClick={() => setCurrency(currency === "INR" ? "USD" : "INR")} style={{ color: "var(--ink)" }}>
                  Pay in {currency === "INR" ? "USD" : "INR"}
                </button>
              </div>
              {err && <div className="err">{err}</div>}
            </div>
          )}

          {autopsy && <AutopsyView a={autopsy} />}
        </div>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function AutopsyView({ a }: { a: Autopsy }) {
  return (
    <div id="autopsy" style={{ display: "grid", gap: 18 }}>
      <div className="card" style={{ padding: 32, background: "var(--violet)", color: "#fff" }}>
        <span className="eyebrow">Your archetype</span>
        <h3 className="display" style={{ fontSize: "clamp(40px,5vw,64px)", margin: "10px 0" }}>{a.archetype}</h3>
        <p style={{ fontWeight: 500, lineHeight: 1.55, fontSize: 18 }}>{a.archetype_desc}</p>
      </div>
      {a.sections.map((s, i) => (
        <div key={i} className="card autopsy-sec" style={{ background: i % 2 ? "#fff" : "var(--paper-2)" }}>
          <h4>{s.title}</h4>
          <p>{s.body}</p>
        </div>
      ))}
      <div className="card autopsy-sec">
        <h4>Your triggers → fixes</h4>
        <div style={{ display: "grid", gap: 12, marginTop: 8 }}>
          {a.triggers.map((t, i) => (
            <div key={i} style={{ display: "grid", gap: 4, padding: 14, border: "2.5px solid var(--ink)", borderRadius: 16, background: "var(--lime)" }}>
              <b>⚡ {t.trigger}</b>
              <span style={{ fontWeight: 500 }}>→ {t.fix}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card autopsy-sec">
        <h4>7-day detox plan</h4>
        <ul className="plan-days">{a.seven_day_plan.map((d, i) => <li key={i}>{d}</li>)}</ul>
      </div>
      <div className="card autopsy-sec" style={{ background: "var(--yellow)" }}>
        <h4>Time you get back</h4>
        <p>{a.reclaimed}</p>
      </div>
      <div className="card headline-card"><q>{a.final_verdict}</q></div>
    </div>
  );
}
