import { matchApp, type Cat } from "./apps";

export type ParsedApp = { name: string; id: number | null; cat: Cat; minutes: number };
export type Parsed = { totalMinutes: number; apps: ParsedApp[]; pickups: number | null; notifications: number | null; weekly: boolean };

// "3h 12m", "3 hr, 12 min", "3 hours 12 minutes", "45m", "45 min", "1h", "2 hrs"
const DUR =
  /(?:(\d{1,3})\s*(?:hours?|hrs?|h)(?:\b|(?=\d))\.?,?\s*(?:(\d{1,2})\s*(?:minutes?|mins?|m)\b)?|(\d{1,3})\s*(?:minutes?|mins?|m)\b)/i;

export function parseDuration(s: string): { minutes: number; index: number } | null {
  // OCR often reads "1h" as "lh" / "Ih" and "0" as "O"
  const fixed = s
    .replace(/(^|\s)[lIiT|!\]](?=\s*(?:h(?:r|rs)?)(?:\b|\d))/g, (_, prefix: string) => prefix + "1")
    .replace(/(^|\s)[lIiT|!\]](\d)(?=\s*(?:h|hr|hrs|m|min)\b)/g, (_, prefix: string, number: string) => prefix + "1" + number)
    .replace(/(\d)[oO]/g, (_, digit: string) => digit + "0");
  const m = DUR.exec(fixed);
  if (!m) return null;
  const minutes = m[3] ? +m[3] : +m[1] * 60 + (m[2] ? +m[2] : 0);
  if (minutes <= 0 || minutes > 24 * 60 * 7) return null;
  return { minutes, index: m.index };
}

const TOTAL_HINT = /\b(daily average|daily avg|total|today|screen time|digital wellbeing|average)\b/i;
const WEEK_HINT = /\b(weekly|last 7 days|this week)\b/i;
const NOISE = /^(screen time|daily average|most used|show (more|categories)|see all|today|yesterday|limits?|downtime|week|day|app activity|dashboard|digital wellbeing|updated.*|social|entertainment|productivity.*|games|other|information.*|creativity|utilities|education|reading.*|shopping.*|health.*|travel|total|average|[smtwf]|am|pm|\d+)$/i;

export function parseScreenTime(text: string): Parsed & { explicitTotal: boolean } {
  const lines = text.split("\n").map((l) => l.replace(/[•·>›»|]/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean);
  const apps: ParsedApp[] = [];
  const loose: { minutes: number; hint: boolean }[] = [];
  let pickups: number | null = null;
  let notifications: number | null = null;
  let weekly = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (WEEK_HINT.test(line)) weekly = true;
    const pk = /(pickups?|unlocks?|times opened)\D{0,12}(\d{1,4})/i.exec(line) ?? /(\d{1,4})\s*(pickups?|unlocks?)/i.exec(line);
    if (pk) pickups = +(pk[2].match(/\d/) ? pk[2] : pk[1]);
    // iOS: "PICKUPS" header, value on the next line ("Daily Average 112")
    else if (pickups === null && i > 0 && /^(pickups?|unlocks?)$/i.test(lines[i - 1]) && !parseDuration(line)) {
      const n = /(\d{1,4})\s*$/.exec(line);
      if (n) pickups = +n[1];
    }
    const nt = /notifications?\D{0,12}(\d{1,4})/i.exec(line) ?? /(\d{1,4})\s*notifications?/i.exec(line);
    if (nt) notifications = Number(nt[1]);

    // Android shows a day-over-day difference just below the actual total.
    if (/\b(?:less|more) than|\bcompared (?:with|to)|\bvs\.? yesterday/i.test(line)) continue;
    const d = parseDuration(line);
    if (!d) continue;
    if (d.index === 0 && [...line.matchAll(new RegExp(DUR.source, "gi"))].length > 1) continue;
    let label = line.slice(0, d.index).replace(/[^A-Za-z0-9+&' ]/g, " ").replace(/\s+/g, " ").trim();
    // label on previous line (Android layout: name above time)
    if (label.length < 2 && i > 0 && !parseDuration(lines[i - 1])) label = lines[i - 1].replace(/[^A-Za-z0-9+&' ]/g, " ").trim();
    const hint = TOTAL_HINT.test(line) || (d.index === 0 && i > 0 && TOTAL_HINT.test(lines[i - 1]));
    const known = label ? matchApp(label) : null;
    if (known) {
      if (!apps.some((a) => a.id === known.id)) apps.push({ name: known.name, id: known.id, cat: known.cat, minutes: d.minutes });
    } else if (hint) {
      loose.push({ minutes: d.minutes, hint: true });
    } else if (label && label.length >= 3 && !NOISE.test(label) && /[a-z]{3}/i.test(label) && label.split(" ").length <= 4) {
      apps.push({ name: label.slice(0, 28), id: null, cat: "other", minutes: d.minutes });
    } else {
      loose.push({ minutes: d.minutes, hint: false });
    }
  }

  apps.sort((a, b) => b.minutes - a.minutes);
  const appSum = apps.reduce((s, a) => s + a.minutes, 0);
  const hinted = loose.filter((l) => l.hint).map((l) => l.minutes);
  const biggestLoose = Math.max(0, ...loose.map((l) => l.minutes));
  let total = hinted.length ? Math.max(...hinted) : biggestLoose >= (apps[0]?.minutes ?? 0) ? biggestLoose : 0;
  if (total < appSum * 0.6) total = appSum; // fall back to the sum of apps
  if (total > 24 * 60) weekly = true;
  if (weekly && total > 24 * 60) {
    total = Math.round(total / 7);
    apps.forEach((a) => (a.minutes = Math.round(a.minutes / 7)));
    if (pickups && pickups > 400) pickups = Math.round(pickups / 7);
  }
  return { totalMinutes: total, apps: apps.slice(0, 8), pickups, notifications, weekly, explicitTotal: hinted.length > 0 };
}

export const fmt = (min: number) => {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h ? (m ? `${h}h ${m}m` : `${h}h`) : `${m}m`;
};
