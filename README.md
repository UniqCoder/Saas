# 🔥 Roast My Screen Time

Upload your iPhone/Android screen-time screenshot → get roasted → Brain Rot Score + shareable card.
Free roast, paid **Full Psychological Autopsy** (₹49 / $1.99). Full product plan: [PLAN.md](./PLAN.md).

## Near-zero-cost architecture
| Piece | Where it runs | Cost |
|---|---|---|
| Website | Static files on Cloudflare (Workers static assets) | ₹0, unlimited traffic |
| Reading the screenshot (OCR) | **User's own phone/browser** (tesseract.js, self-hosted in `/public/ocr`) | ₹0 |
| Score + stats | User's browser (`lib/roastEngine.ts`) | ₹0 |
| Free roast text | Worker → **Claude Haiku 5.5** (`worker/roastPrompt.ts`), numbers only, never the image | ~₹0.06 / roast (estimate) |
| Roast fallback | User's browser: 430+ hand-written lines, used instantly if the AI fails or is off | ₹0 |
| Share card PNG | User's browser (canvas) | ₹0 |
| Share links `/r#…` | Data lives in the link itself (numbers + app IDs + AI headline signed with `APP_SECRET`) | ₹0, no database |
| Paid autopsy | Cloudflare Worker → Claude, **only after a verified payment** | ~₹10, paid from the ₹49 |
| Payments | Razorpay | no monthly fee, ~2% per sale |

The screenshot never leaves the user's device; Claude only gets app names + minutes.

**Cost control:** set a monthly spend limit in the Claude Console (Settings → Limits). That is the hard cap: when it's hit, the API errors and every roast silently falls back to the template engine, so the site never breaks. Rough math: 10k roasts/day ≈ ₹600/day. Without `ANTHROPIC_API_KEY` the whole app runs at ₹0 on templates. Per-IP rate limit (20/min) is in `wrangler.toml`.

## Run locally
```bash
npm install                    # also copies OCR assets into public/ocr
npm run dev                    # UI only (http://localhost:3000) — autopsy needs the Worker
cp .dev.vars.example .dev.vars # DEMO=1 → payment skipped, mock roast + autopsy without API key
npm run preview                # full app incl. Worker (http://localhost:8787)
```
Debug OCR: open `/roast?debug` and check the browser console for the raw text + parsed result.

## Deploy: Render (API) + Vercel (website)
**1. Backend on Render**
1. render.com → New → **Blueprint** → pick this repo + branch. It reads `render.yaml`.
2. Fill the prompted env vars: `ANTHROPIC_API_KEY` (empty = AI off, template roasts), `ALLOWED_ORIGINS` (your Vercel URL, set after step 2; e.g. `https://roast-my-screen-time.vercel.app`), Razorpay keys when ready. `APP_SECRET` is generated for you.
3. Check `https://<your-api>.onrender.com/api/health` → `{"ok":true,...}`.

**2. Website on Vercel**
1. vercel.com → Add New → Project → import this repo + branch. Framework: Next.js (auto, `vercel.json`).
2. Env var: `NEXT_PUBLIC_API_URL = https://<your-api>.onrender.com` (no trailing slash). Deploy.
3. Copy the Vercel URL into Render's `ALLOWED_ORIGINS` → Render redeploys. Done.

Notes: Render free sleeps after 15 min idle; the site pings `/api/health` when the roast page opens to wake it, and roasts fall back to templates if it's still asleep. Upgrade to Render "starter" for always-on. Rate limit + payment replay guard are in memory (1 instance). Local split test: `npm run dev:api` + `NEXT_PUBLIC_API_URL=http://localhost:10000 npm run dev`.

## Deploy alternative: Cloudflare (one service, free)
```bash
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY      # roasts (Haiku) + paid autopsies (Opus)
npx wrangler secret put APP_SECRET             # any long random string; signs share-link headlines
npx wrangler secret put RAZORPAY_KEY_ID
npx wrangler secret put RAZORPAY_KEY_SECRET
npm run deploy                                  # → https://roast-my-screen-time.<you>.workers.dev
```
Optional once you sell: create the `PAYMENTS` KV namespace (instructions in `wrangler.toml`) so one payment can't unlock unlimited autopsies.
Custom domain is optional (~₹800/yr); the free `workers.dev` URL works fine.

## Structure
```
app/                 landing, /roast, /r (share page), privacy, terms
components/          RoastApp (upload → OCR → roast → share → paywall), SharedRoast, ScoreDial, PhoneMock
lib/ocr.ts           on-device OCR (grayscale, dark-mode invert)
lib/parse.ts         OCR text → total, apps, pickups (iOS + Android formats, weekly → daily)
lib/apps.ts          ~75 known apps → categories (fuzzy match)
lib/roastEngine.ts   score formula + roast library (4 voices incl. Hinglish) + share payload
lib/card.ts          1080×1350 share card drawn on canvas
worker/index.ts      /api/checkout + /api/autopsy (Razorpay verify → Claude)
```
