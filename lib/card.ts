"use client";
import { scoreColor, scoreLabel } from "./rank";
import type { Roast } from "./roastEngine";

const INK = "#111111";
const PAPER = "#FFF6E9";

function fam(v: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "system-ui, sans-serif";
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, shadow = 14, bw = 6) {
  if (shadow) { ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(x + shadow, y + shadow, w, h, r); ctx.fill(); }
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.lineWidth = bw; ctx.strokeStyle = INK; ctx.stroke();
}

function pill(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, bg: string, fg: string, size: number, border = false) {
  ctx.font = `800 ${size}px ${fam("--font-display")}`;
  const w = ctx.measureText(text).width + size * 1.3;
  const h = size * 1.75;
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  if (border) { ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.fillStyle = fg; ctx.textBaseline = "middle"; ctx.fillText(text, x + size * 0.65, y + h / 2 + 1);
  ctx.textBaseline = "alphabetic";
  return w;
}

/** Draws the 1080×1350 share card entirely in the browser. */
export async function renderCard(r: Roast, site: string, format: "feed" | "story" = "feed"): Promise<Blob> {
  await document.fonts.ready;
  const W = 1080, H = format === "story" ? 1920 : 1350, P = 72;
  const top = format === "story" ? 245 : P;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  const disp = fam("--font-display");
  const body = fam("--font-body");

  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#7B5CFF"; ctx.beginPath(); ctx.arc(W + 100, 80, 260, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#C8FF3D"; ctx.beginPath(); ctx.arc(70, H + 50, 200, 0, Math.PI * 2); ctx.fill();

  // score block
  const col = scoreColor(r.score);
  box(ctx, P, top, W - 2 * P - 14, 420, 48, col);
  ctx.fillStyle = INK;
  ctx.font = `800 30px ${disp}`; ctx.fillText("BRAIN ROT SCORE", P + 52, top + 82);
  ctx.font = `800 260px ${disp}`;
  const sw = ctx.measureText(String(r.score)).width;
  ctx.fillText(String(r.score), P + 44, top + 300);
  ctx.font = `800 56px ${disp}`; ctx.fillText("/100", P + 56 + sw, top + 300);
  const w1 = pill(ctx, P + 52, top + 330, scoreLabel(r.score), INK, PAPER, 28);
  pill(ctx, P + 52 + w1 + 14, top + 330, `${r.totalDaily} DAILY`, PAPER, INK, 28, true);

  // tier
  let y = top + 420 + 100;
  ctx.fillStyle = INK;
  let ts = 64; // AI tiers vary in length: shrink to fit one line
  do { ctx.font = `800 ${ts}px ${disp}`; } while (ctx.measureText(r.tier).width > W - 2 * P && (ts -= 4) > 32);
  ctx.fillText(r.tier, P, y);

  // headline
  ctx.font = `500 40px ${body}`;
  const lines = wrap(ctx, `“${r.headline}”`, W - 2 * P - 80).slice(0, 5);
  const hh = lines.length * 52 + 56;
  y += 34;
  box(ctx, P, y, W - 2 * P - 10, hh, 32, "#ffffff", 10, 5);
  ctx.fillStyle = INK; ctx.font = `500 40px ${body}`;
  lines.forEach((l, i) => ctx.fillText(l, P + 36, y + 66 + i * 52));
  y += hh + 70;

  // top apps
  const apps = r.topApps.slice(0, 3);
  if (apps.length && y < H - 330) {
    ctx.font = `800 24px ${disp}`; ctx.fillText("TOP OFFENDERS", P, y);
    y += 20;
    for (const [i, a] of apps.entries()) {
      y += 54;
      if (y > H - 190) break;
      ctx.font = `800 36px ${disp}`;
      ctx.fillText(`${i + 1}. ${a.name}`, P, y);
      const tw = ctx.measureText(a.time).width;
      ctx.fillText(a.time, W - P - tw, y);
      ctx.setLineDash([12, 8]); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(P, y + 16); ctx.lineTo(W - P, y + 16); ctx.stroke(); ctx.setLineDash([]);
    }
  }

  // footer
  const bottom = format === "story" ? H - 225 : H - P;
  ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(P, bottom - 64, 400, 64, 16); ctx.fill();
  ctx.fillStyle = "#C8FF3D"; ctx.font = `800 26px ${disp}`; ctx.fillText("ROAST MY SCREEN TIME", P + 22, bottom - 22);
  ctx.fillStyle = INK; ctx.font = `800 26px ${disp}`;
  const ft = `get yours → ${site}`;
  ctx.fillText(ft, W - P - ctx.measureText(ft).width, bottom - 22);

  return new Promise((resolve, reject) => c.toBlob((b) => b ? resolve(b) : reject(new Error("Could not render the card.")), "image/png"));
}

export async function renderComparison(scores: [number, number], names: [string, string]): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d")!;
  const display = fam("--font-display");
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = INK;
  ctx.font = "800 70px " + display;
  ctx.textAlign = "center";
  ctx.fillText("BRAIN ROT SHOWDOWN", 540, 265, 936);
  for (const [i, score] of scores.entries()) {
    const x = 76 + i * 475;
    box(ctx, x, 420, 450, 470, 36, scoreColor(score));
    ctx.fillStyle = INK;
    ctx.font = "800 50px " + display;
    ctx.fillText(names[i], x + 225, 530, 380);
    ctx.font = "800 180px " + display;
    ctx.fillText(String(score), x + 225, 750);
    ctx.font = "800 36px " + display;
    ctx.fillText("/100", x + 225, 809);
  }
  ctx.font = "800 37px " + display;
  ctx.fillText("ROAST MY SCREEN TIME", 540, 1120);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Could not render the comparison.")), "image/png"));
}

export function downloadCard(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}
