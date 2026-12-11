# 🔥 Roast My Screen Time

Upload your iPhone/Android screen-time screenshot → AI roasts you → Brain Rot Score + shareable card.
Free roast, paid **Full Psychological Autopsy** (₹49 / $1.99). Full product plan: [PLAN.md](./PLAN.md).

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in keys, or leave empty for demo mode
npm run dev                  # http://localhost:3000
```
- **No `ANTHROPIC_API_KEY`** → demo roasts (canned), full UI works.
- **No Razorpay keys in dev** → autopsy unlocks free (demo). In production it's disabled until keys are set.

Get a Claude API key at console.anthropic.com (or `ant auth login` locally).

## Structure
```
app/
  page.tsx              landing
  roast/page.tsx        upload → roast → share → paywall
  r/[data]/page.tsx     public share page (OG preview = score card)
  api/roast             Claude vision → structured roast JSON
  api/autopsy           paid deep analysis (verifies Razorpay signature)
  api/checkout          creates Razorpay order (INR/USD)
  api/card              PNG share card (1080×1350, or ?format=og 1200×630)
components/             RoastApp, ScoreDial, PhoneMock, Nav/Footer
lib/                    claude, prompts, schema (zod), share signing, payments, rate limit, image validation
```

## Deploy (Vercel)
Set env vars from `.env.example`, especially a long random `APP_SECRET` (signs share links). Push → deploy.

## Notes
- Screenshots are never stored. Share links carry only score/tier/headline/top-3 apps, HMAC-signed.
- Rate limits + payment replay guard are in-memory (per instance). Move to Redis before scale (PLAN.md §F).
- Model is configurable: `ROAST_MODEL`, `AUTOPSY_MODEL` (default `claude-opus-5-5`). See PLAN.md §K for cost.
