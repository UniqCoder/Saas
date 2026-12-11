// Local roast engine: score, stats and the instant fallback roast when the AI (Claude Haiku) is off or fails.
// Deterministic per (data, vibe, seed) so share links rebuild exactly the same score/tier/headline.
import type { Cat } from "./apps";
import { byId } from "./apps";
import { fmt, type Parsed, type ParsedApp } from "./parse";
import { BURN, CAT, EQUIV, FIX, HEAD, OBS, TIERS, TOTAL_LINES, type Band, type ObsId } from "./roastLines";
import type { Vibe } from "./schema";

export type Roast = {
  score: number;
  tier: string;
  headline: string;
  roasts: string[];
  topApps: { name: string; time: string; burn: string }[];
  totalDaily: string;
  equivalent: string;
  prescription: string;
  stats: { label: string; value: string }[];
};

/* ---------------- rng ---------------- */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed: number) {
  let a = seed || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T,>(r: () => number, arr: T[]) => arr[Math.floor(r() * arr.length)];
/** pick a template not used yet in this roast */
function pickFresh(r: () => number, arr: string[], used: Set<string>) {
  const pool = arr.filter((x) => !used.has(x));
  const s = pick(r, pool.length ? pool : arr);
  used.add(s);
  return s;
}

/* ---------------- score ---------------- */
const ROT: Partial<Record<Cat, number>> = { shortform: 1, social: 0.8, video: 0.6, game: 0.6, dating: 0.7, news: 0.6, ott: 0.4, shop: 0.5 };
const GOOD: Partial<Record<Cat, number>> = { study: 1, work: 0.6, music: 0.3, money: 0.2 };
const ROTTEN = new Set<Cat>(["shortform", "social", "video", "game", "dating", "news", "ott", "shop", "food", "chat", "browser"]);

export function brainRotScore(p: Parsed) {
  const h = p.totalMinutes / 60;
  let s = 100 * (1 - Math.exp(-h / 4.2));
  const tot = Math.max(1, p.apps.reduce((a, x) => a + x.minutes, 0));
  const rot = p.apps.reduce((a, x) => a + (ROT[x.cat] ?? 0) * x.minutes, 0) / tot;
  const good = p.apps.reduce((a, x) => a + (GOOD[x.cat] ?? 0) * x.minutes, 0) / tot;
  s += rot * 12 - good * 18;
  if (p.pickups && p.pickups > 80) s += Math.min(8, (p.pickups - 80) / 10);
  return Math.round(Math.max(3, Math.min(99, s)));
}
const band = (s: number): Band => (s >= 80 ? 3 : s >= 55 ? 2 : s >= 30 ? 1 : 0);

/* ---------------- facts from the user's data ---------------- */
const WAKING_MIN = 16 * 60;
const n = (x: number) => Math.round(x).toLocaleString("en-IN");
const listNames = (a: ParsedApp[]) => {
  const names = a.slice(0, 4).map((x) => x.name);
  return names.length <= 1 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
};

function appTokens(a: ParsedApp, total: number): Record<string, string> {
  const yrH = (a.minutes * 365) / 60;
  return {
    app: a.name,
    t: fmt(a.minutes),
    pct: String(Math.round((a.minutes / Math.max(total, 1)) * 100)),
    yrH: n(yrH),
    yrD: n(yrH / 24),
    wk: fmt(a.minutes * 7),
    reels: n(Math.max(10, Math.round((a.minutes * 3) / 10) * 10)), // ~20s per clip
    km: n(Math.max(1, (a.minutes * 365 * 3 * 0.1) / 1000)), // ~3 swipes/min × ~10cm
    eps: String(Math.max(1, Math.round(a.minutes / 42))),
    matches: String(Math.max(1, Math.round(a.minutes / 25))),
    songs: n(Math.max(1, a.minutes / 3.5)),
    books: n(Math.max(1, yrH / 7)),
  };
}

function facts(p: Parsed) {
  const total = Math.max(1, p.totalMinutes);
  const top = p.apps[0];
  const second = p.apps[1];
  const of = (cats: Cat[]) => p.apps.filter((a) => cats.includes(a.cat));
  const social = of(["shortform", "social"]);
  const study = of(["study"])[0];
  const game = of(["game"])[0];
  const dating = of(["dating"])[0];
  const food = of(["food"]);
  const shop = of(["shop"]);
  const f: Record<string, string> = {
    t: fmt(total),
    h: (total / 60).toFixed(1).replace(/\.0$/, ""),
    days: n((total * 365) / 1440),
    weekH: n((total * 7) / 60),
    wake: String(Math.min(100, Math.round((total / WAKING_MIN) * 100))),
    pk: String(p.pickups ?? 0),
    gap: String(p.pickups ? Math.max(1, Math.round(WAKING_MIN / p.pickups)) : 0),
    nt: String(p.notifications ?? 0),
    appCount: String(p.apps.length),
    socialList: listNames(social),
    socialT: fmt(social.reduce((s, a) => s + a.minutes, 0)),
    foodList: listNames(food),
    shopList: listNames(shop),
    datingApp: dating?.name ?? "",
    ...(top ? { app: top.name, appT: fmt(top.minutes) } : { app: "your phone", appT: fmt(total), pct: "100" }),
    ...(second ? { app2: second.name, t2: fmt(second.minutes), ratio: (top!.minutes / Math.max(1, second.minutes)).toFixed(1) } : {}),
    ...(study ? { studyApp: study.name, studyT: fmt(study.minutes) } : {}),
    ...(game ? { gameApp: game.name, gameT: fmt(game.minutes) } : {}),
    halfYr: n(((top?.minutes ?? total) / 2) * (365 / 60)),
  };
  // top-app tokens without prefix for obs lines that talk about {app}
  if (top) {
    const at = appTokens(top, total);
    Object.assign(f, { pct: at.pct, yrH: at.yrH, yrD: at.yrD, eps: at.eps });
  }
  return { f, top, second, social, study, game, dating, food, shop };
}

type Obs = { id: ObsId; prio: number; subject?: ParsedApp; over?: Record<string, string> };

function observations(p: Parsed, F: ReturnType<typeof facts>): Obs[] {
  const { top, second, social, study, game, dating, food, shop } = F;
  const total = p.totalMinutes;
  const o: Obs[] = [];
  const at = (a: ParsedApp) => appTokens(a, total);
  if (top && top.minutes / total >= 0.4 && total >= 60 && ROTTEN.has(top.cat)) o.push({ id: "dominant", prio: 90, subject: top });
  if (top && study && ROTTEN.has(top.cat) && top.minutes >= study.minutes * 3) o.push({ id: "studyVsRot", prio: 86 });
  if (social.length >= 3) o.push({ id: "socialStack", prio: 80 });
  if (p.pickups && p.pickups >= 80) o.push({ id: "pickupMachine", prio: 78 });
  if (dating) o.push({ id: "dating", prio: 75 });
  if (top?.cat === "music") o.push({ id: "musicTop", prio: 72, subject: top });
  if (game && game.minutes >= 45) o.push({ id: "gamerStudent", prio: 70 });
  if (p.notifications && p.notifications >= 150) o.push({ id: "notifSpam", prio: 65 });
  if (top?.cat === "chat") o.push({ id: "chatTop", prio: 64, subject: top });
  const ott = p.apps.find((a) => a.cat === "ott" && a.minutes >= 90);
  if (ott) o.push({ id: "ottBinge", prio: 62, subject: ott, over: { ...at(ott), appT: fmt(ott.minutes) } });
  if (top && second && second.minutes >= top.minutes * 0.6 && ROTTEN.has(top.cat) && ROTTEN.has(second.cat)) o.push({ id: "twoHeads", prio: 60 });
  const news = p.apps.find((a) => a.cat === "news" && a.minutes >= 60);
  if (news) o.push({ id: "newsDoom", prio: 60, subject: news, over: { ...at(news), appT: fmt(news.minutes) } });
  if (total >= 480) o.push({ id: "workShift", prio: 58 });
  if (p.pickups && p.pickups <= 40 && total >= 240) o.push({ id: "pickupLow", prio: 55 });
  if (food.length >= 2 || (food[0] && food[0].minutes >= 30)) o.push({ id: "foodStack", prio: 50 });
  if (shop.length >= 2 || (shop[0] && shop[0].minutes >= 45)) o.push({ id: "shopStack", prio: 50 });
  if (p.apps.length >= 7) o.push({ id: "manyApps", prio: 40 });
  return o.sort((a, b) => b.prio - a.prio);
}

function fill(s: string, v: Record<string, string>) {
  return s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
}

/** Only the data a share link can carry: total, pickups, top 3 known apps. */
export function canonical(p: Parsed): Parsed {
  const apps = p.apps.filter((a) => a.id !== null).slice(0, 3);
  return { totalMinutes: p.totalMinutes, apps, pickups: p.pickups, notifications: null, weekly: false };
}

/* ---------------- build ---------------- */
export function buildRoast(p: Parsed, vibe: Vibe, seed: number): Roast {
  const total = p.totalMinutes;
  const F = facts(p);

  // Score, tier and headline come from the shareable subset so the card/share page always match the screen.
  const c = canonical(p);
  const CF = facts(c);
  const score = brainRotScore(c.apps.length ? c : p);
  const b = band(score);
  const rh = rng(seed ^ hash(`${c.totalMinutes}|${c.apps.map((a) => a.id).join(",")}|${c.pickups}|${vibe}|head`));
  const headPool = HEAD[vibe][b].filter((l) => c.apps.length || !/\{(app|appT|pct|app2|t2)\}/.test(l)).filter((l) => c.pickups || !/\{(pk|gap)\}/.test(l));
  const tier = pick(rh, TIERS[b]);
  const headline = fill(pick(rh, headPool), CF.f);

  // Body: personal observations first, then per-app lines, then totals.
  const r = rng(seed ^ hash(`${total}|${p.apps.map((a) => `${a.name}:${a.minutes}`).join(",")}|${p.pickups}|${p.notifications}|${vibe}`));
  const used = new Set<string>();
  const roasts: string[] = [];
  const covered = new Set<string>();
  for (const o of observations(p, F).slice(0, 3)) {
    roasts.push(fill(pickFresh(r, OBS[o.id][vibe], used), { ...F.f, ...(o.over ?? {}) }));
    if (o.subject) covered.add(o.subject.name);
  }
  for (const a of p.apps.slice(0, 4)) {
    if (roasts.length >= 5) break;
    if (covered.has(a.name)) continue;
    const pool = CAT[vibe][a.cat] ?? CAT[vibe].other!;
    roasts.push(fill(pickFresh(r, pool, used), { ...F.f, ...appTokens(a, total) }));
  }
  if (roasts.length < 5 && total >= 120) roasts.push(fill(pickFresh(r, TOTAL_LINES[vibe], used), F.f));

  const days = Math.round((total * 365) / 1440);
  const stats: Roast["stats"] = [
    { label: "per week", value: `${F.f.weekH}h` },
    { label: "of waking hours", value: `${F.f.wake}%` },
    { label: "days / year", value: F.f.days },
  ];
  if (p.pickups) stats.push({ label: "min between pickups", value: F.f.gap });
  if (F.top) stats.push({ label: `on ${F.top.name}`, value: `${F.f.pct}%` });

  return {
    score,
    tier,
    headline,
    roasts: roasts.slice(0, 6),
    topApps: p.apps.slice(0, 6).map((a) => ({ name: a.name, time: fmt(a.minutes), burn: pick(r, BURN[a.cat]) })),
    totalDaily: fmt(total),
    equivalent: `≈ ${days} full days a year: ${EQUIV.find(([d]) => days <= d)![1].replace(/\.$/, "")}.`,
    prescription: fill(FIX[F.top?.cat ?? "other"], F.f),
    stats,
  };
}

/* ---------------- share payload ----------------
   Numbers only, plus an optional AI headline/tier that the Worker signed (x = [headline, tier, sig]).
   The share page shows x only after /api/verify says the signature is ours, so links can't carry forged text. */
export type Share = { m: number; v: Vibe; s: number; p: number | null; a: [number, number][]; x?: [string, string, string] };

export function toShare(p: Parsed, vibe: Vibe, seed: number): Share {
  const c = canonical(p);
  return { m: c.totalMinutes, v: vibe, s: seed, p: c.pickups, a: c.apps.map((x) => [x.id!, x.minutes]) };
}

export function fromShare(sh: Share): { parsed: Parsed; vibe: Vibe; seed: number } | null {
  const vibes: Vibe[] = ["savage", "desi", "therapist", "unhinged"];
  if (!sh || !vibes.includes(sh.v) || typeof sh.m !== "number" || sh.m < 1 || sh.m > 1440 || !Array.isArray(sh.a)) return null;
  const apps: ParsedApp[] = [];
  for (const [id, min] of sh.a.slice(0, 3)) {
    const a = byId(Number(id));
    if (a && Number(min) > 0 && Number(min) <= 1440) apps.push({ name: a.name, id: a.id, cat: a.cat, minutes: Math.round(Number(min)) });
  }
  const pk = typeof sh.p === "number" && sh.p >= 0 && sh.p < 2000 ? Math.round(sh.p) : null;
  return { parsed: { totalMinutes: Math.round(sh.m), apps, pickups: pk, notifications: null, weekly: false }, vibe: sh.v, seed: Number(sh.s) >>> 0 };
}

/** base64url over UTF-8 (AI headlines can contain emoji / Hinglish punctuation) */
const b64 = (str: string) => btoa(String.fromCharCode(...new TextEncoder().encode(str)));
const unb64 = (b: string) => new TextDecoder().decode(Uint8Array.from(atob(b), (c) => c.charCodeAt(0)));
export const encodeShare = (s: Share) => b64(JSON.stringify(s)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export function decodeShare(str: string): Share | null {
  try {
    const b = str.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(unb64(b + "===".slice((b.length + 3) % 4)));
  } catch {
    return null;
  }
}
