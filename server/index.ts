// Render (or any Node 20+ host): API-only server. The website is hosted separately (Vercel).
import { createServer, type IncomingMessage } from "node:http";
import { handleApi, type Env } from "../api/core";

const env: Env = {
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
  AUTOPSY_MODEL: process.env.AUTOPSY_MODEL,
  ROAST_MODEL: process.env.ROAST_MODEL,
  SITE_URL: process.env.SITE_URL,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  EMAIL_FROM: process.env.EMAIL_FROM,
  RAZORPAY_CLUB_PLAN_ID: process.env.RAZORPAY_CLUB_PLAN_ID,
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
  STRIPE_CLUB_PRICE_ID: process.env.STRIPE_CLUB_PRICE_ID,
  CLUB_CRON_SECRET: process.env.CLUB_CRON_SECRET,
  METRICS_SECRET: process.env.METRICS_SECRET,
  APP_SECRET: process.env.APP_SECRET,
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
  DEMO: process.env.DEMO,
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
};

// Rate limiting is per server instance.
const PER_MIN = Number(process.env.ROAST_PER_MIN ?? 20);
const hits = new Map<string, { n: number; t: number }>();
async function limit(key: string) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || now - h.t > 60_000) {
    hits.set(key, { n: 1, t: now });
    return true;
  }
  return ++h.n <= PER_MIN;
}
setInterval(() => {
  const cut = Date.now() - 60_000;
  for (const [k, v] of hits) if (v.t < cut) hits.delete(k);
}, 60_000).unref();

const MAX_BODY = 64 * 1024;
function readBody(req: IncomingMessage) {
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (c: Buffer) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new Error("too large"));
        req.destroy();
      } else chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

const server = createServer(async (req, res) => {
  try {
    const host = req.headers.host ?? "localhost";
    const proto = (req.headers["x-forwarded-proto"] as string) ?? "http";
    const url = `${proto}://${host}${req.url ?? "/"}`;
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
    const hasBody = req.method !== "GET" && req.method !== "HEAD" && req.method !== "OPTIONS";
    const body = hasBody ? new Uint8Array(await readBody(req)) : undefined;
    // Render sits behind a proxy: first X-Forwarded-For entry is the client
    const ip = String(req.headers["x-forwarded-for"] ?? req.socket.remoteAddress ?? "anon").split(",")[0].trim();
    const r = (await handleApi(new Request(url, { method: req.method, headers, body }), env, { limit }, ip)) ??
      new Response(req.url === "/" ? "Roast My Screen Time API. Try /api/health" : "Not found", { status: req.url === "/" ? 200 : 404 });
    const out: Record<string, string> = {};
    r.headers.forEach((v, k) => (out[k] = v));
    res.writeHead(r.status, out);
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    const tooBig = (e as Error).message === "too large";
    if (!res.headersSent) res.writeHead(tooBig ? 413 : 500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: tooBig ? "Too large" : "Server error" }));
    if (!tooBig) console.error(e);
  }
});

const port = Number(process.env.PORT ?? 10000);
server.listen(port, () => console.log(`API on :${port} (AI ${env.ANTHROPIC_API_KEY ? "on" : "off"}, origins: ${env.ALLOWED_ORIGINS || "same-host only"})`));
