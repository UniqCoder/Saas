"use client";
import { FREE_BETA } from "@/lib/release";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Autopsy, Vibe } from "@/lib/schema";
import { VIBES } from "@/lib/schema";
import { preloadOcr, readScreenshot } from "@/lib/ocr";
import { parseScreenTime, type Parsed } from "@/lib/parse";
import { buildRoast, encodeShare, fromShare, toShare, type Roast, type Share } from "@/lib/roastEngine";
import { fetchAiRoast, type AiResult } from "@/lib/aiRoast";
import { API } from "@/lib/api";
import { openCheckout, post, track, type CheckoutOrder } from "@/lib/clientApi";
import { newReceipt, reportLink, saveReceipt, type Receipt } from "@/lib/purchases";
import { downloadCard, renderCard } from "@/lib/card";
import { scoreColor, scoreLabel } from "@/lib/rank";
import { ScoreDial } from "./ScoreDial";
import { ReviewApps } from "./ReviewApps";

type Phase = "pick" | "loading" | "review" | "result";
const LOADING = [
  "Reading your crimes (on your phone, not our servers)…",
  "Counting your pickups. Oh no.",
  "Calculating hours lost to Reels…",
  "Consulting Sharma ji…",
  "Sharpening the roast…",
  "Measuring brain rot levels…",
];

export function RoastApp() {
  const [phase, setPhase] = useState<Phase>("pick");
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<string | null>(null);
  const [vibe, setVibe] = useState<Vibe>("savage");
  const [over, setOver] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [draft, setDraft] = useState<{ p: Parsed; failed: boolean } | null>(null);
  const [seed, setSeed] = useState(1);
  const [progress, setProgress] = useState(0);
  const [msg, setMsg] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [autopsy, setAutopsy] = useState<Autopsy | null>(null);
  const [purchase, setPurchase] = useState<Receipt | null>(null);
  const [paying, setPaying] = useState(false);
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [cardUrl, setCardUrl] = useState<string | null>(null);
  useEffect(() => {
    if (autopsy) document.getElementById("autopsy")?.scrollIntoView({ behavior: "smooth" });
  }, [autopsy]);
  // AI roasts (Claude Haiku via the Worker), cached per vibe + re-roast seed. "fail" → template engine.
  const [ai, setAi] = useState<Record<string, AiResult | "loading" | "fail">>({});
  const aiOff = useRef(FREE_BETA);
  const input = useRef<HTMLInputElement>(null);
  const aiKey = `${vibe}:${seed}`;
  const aiCur = ai[aiKey];
  const aiOk = aiCur && aiCur !== "loading" && aiCur !== "fail" ? aiCur : null;

  // Template roast = score/stats/offenders always, and the full fallback if the AI is off or fails
  const base: Roast | null = useMemo(() => (parsed ? buildRoast(parsed, vibe, seed) : null), [parsed, vibe, seed]);
  const roast: Roast | null = useMemo(
    () => (base && aiOk ? { ...base, headline: aiOk.roast.headline, tier: aiOk.roast.tier, roasts: aiOk.roast.roasts } : base),
    [base, aiOk],
  );
  const share: Share | null = useMemo(() => {
    if (!parsed) return null;
    const sh = toShare(parsed, vibe, seed);
    if (aiOk?.sig) sh.x = [aiOk.roast.headline, aiOk.roast.tier, aiOk.sig];
    return sh;
  }, [parsed, vibe, seed, aiOk]);
  // Card = what the share link rebuilds, so the image and the link always match
  const canon: Roast | null = useMemo(() => {
    if (!share || !roast) return null;
    const f = fromShare(share);
    if (!f) return null;
    const c = buildRoast(f.parsed, f.vibe, f.seed);
    const withAi = share.x ? { ...c, headline: share.x[0], tier: share.x[1] } : c;
    return { ...withAi, topApps: c.topApps.length ? c.topApps : roast.topApps.slice(0, 3) };
  }, [share, roast, aiOk]);

  useEffect(() => {
    if (FREE_BETA || phase !== "result" || !parsed || !base || ai[aiKey]) return;
    if (aiOff.current) return setAi((m) => ({ ...m, [aiKey]: "fail" }));
    setAi((m) => ({ ...m, [aiKey]: "loading" }));
    // everything this user has already seen for this data → the model must not repeat it
    const avoid = Object.values(ai).flatMap((v) => (v && v !== "loading" && v !== "fail" ? [v.roast.headline, ...v.roast.roasts] : []));
    fetchAiRoast(parsed, vibe, base.score, avoid, toShare(parsed, vibe, seed))
      .then((r) => setAi((m) => ({ ...m, [aiKey]: r })))
      .catch((e: Error & { off?: boolean }) => {
        if (e.off) aiOff.current = true;
        setAi((m) => ({ ...m, [aiKey]: "fail" }));
      });
  }, [phase, parsed, base, aiKey, ai, vibe, seed]);
  const cooking = !FREE_BETA && (aiCur === "loading" || (phase === "result" && aiCur === undefined && !aiOff.current));

  useEffect(() => {
    preloadOcr();
    // wake a sleeping backend (Render free tier) while the user picks a screenshot
    if (!FREE_BETA && API) fetch(`${API}/api/health`).catch(() => {});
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
  useEffect(() => {
    if (!canon || cooking) return;
    let url: string | null = null;
    let live = true;
    renderCard(canon, location.host).then((b) => {
      if (!live) return;
      url = URL.createObjectURL(b);
      setCardUrl(url);
    });
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [canon, cooking]);

  function onFile(f?: File | null) {
    setErr(null);
    if (!f) return;
    if (!/^image\//.test(f.type)) return setErr("That's not an image. Even your uploads are confused.");
    if (f.size > 25 * 1024 * 1024) return setErr("Max 25MB. What did you screenshot, a movie?");
    track("upload");
    setFile(f);
    setImg((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(f);
    });
  }

  async function doRoast() {
    if (!file) return;
    setPhase("loading");
    setProgress(0);
    setErr(null);
    try {
      const text = await readScreenshot(file, setProgress);
      const p = parseScreenTime(text);
      if (location.search.includes("debug")) console.log("OCR_TEXT", JSON.stringify(text), "PARSED", JSON.stringify(p));
      const failed = p.totalMinutes < 1 || (p.apps.length === 0 && p.totalMinutes < 5);
      setDraft({ p, failed });
      track(failed ? "ocr_error" : "review");
      setPhase("review");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setErr((e as Error).message || "Couldn't read that screenshot. Try again.");
      track("ocr_error");
      setPhase("pick");
    }
  }

  const shareUrl = share ? `${location.origin}${FREE_BETA ? "/r/" : "/r"}#${encodeShare(share)}` : "";

  async function doShare() {
    if (!canon || !cardUrl) return;
    const text = `My Brain Rot Score is ${canon.score}/100 💀 "${canon.headline}" Beat that:`;
    try {
      const blob = await (await fetch(cardUrl)).blob();
      const f = new File([blob], "brain-rot-score.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [f] })) {
        await navigator.share({ files: [f], text, url: shareUrl });
        track("share");
        return;
      }
      if (navigator.share) {
        await navigator.share({ text, url: shareUrl });
        track("share");
        return;
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
    await navigator.clipboard.writeText(`${text} ${shareUrl}`);
    track("share");
    setToast("Link copied. Go ruin your group chat.");
  }

  async function unlock() {
    if (FREE_BETA || !parsed) return;
    setPaying(true);
    setErr(null);
    const data = {
      total_minutes: parsed.totalMinutes,
      pickups: parsed.pickups,
      notifications: parsed.notifications,
      apps: parsed.apps.slice(0, 10).map((a) => ({ name: a.name.slice(0, 40), minutes: a.minutes })),
    };
    try {
      let receipt = purchase ?? newReceipt();
      if (!purchase) {
        saveReceipt(receipt);
        setPurchase(receipt);
        track("checkout");
      }
      if (receipt.order) {
        try {
          const result = await post<{ autopsy?: Autopsy }>("autopsy", { recovery: receipt.recovery });
          if (!result.autopsy) throw new Error("Your report is processing. Open Saved reports to check again.");
          setAutopsy(result.autopsy);
          return;
        } catch (error) {
          if ((error as { status?: number }).status !== 402) throw error;
        }
      }
      const order = receipt.order ?? await post<CheckoutOrder & { demo?: true }>("checkout", { currency, vibe, data, recovery: receipt.recovery });
      if ("demo" in order && order.demo) {
        const result = await post<{ autopsy: Autopsy }>("autopsy", { vibe, data });
        setAutopsy(result.autopsy);
        return;
      }
      receipt = { ...receipt, order };
      saveReceipt(receipt);
      setPurchase(receipt);
      if (await openCheckout({ key: order.keyId, order_id: order.orderId, amount: order.amount, currency: order.currency, name: "Roast My Screen Time" })) {
        const result = await post<{ autopsy?: Autopsy }>("autopsy", { recovery: receipt.recovery });
        if (!result.autopsy) throw new Error("Your report is processing. Open Saved reports to check again.");
        setAutopsy(result.autopsy);
      }
    } catch (error) {
      track("report_error");
      setErr((error as Error).message);
    } finally {
      setPaying(false);
    }
  }

  function confirmApps(p: Parsed) {
    track("roast");
    setParsed(p);
    setAi({});
    setCardUrl(null);
    setSeed((Math.random() * 2 ** 31) >>> 0);
    setPurchase(null);
    setAutopsy(null);
    setPhase("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reset() {
    setPhase("pick");
    setFile(null);
    setImg(null);
    setParsed(null);
    setPurchase(null);
    setAutopsy(null);
    setCardUrl(null);
  }

  /* ---------------- PICK ---------------- */
  if (phase === "pick")
    return (
      <div style={{ maxWidth: 900, marginInline: "auto" }}>
        <span className="eyebrow">Step 1 of 2</span>
        <h1 className="display app-title">Drop the evidence.</h1>
        {!FREE_BETA && <a href="/reports" className="chip">Saved reports</a>}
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
              <p style={{ marginTop: 8, fontWeight: 500 }}>Read on your phone · never uploaded · roasted in ~10s</p>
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
          <button className="btn pink" disabled={!file} onClick={doRoast} style={{ fontSize: 22, padding: "18px 34px" }}>
            Roast me 🔥
          </button>
          {img && <button className="btn ghost sm" onClick={() => { setImg(null); setFile(null); }}>Change screenshot</button>}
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
        <div className="bar" style={{ maxWidth: 420, margin: "22px auto 0", height: 16 }}><i style={{ width: `${Math.round(progress * 100)}%`, background: "var(--pink)", transition: "width .3s" }} /></div>
        <p style={{ marginTop: 12, fontWeight: 600 }}>Don&apos;t open Instagram while you wait. We&apos;ll know.</p>
      </div>
    );

  /* ---------------- REVIEW ---------------- */
  if (phase === "review" && draft)
    return <ReviewApps key={JSON.stringify(draft.p)} initial={draft.p} failed={draft.failed} onConfirm={confirmApps} onReupload={reset} />;

  /* ---------------- RESULT ---------------- */
  if (!roast) return null;
  return (
    <div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18, alignItems: "center" }}>
        <span className="eyebrow" style={{ marginRight: 6 }}>Switch roaster:</span>
        {(Object.keys(VIBES) as Vibe[]).map((k) => (
          <button key={k} className="chip" aria-pressed={vibe === k} onClick={() => setVibe(k)} style={{ background: vibe === k ? "var(--yellow)" : "#fff" }}>
            {VIBES[k].emoji} {VIBES[k].label}
          </button>
        ))}
        <button className="chip" disabled={cooking} onClick={() => setSeed((x) => (x * 1103515245 + 12345) >>> 0)} style={{ background: "var(--lime)" }}>🎲 Re-roast</button>
        <button className="chip" onClick={() => { if (parsed) { setDraft({ p: parsed, failed: false }); setPhase("review"); } }}>✏️ Fix apps</button>
      </div>
      <div className="result-grid">
        <aside className="card score-card" style={{ background: scoreColor(roast.score) }}>
          <span className="eyebrow">Brain rot score</span>
          <ScoreDial score={roast.score} />
          <span className="chip" style={{ background: "var(--ink)", color: "var(--paper)" }}>{scoreLabel(roast.score)}</span>
          <h2 className="display" style={{ fontSize: 40, marginTop: 16 }}>{roast.tier}</h2>
          <p className="mono" style={{ fontWeight: 700, marginTop: 8 }}>{roast.totalDaily} / day</p>
          <div style={{ display: "grid", gap: 10, marginTop: 22 }}>
            <button className="btn ink" onClick={doShare} disabled={!cardUrl || cooking}>Share my shame 📤</button>
            {cardUrl && !cooking && (
              <a className="btn ghost sm" href={cardUrl} download="brain-rot-score.png">Download card</a>
            )}
            {canon && <button className="chip" disabled={cooking} onClick={async () => {
              try {
                downloadCard(await renderCard(canon, location.host, "story"), "brain-rot-story.png");
                track("share");
              } catch {
                setToast("Could not download the story card. Try again.");
              }
            }}>Download story card</button>}
            {share && <a className="chip" href={(FREE_BETA ? "/community/#roast=" : "/community#roast=") + encodeURIComponent(shareUrl)}>{FREE_BETA ? "Compare with a friend" : "Compare or join a board"}</a>}
            {!FREE_BETA && parsed && <a className="chip" href={"/club#score=" + roast.score + "&minutes=" + parsed.totalMinutes}>Save weekly check-in</a>}
            <button className="btn ghost sm" onClick={reset}>Roast another</button>
          </div>
        </aside>

        <div style={{ display: "grid", gap: 18 }}>
          <div className="card headline-card">
            <span className="eyebrow" style={{ color: "var(--lime)" }}>The verdict</span><br /><br />
            {cooking ? <span className="cooking">Writing your roast<i>.</i><i>.</i><i>.</i></span> : <q>{roast.headline}</q>}
          </div>

          <div className="stat-strip">
            {roast.stats.map((st, i) => (
              <div key={st.label} className="card stat" style={{ background: ["var(--lime)", "var(--yellow)", "var(--sky)", "#fff", "var(--orange)"][i % 5] }}>
                <b>{st.value}</b>
                <span>{st.label}</span>
              </div>
            ))}
          </div>

          {cooking && [0, 1, 2, 3, 4].map((i) => <div key={`sk${i}`} className="card roast-line skeleton" style={{ animationDelay: `${0.1 * i}s` }}><span className="n">{i + 1}</span><span /></div>)}
          {!cooking && roast.roasts.map((l, i) => (
            <div key={`${seed}-${vibe}-${i}-${aiOk ? "ai" : "t"}`} className="card roast-line" style={{ animationDelay: `${0.12 * i}s` }}>
              <span className="n" style={{ background: ["var(--lime)", "var(--yellow)", "var(--sky)", "var(--pink)", "var(--orange)"][i % 5] }}>{i + 1}</span>
              <span>{l}</span>
            </div>
          ))}

          {roast.topApps.length > 0 && (
            <div className="card app-table">
              <div className="eyebrow" style={{ padding: "14px 24px 4px" }}>Top offenders</div>
              {roast.topApps.map((a) => (
                <div key={a.name} className="app-row">
                  <b>{a.name}</b>
                  <span className="t">{a.time}</span>
                  <small>{a.burn}</small>
                </div>
              ))}
            </div>
          )}

          {aiOk && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 18 }}>
              <div className="card" style={{ padding: 24, background: "var(--sky)" }}>
                <span className="eyebrow">Next week&apos;s dare</span>
                <p className="display" style={{ fontSize: 24, marginTop: 8, lineHeight: 1.1 }}>{aiOk.roast.challenge}</p>
              </div>
              <button className="card callout" onClick={doShare} disabled={!cardUrl}>
                <span className="eyebrow">Tag them</span>
                <p style={{ fontWeight: 700, fontSize: 19, marginTop: 8, lineHeight: 1.35 }}>{aiOk.roast.callout} 📤</p>
              </button>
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

          {!FREE_BETA && !autopsy && (
            <div className="card paywall">
              <span className="chip" style={{ color: "var(--ink)", background: "var(--lime)" }}>🧠 Full Psychological Autopsy</span>
              <h3 className="display">That was the roast. <br />Want the diagnosis?</h3>
              {aiOk && <p className="teaser">{aiOk.roast.teaser}</p>}
              <p style={{ fontWeight: 500, lineHeight: 1.5, maxWidth: 560 }}>Find out <i>why</i> you scroll: your archetype, dopamine map, avoidance pattern, personal triggers and a 7-day plan built from your actual apps.</p>
              <div className="blur-list" aria-hidden>
                <div>Archetype: The ████████ ██████████</div>
                <div>Cause of death: ███ ██ █ ████████ █████</div>
                <div>Trigger #1: ██████ ██ ███ ████ → fix: █████ ███</div>
              </div>
              <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <button className="btn" onClick={unlock} disabled={paying}>
                  {paying ? "Dissecting…" : purchase?.order ? "Resume this purchase" : `Unlock for ${currency === "INR" ? "₹49" : "$1.99"} →`}
                </button>
                <button className="chip" onClick={() => setCurrency(currency === "INR" ? "USD" : "INR")} style={{ color: "var(--ink)" }}>
                  Pay in {currency === "INR" ? "USD" : "INR"}
                </button>
              </div>
              {purchase && <a className="chip" href={reportLink(purchase)}>Open recovery link</a>}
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

export function AutopsyView({ a }: { a: Autopsy }) {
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
