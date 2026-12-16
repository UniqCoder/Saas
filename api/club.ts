import { z } from "zod";
import { json, paymentsOn, razorpay, type RazorpayEnv } from "./http";
import { digest, token, type Redis } from "./store";
import { utcWeek } from "./community";

export interface ClubEnv extends RazorpayEnv {
  APP_SECRET?: string;
  SITE_URL?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  RAZORPAY_CLUB_PLAN_ID?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_CLUB_PRICE_ID?: string;
  CLUB_CRON_SECRET?: string;
}

type Provider = "razorpay" | "stripe";
type Billing = { provider: Provider; id: string };
type Membership = { active: boolean; pending: boolean; renewing: boolean; checkout?: string; customer?: string };
type WeeklyScore = { score: number; minutes: number };
const sessionTime = 30 * 86400;
const reminders = "club:reminders";
const Email = z.string().trim().toLowerCase().max(254).pipe(z.email());
const Session = z.object({ session: z.string().regex(/^[a-f0-9]{64}$/) });
const CheckIn = z.object({ score: z.number().int().min(0).max(100), minutes: z.number().int().min(1).max(1440) });

function clubUrl(env: ClubEnv) {
  return env.SITE_URL ? new URL("/club", env.SITE_URL).toString() : "";
}

async function email(env: ClubEnv, to: string, subject: string, text: string, idempotencyKey?: string) {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) throw new Error("Email is unavailable");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: "Bearer " + env.RESEND_API_KEY,
      "content-type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: JSON.stringify({ from: env.EMAIL_FROM, to: [to], subject, text }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error("Email delivery failed");
}

async function requestCode(raw: unknown, redis: Redis, env: ClubEnv) {
  const input = z.object({ email: Email }).safeParse(raw);
  if (!input.success) return json({ error: "Enter a valid email address." }, 400);
  if (!env.APP_SECRET || !env.RESEND_API_KEY || !env.EMAIL_FROM) return json({ error: "Email sign-in is unavailable." }, 503);
  const address = input.data.email;
  const id = await digest(address);
  const lock = "club:otp-throttle:" + id;
  const owner = token();
  if (!(await redis.takeLock(lock, owner, 60))) return json({ error: "Wait a minute before requesting another code." }, 429);
  const value = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
  const code = String(value).padStart(6, "0");
  const hash = await digest(env.APP_SECRET + ":" + id + ":" + code);
  try {
    await redis.command("EVAL", "redis.call('SET', KEYS[1], ARGV[1], 'EX', 600); redis.call('DEL', KEYS[2]); return 1", 2, "club:otp:{" + id + "}", "club:otp-attempts:{" + id + "}", hash);
    await email(env, address, "Your Weekly Roast Club sign-in code", "Your sign-in code is " + code + ". It expires in 10 minutes.");
    return json({ ok: true });
  } catch (error) {
    await redis.releaseLock(lock, owner).catch(() => {});
    throw error;
  }
}

async function verifyCode(raw: unknown, redis: Redis, env: ClubEnv) {
  const input = z.object({ email: Email, code: z.string().regex(/^\d{6}$/) }).safeParse(raw);
  if (!input.success) return json({ error: "Enter your email and six-digit code." }, 400);
  if (!env.APP_SECRET) return json({ error: "Email sign-in is unavailable." }, 503);
  const address = input.data.email;
  const id = await digest(address);
  const hash = await digest(env.APP_SECRET + ":" + id + ":" + input.data.code);
  const accepted = await redis.command<number>("EVAL", [
    "local value = redis.call('GET', KEYS[1]); if not value then return 0 end",
    "local attempts = redis.call('INCR', KEYS[2]); if attempts == 1 then redis.call('EXPIRE', KEYS[2], 600) end",
    "if attempts > 5 or value ~= ARGV[1] then return 0 end",
    "redis.call('DEL', KEYS[1], KEYS[2]); return 1",
  ].join("\n"), 2, "club:otp:{" + id + "}", "club:otp-attempts:{" + id + "}", hash);
  if (!accepted) return json({ error: "That code is invalid or expired. Request a new code if needed." }, 401);
  const session = token();
  await redis.command("SET", "club:email:" + id, JSON.stringify(address));
  await redis.set("club:session:" + await digest(session), id, sessionTime);
  return json({ session });
}

function stripe(env: ClubEnv, path: string, params?: Record<string, string>, idempotencyKey?: string) {
  if (!env.STRIPE_SECRET_KEY) throw new Error("Stripe is unavailable");
  return fetch("https://api.stripe.com/v1/" + path, {
    method: params ? "POST" : "GET",
    headers: {
      authorization: "Bearer " + env.STRIPE_SECRET_KEY,
      "content-type": "application/x-www-form-urlencoded",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: params ? new URLSearchParams(params) : undefined,
    signal: AbortSignal.timeout(10000),
  });
}

async function membership(env: ClubEnv, billing: Billing | null): Promise<Membership> {
  const none = { active: false, pending: false, renewing: false };
  if (!billing) return none;
  if (billing.provider === "razorpay") {
    const res = await razorpay(env, "subscriptions/" + encodeURIComponent(billing.id));
    if (!res.ok) throw new Error("Billing status unavailable");
    const sub = await res.json() as { status: string; short_url?: string; current_end?: number; has_scheduled_changes?: boolean };
    const active = sub.status === "active" && (sub.current_end ?? 0) > Date.now() / 1000;
    const pending = ["created", "authenticated", "pending", "halted", "paused"].includes(sub.status);
    return { active, pending, renewing: active && !sub.has_scheduled_changes, checkout: sub.status === "created" ? sub.short_url : undefined };
  }
  const checkout = await stripe(env, "checkout/sessions/" + encodeURIComponent(billing.id) + "?expand%5B%5D=subscription");
  if (!checkout.ok) throw new Error("Billing status unavailable");
  const value = await checkout.json() as {
    status: string; url?: string; customer?: string;
    subscription?: { status: string; cancel_at_period_end?: boolean; cancel_at?: number | null };
  };
  if (!value.subscription) return { ...none, pending: value.status === "open", checkout: value.url };
  const active = ["active", "trialing"].includes(value.subscription.status);
  return { active, pending: ["incomplete", "past_due", "unpaid", "paused"].includes(value.subscription.status), renewing: active && !value.subscription.cancel_at_period_end && !value.subscription.cancel_at, customer: value.customer };
}

async function startBilling(env: ClubEnv, redis: Redis, id: string, raw: unknown) {
  const option = z.object({ provider: z.enum(["razorpay", "stripe"]) }).safeParse(raw);
  if (!option.success) return json({ error: "Choose a billing provider." }, 400);
  const key = "club:billing:" + id;
  const owner = token();
  if (!(await redis.takeLock(key + ":lock", owner, 30))) return json({ error: "Checkout is already opening." }, 409);
  try {
    const previous = await redis.get<Billing>(key);
    const status = await membership(env, previous);
    if (status.active) return json({ error: "You already have a membership." }, 409);
    if (status.pending) return status.checkout ? json({ url: status.checkout }) : json({ error: "Your provider is processing your existing subscription." }, 409);
    const provider = option.data.provider;
    let subscription: Billing;
    let url: string;
    if (provider === "razorpay") {
      if (!paymentsOn(env) || !env.RAZORPAY_CLUB_PLAN_ID) return json({ error: "INR memberships are unavailable." }, 503);
      const res = await razorpay(env, "subscriptions", { plan_id: env.RAZORPAY_CLUB_PLAN_ID, total_count: 120, quantity: 1, customer_notify: 1, expire_by: Math.floor(Date.now() / 1000) + 20 * 60 });
      if (!res.ok) throw new Error("Razorpay checkout unavailable");
      const value = await res.json() as { id: string; short_url: string };
      subscription = { provider, id: value.id };
      url = value.short_url;
    } else {
      if (!env.STRIPE_SECRET_KEY || !env.STRIPE_CLUB_PRICE_ID || !clubUrl(env)) return json({ error: "USD memberships are unavailable." }, 503);
      const address = await redis.get<string>("club:email:" + id);
      if (!address) return json({ error: "Sign in again." }, 401);
      const res = await stripe(env, "checkout/sessions", {
        mode: "subscription", customer_email: address, "line_items[0][price]": env.STRIPE_CLUB_PRICE_ID,
        "line_items[0][quantity]": "1", success_url: clubUrl(env), cancel_url: clubUrl(env),
      }, "club-checkout-" + id + "-" + (previous?.id ?? "new") + "-" + Math.floor(Date.now() / 1800000));
      if (!res.ok) throw new Error("Stripe checkout unavailable");
      const value = await res.json() as { id: string; url: string };
      subscription = { provider, id: value.id };
      url = value.url;
    }
    if (!url) throw new Error("Billing provider did not return a checkout link");
    await redis.command("SET", key, JSON.stringify(subscription));
    return json({ url });
  } finally {
    await redis.releaseLock(key + ":lock", owner).catch(() => {});
  }
}

async function manageBilling(env: ClubEnv, billing: Billing | null) {
  if (!billing) return json({ error: "No subscription found." }, 404);
  if (billing.provider === "stripe") {
    const status = await membership(env, billing);
    if (!status.customer || !clubUrl(env)) return json({ error: "Your billing account is unavailable." }, 409);
    const res = await stripe(env, "billing_portal/sessions", { customer: status.customer, return_url: clubUrl(env) });
    return res.ok ? json(await res.json()) : json({ error: "Billing portal unavailable." }, 502);
  }
  const status = await membership(env, billing);
  if (!status.renewing) return json({ ok: true });
  const res = await razorpay(env, "subscriptions/" + encodeURIComponent(billing.id) + "/cancel", { cancel_at_cycle_end: true });
  return res.ok ? json({ ok: true }) : json({ error: "Cancellation could not be scheduled. Try again." }, 502);
}

function nextReminder() {
  const date = new Date(utcWeek() + "T04:30:00Z");
  date.setUTCDate(date.getUTCDate() + 7);
  return date.getTime();
}

export async function sendClubReminders(redis: Redis, env: ClubEnv) {
  if (!clubUrl(env) || !env.RESEND_API_KEY || !env.EMAIL_FROM) return { sent: 0, failed: 0 };
  const due = await redis.command<string[]>("ZRANGEBYSCORE", reminders, "-inf", Date.now(), "LIMIT", 0, 50);
  let sent = 0, failed = 0;
  for (const id of due) {
    const lock = "club:reminder-lock:" + id;
    const owner = token();
    if (!(await redis.takeLock(lock, owner, 60))) continue;
    try {
      const scheduled = await redis.command<string | null>("ZSCORE", reminders, id);
      if (!scheduled || Number(scheduled) > Date.now()) continue;
      const address = await redis.get<string>("club:email:" + id);
      const billing = await redis.get<Billing>("club:billing:" + id);
      if (!address || !(await membership(env, billing)).active) {
        await redis.command("ZREM", reminders, id);
        continue;
      }
      await email(env, address, "Your weekly screen-time check-in", "Ready for your next roast? " + clubUrl(env) + "\nTo stop reminders, turn them off in the club dashboard.", "weekly/" + id + "/" + utcWeek());
      await redis.command("ZADD", reminders, "XX", nextReminder(), id);
      sent++;
    } catch {
      failed++;
      await redis.command("ZADD", reminders, "XX", Date.now() + 600000, id).catch(() => {});
    } finally {
      await redis.releaseLock(lock, owner).catch(() => {});
    }
  }
  return { sent, failed };
}

export async function club(path: string, req: Request, redis: Redis, env: ClubEnv) {
  if (path === "club-reminders") {
    if (!env.CLUB_CRON_SECRET || req.headers.get("authorization") !== "Bearer " + env.CLUB_CRON_SECRET) return json({ error: "Forbidden" }, 403);
    return json(await sendClubReminders(redis, env));
  }
  const raw = await req.json().catch(() => null);
  if (path === "club-code") return requestCode(raw, redis, env);
  if (path === "club-signin") return verifyCode(raw, redis, env);
  const input = Session.safeParse(raw);
  if (!input.success) return json({ error: "Sign in first." }, 401);
  const sessionKey = "club:session:" + await digest(input.data.session);
  const id = await redis.get<string>(sessionKey);
  if (!id) return json({ error: "Your session expired. Sign in again." }, 401);
  if (path === "club-signout") {
    await redis.command("DEL", sessionKey);
    return json({ ok: true });
  }
  if (path === "club-subscribe") return startBilling(env, redis, id, raw);
  const billing = await redis.get<Billing>("club:billing:" + id);
  if (path === "club-manage") return manageBilling(env, billing);
  const preference = path === "club-reminder" ? z.object({ enabled: z.boolean() }).safeParse(raw) : null;
  if (preference?.success && !preference.data.enabled) {
    await redis.command("ZREM", reminders, id);
    return json({ ok: true });
  }
  const status = await membership(env, billing);
  const key = "club:weeks:" + id;
  if (path === "club-dashboard") {
    const [records, reminder] = await Promise.all([
      redis.command<string[]>("HGETALL", key), redis.command<string | null>("ZSCORE", reminders, id),
    ]);
    const history = records.filter((_, i) => i % 2 === 0).map((date, i) => ({ date, ...JSON.parse(records[i * 2 + 1]) as WeeklyScore }));
    history.sort((a, b) => b.date.localeCompare(a.date));
    return json({
      membership: status, provider: billing?.provider, history, reminders: reminder !== null,
      inr: Boolean(paymentsOn(env) && env.RAZORPAY_CLUB_PLAN_ID), usd: Boolean(env.STRIPE_SECRET_KEY && env.STRIPE_CLUB_PRICE_ID && clubUrl(env)),
    });
  }
  if (path === "club-reminder") {
    if (!preference?.success) return json({ error: "Choose a reminder preference." }, 400);
    if (!status.active) return json({ error: "An active membership is required." }, 402);
    if (!clubUrl(env) || !env.RESEND_API_KEY || !env.EMAIL_FROM) return json({ error: "Weekly reminders are unavailable." }, 503);
    await redis.command("ZADD", reminders, nextReminder(), id);
    return json({ ok: true });
  }
  if (path === "club-checkin") {
    if (!status.active) return json({ error: "An active membership is required." }, 402);
    const score = CheckIn.safeParse(raw);
    if (!score.success) return json({ error: "Include a valid score and screen-time total." }, 400);
    await redis.command("HSET", key, utcWeek(), JSON.stringify(score.data));
    return json({ ok: true });
  }
  return json({ error: "Not found" }, 404);
}
