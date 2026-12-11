# 🔥 Roast My Screen Time

Upload your iPhone/Android screen-time screenshot → get roasted → Brain Rot Score + shareable card.
Free roast, paid **Full Psychological Autopsy** (₹49 / $1.99). Full product plan: [PLAN.md](./PLAN.md).

## Zero-cost architecture
| Piece | Where it runs | Cost |
|---|---|---|
| Website | Static files on Cloudflare (Workers static assets) | ₹0, unlimited traffic |
| Reading the screenshot (OCR) | **User's own phone/browser** (tesseract.js, self-hosted in `/public/ocr`) | ₹0 |
| Free roast + score | User's browser (`lib/roastEngine.ts`, hand-written roast library) | ₹0 |
| Share card PNG | User's browser (canvas) | ₹0 |
| Share links `/r#…` | Data lives in the link itself (numbers + known app IDs only) | ₹0, no database |
| Paid autopsy | Cloudflare Worker → Claude, **only after a verified payment** | ~₹10, paid from the ₹49 |
| Payments | Razorpay | no monthly fee, ~2% per sale |

Nothing runs or bills when nobody pays. The screenshot never leaves the user's device; the autopsy sends only app names + minutes.

## Run locally
```bash
npm install                    # also copies OCR assets into public/ocr
npm run dev                    # UI only (http://localhost:3000) — autopsy needs the Worker
cp .dev.vars.example .dev.vars # DEMO=1 → payment skipped, mock autopsy without API key
npm run preview                # full app incl. Worker (http://localhost:8787)
```
Debug OCR: open `/roast?debug` and check the browser console for the raw text + parsed result.

## Deploy (free)
```bash
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY      # only used for paid autopsies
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
