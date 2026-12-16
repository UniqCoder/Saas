"use client";
import { useEffect, useState } from "react";
import { post } from "@/lib/clientApi";

const SESSION = "roast-club-session";
const DRAFT = "roast-club-checkin";
type CheckIn = { score: number; minutes: number };
type Dashboard = {
  membership: { active: boolean; pending: boolean; renewing: boolean; checkout?: string; customer?: string };
  provider?: "razorpay" | "stripe";
  history: Array<CheckIn & { date: string }>;
  reminders: boolean;
  inr: boolean;
  usd: boolean;
};

function streak(history: Dashboard["history"]) {
  const today = new Date();
  const sunday = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - today.getUTCDay()));
  const week = 7 * 86400000;
  if (history[0]?.date !== sunday.toISOString().slice(0, 10)) sunday.setTime(sunday.getTime() - week);
  let count = 0;
  for (const entry of history) {
    if (entry.date !== new Date(sunday.getTime() - count * week).toISOString().slice(0, 10)) break;
    count++;
  }
  return count;
}

export function Club() {
  const [session, setSession] = useState("");
  const [address, setAddress] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [dashboard, setDashboard] = useState<Dashboard>();
  const [checkIn, setCheckIn] = useState<CheckIn>();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    const key = localStorage.getItem(SESSION);
    if (key) {
      setSession(key);
      void run(() => refresh(key));
    }
    const params = new URLSearchParams(location.hash.slice(1) || sessionStorage.getItem(DRAFT) || "");
    if (!params.has("score") || !params.has("minutes")) return;
    const score = Number(params.get("score"));
    const minutes = Number(params.get("minutes"));
    if (Number.isInteger(score) && score >= 0 && score <= 100 && Number.isInteger(minutes) && minutes >= 1 && minutes <= 1440) {
      sessionStorage.setItem(DRAFT, params.toString());
      setCheckIn({ score, minutes });
    }
  }, []);

  async function refresh(key = session) {
    try {
      setDashboard(await post<Dashboard>("club-dashboard", { session: key }));
    } catch (error) {
      if ((error as { status?: number }).status === 401) clearSession();
      throw error;
    }
  }

  function clearSession() {
    localStorage.removeItem(SESSION);
    setSession("");
    setDashboard(undefined);
    setSent(false);
    setCode("");
  }

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setStatus("");
    try { await fn(); }
    catch (error) { setStatus((error as Error).message); }
    finally { setBusy(false); }
  }

  async function signIn() {
    if (!sent) {
      await post("club-code", { email: address });
      setSent(true);
      setStatus("Check your inbox for a six-digit code.");
      return;
    }
    const result = await post<{ session: string }>("club-signin", { email: address, code });
    localStorage.setItem(SESSION, result.session);
    setSession(result.session);
    await refresh(result.session);
  }

  async function subscribe(provider: "razorpay" | "stripe") {
    const result = await post<{ url: string }>("club-subscribe", { session, provider });
    location.assign(result.url);
  }

  const weeks = dashboard?.history ?? [];
  const change = weeks.length >= 2 ? weeks[0].score - weeks[1].score : null;

  return <>
    <h1 className="display app-title">Weekly Roast Club</h1>
    <p>Save a new roast each week, track your score and daily screen time, and get an optional Sunday email reminder.</p>
    {!session && <form className="card" style={{ padding: 22, marginBlock: 20 }} onSubmit={(e) => { e.preventDefault(); void run(signIn); }}>
      <label>Email <input className="chip" type="email" autoComplete="email" required value={address} onChange={(e) => { setAddress(e.target.value); setSent(false); }} /></label>{" "}
      {sent && <label>Code <input className="chip" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required value={code} onChange={(e) => setCode(e.target.value)} /></label>}{" "}
      <button className="btn ink" disabled={busy}>{sent ? "Sign in" : "Send sign-in code"}</button>{" "}
      {sent && <button className="chip" type="button" disabled={busy} onClick={() => { setSent(false); setCode(""); }}>Request a new code</button>}
    </form>}
    {session && <div style={{ marginBlock: 16 }}>
      <button className="chip" disabled={busy} onClick={() => run(() => refresh())}>Refresh</button>{" "}
      <button className="chip" disabled={busy} onClick={() => run(async () => {
        await post("club-signout", { session });
        clearSession();
      })}>Sign out</button>
    </div>}
    {dashboard && <>
      <section className="card" style={{ padding: 22, marginBlock: 20 }}>
        <h2 className="display">Membership</h2>
        <p>{dashboard.membership.active
          ? (dashboard.membership.renewing ? "Active" : "Active until the end of your billing period")
          : dashboard.membership.pending ? "Payment pending or subscription paused" : "Choose a monthly plan"}</p>
        {!dashboard.membership.active && !dashboard.membership.pending && <>
          {dashboard.inr && <button className="btn pink" disabled={busy} onClick={() => run(() => subscribe("razorpay"))}>₹99/month</button>}{" "}
          {dashboard.usd && <button className="btn ink" disabled={busy} onClick={() => run(() => subscribe("stripe"))}>$3.99/month</button>}
          {!dashboard.inr && !dashboard.usd && <p>Subscription checkout is unavailable.</p>}
        </>}
        {dashboard.membership.pending && dashboard.membership.checkout && <a className="btn ink" href={dashboard.membership.checkout}>Resume checkout</a>}
        {dashboard.provider === "stripe" && dashboard.membership.customer && <button className="chip" disabled={busy} onClick={() => run(async () => {
          const { url } = await post<{ url: string }>("club-manage", { session });
          location.assign(url);
        })}>Manage billing</button>}
        {dashboard.provider === "razorpay" && dashboard.membership.renewing && <button className="chip" disabled={busy} onClick={() => {
          if (!confirmCancel) { setConfirmCancel(true); return; }
          void run(async () => {
            await post("club-manage", { session });
            setConfirmCancel(false);
            await refresh();
            setStatus("Renewal cancellation scheduled.");
          });
        }}>{confirmCancel ? "Confirm end-of-period cancellation" : "Turn off renewal"}</button>}
      </section>
      {dashboard.membership.active && <section className="card" style={{ padding: 22, marginBlock: 20 }}>
        <h2 className="display">This week&apos;s check-in</h2>
        {checkIn ? <>
          <p>{checkIn.score}/100 · {checkIn.minutes} minutes/day. Saving again updates this week&apos;s score.</p>
          <button className="btn pink" disabled={busy} onClick={() => run(async () => {
            await post("club-checkin", { session, ...checkIn });
            sessionStorage.removeItem(DRAFT);
            history.replaceState(null, "", location.pathname);
            setCheckIn(undefined);
            await refresh();
            setStatus("This week’s score is saved.");
          })}>Save this week&apos;s score</button>{" "}
        </> : <a className="btn pink" href="/roast">Get a new roast</a>}
        <label style={{ display: "block", marginTop: 16 }}><input type="checkbox" checked={dashboard.reminders} disabled={busy} onChange={(e) => {
          const enabled = e.target.checked;
          void run(async () => { await post("club-reminder", { session, enabled }); await refresh(); });
        }} /> Email me on Sundays</label>
      </section>}
      {weeks.length > 0 && <section className="card" style={{ padding: 22, marginBlock: 20 }}>
        <h2 className="display">Progress</h2>
        <p>{streak(weeks)}-week streak{change !== null && (change === 0 ? " · Score unchanged since your last check-in" : " · Score " + (change < 0 ? "down " : "up ") + Math.abs(change) + " points since your last check-in")}</p>
        <table style={{ width: "100%", textAlign: "left" }}>
          <thead><tr><th>Week starting</th><th>Score</th><th>Minutes/day</th></tr></thead>
          <tbody>{weeks.map((week) => <tr key={week.date}><td>{week.date}</td><td><meter min={0} max={100} value={week.score} aria-label={"Score for " + week.date} /> {week.score}/100</td><td>{week.minutes}</td></tr>)}</tbody>
        </table>
      </section>}
    </>}
    {busy && <p role="status">Working…</p>}
    {status && <p role="status">{status}</p>}
  </>;
}
