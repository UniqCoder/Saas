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
| Paid autopsy | API → Claude after Razorpay confirms capture; recovery and reports in Redis | AI and storage usage vary |
| Payments | Razorpay | no monthly fee, ~2% per sale |

The screenshot never leaves the user's device; Claude only gets app names + minutes.

**Cost control:** set a monthly spend limit in the Claude Console (Settings → Limits). That is the hard cap: when it's hit, the API errors and every roast silently falls back to the template engine, so the site never breaks. Rough math: 10k roasts/day ≈ ₹600/day. Without `ANTHROPIC_API_KEY` the whole app runs at ₹0 on templates. Per-IP rate limit (20/min) is in `wrangler.toml`.

## Run locally
```bash
npm install                    # also copies OCR assets into public/ocr
npm run test:api               # payment recovery and OCR parser regression tests
npm run dev                    # UI only (http://localhost:3000) — autopsy needs the Worker
cp .dev.vars.example .dev.vars # DEMO=1 → payment skipped, mock roast + autopsy without API key
npm run preview                # full app incl. Worker (http://localhost:8787)
```
Debug OCR: open `/roast?debug` and check the browser console for the raw text + parsed result.

## Public free beta

Run `npm run build:beta` and deploy the `out/` directory as a static site. Set `NEXT_PUBLIC_SITE_URL` to its public origin at build time. This build runs OCR, template roasts, scores, and sharing in the browser. Payments, club membership, public boards, hosted analytics, and AI API calls are disabled. The regular `npm run build` keeps configured backend features available.

## Deploy: Render (API) + Vercel (website)
**1. Backend on Render**
1. render.com → New → **Blueprint** → pick this repo + branch. It reads `render.yaml`.
2. Fill the prompted env vars: `ANTHROPIC_API_KEY` (empty = AI off, template roasts), `ALLOWED_ORIGINS` (your Vercel URL, set after step 2; e.g. `https://roast-my-screen-time.vercel.app`), Razorpay keys when ready. `APP_SECRET` is generated for you.
3. Check `https://<your-api>.onrender.com/api/health` → `{"ok":true,...}`.

**2. Website on Vercel**
1. vercel.com → Add New → Project → import this repo + branch. Framework: Next.js (auto, `vercel.json`).
2. Env var: `NEXT_PUBLIC_API_URL = https://<your-api>.onrender.com` (no trailing slash). Deploy.
3. Copy the Vercel URL into Render's `ALLOWED_ORIGINS` → Render redeploys. Done.

Notes: Render free sleeps after 15 min idle; the site pings `/api/health` when the roast page opens to wake it, and roasts fall back to templates if it's still asleep. Upgrade to Render "starter" for always-on. The rate limit is per instance. Purchase recovery, analytics, boards and club data use Redis. Local split test: `npm run dev:api` + `NEXT_PUBLIC_API_URL=http://localhost:10000 npm run dev`.

## Deploy alternative: Cloudflare (one service, free)
```bash
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY      # roasts (Haiku) + paid autopsies (Opus)
npx wrangler secret put APP_SECRET             # any long random string; signs share-link headlines
npx wrangler secret put RAZORPAY_KEY_ID
npx wrangler secret put RAZORPAY_KEY_SECRET
npm run deploy                                  # → https://roast-my-screen-time.<you>.workers.dev
```
The default Worker hostname is fine. Set `NEXT_PUBLIC_SITE_URL` to the production frontend for social previews.

## Paid features and community setup

Both API hosts use the same storage and provider configuration. Keep these values in the API host's environment, with backend credentials stored as secrets.

| Variable | Used for |
|---|---|
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Durable purchases and reports, daily counters, boards and club accounts |
| `ANTHROPIC_API_KEY`, `APP_SECRET` | AI reports and headline signing; `APP_SECRET` also protects sign-in codes |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | One-time INR/USD orders. Enable payment capture and the currencies you support in Razorpay |
| `RAZORPAY_CLUB_PLAN_ID` | Razorpay recurring ₹99 INR monthly plan |
| `STRIPE_SECRET_KEY`, `STRIPE_CLUB_PRICE_ID` | Stripe recurring $3.99 USD monthly price. Set up the Stripe customer portal for billing and cancellation |
| `SITE_URL` | Public frontend origin for returning from Stripe and reminder links |
| `RESEND_API_KEY`, `EMAIL_FROM` | Verified sender for sign-in codes and reminders |
| `CLUB_CRON_SECRET` | Bearer credential for the scheduled reminder endpoint on Render |
| `METRICS_SECRET` | Bearer credential for aggregate counters |

The Worker runs the reminder job hourly. On Render, configure a scheduler to POST to `/api/club-reminders` hourly with `Authorization: Bearer <CLUB_CRON_SECRET>`. Reminders first become due Sunday at 10:00 India time. Each run handles up to 50 due reminders, so higher volumes need more frequent scheduling or a larger worker.

For the most recent 14 days of aggregate event counts, POST to `/api/metrics` with `Authorization: Bearer <METRICS_SECRET>`. The counters measure events, so repeated visits and actions can count separately. A successfully generated paid report increments the report counter once.

Reports can be reopened at `/reports` for up to 90 days. The private recovery link is saved before opening checkout. If the payment was captured and report generation fails, reopen the same purchase and check again. The API checks the original order and persists the first successful report. Legacy purchases created before recovery keys existed still need to be handled through the original support/refund process.

Before enabling production payments, use provider test mode to verify captured payment, cancelled checkout, a forced generation failure and retry after refresh, report reopening, subscription activation and cancellation. Then validate real iOS/Android screenshots, sharing on mobile, and a production checkout using your authorized test payment process.

## Structure
```
app/                 landing, /roast, /r (share page), privacy, terms
components/          RoastApp (upload → OCR → roast → share → paywall), SharedRoast, ScoreDial, PhoneMock
lib/ocr.ts           on-device OCR (grayscale, dark-mode invert)
lib/parse.ts         OCR text → total, apps, pickups (iOS + Android formats, weekly → daily)
lib/apps.ts          ~75 known apps → categories (fuzzy match)
lib/roastEngine.ts   score formula + roast library (4 voices incl. Hinglish) + share payload
lib/card.ts          1080×1350 share card drawn on canvas
api/                 shared roast, purchase recovery, boards, metrics, and club APIs
worker/index.ts      Cloudflare entry point + scheduled reminders
```
