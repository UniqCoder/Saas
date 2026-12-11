# Roast My Screen Time — Product Plan (A → Z)

## A. One-liner
Upload your phone screen-time screenshot → AI roasts you → **Brain Rot Score (0–100)** + shareable card. Free roast, ₹49 / $1.99 **Full Psychological Autopsy**, later ₹99/mo **Weekly Roast Club**.

## B. Why it can work
- **Built-in share object**: the card *is* the ad. Every share = free distribution.
- **Universal input**: every iPhone/Android has screen time. Zero setup, no login.
- **Self-roast is safe to share**: people post their own shame (Spotify Wrapped / "how old do I look" mechanic).
- **India edge**: Desi Parent Hinglish mode — no global competitor does this well.
- **Free marketing**: levelupstack Shorts — react to roasts, "rating your screen time" series.

## C. Target users
1. Gen Z / college students 16–24 (India first, then US/UK).
2. Productivity/self-improvement crowd who *want* to feel bad (autopsy buyers).
3. Creators who need content (they roast their audience's screenshots on stream).

## D. Core loop
Screenshot → roast (10s) → score card → share to IG story / WhatsApp / X → friend clicks `/r/<id>` ("They scored 87. Bet you're worse.") → friend uploads → repeat.

## E. Features — v1 (built, in this repo)
| Feature | Status |
|---|---|
| Landing page (hero, how-it-works, styles, pricing, FAQ) | ✅ |
| Upload (drag/drop, client-side downscale to 1568px JPEG) | ✅ |
| 4 roast styles: Savage, Desi Parent (Hinglish), Burnt-out Therapist, Gen Z Unhinged | ✅ |
| On-device OCR + roast engine (score, tier, headline, roasts, top apps, yearly equivalent, prescription), free re-roast 🎲 and instant style switching | ✅ |
| "Not a screen-time screenshot" detection (no durations found) | ✅ |
| Animated score dial + result page | ✅ |
| Share card PNG 1080×1350 drawn in-browser + static OG preview image | ✅ |
| Stateless share links `/r#<payload>` — no DB, only numbers + known app IDs (no free text) | ✅ |
| Native share sheet with image file (mobile), copy-link fallback | ✅ |
| Paywall + Razorpay checkout (INR/USD auto-detected) + server-side signature verify | ✅ |
| Full Psychological Autopsy (archetype, 5 sections, triggers→fixes, 7-day plan) | ✅ |
| Personal roast engine: 430+ lines, 17 data-triggered observations (dominant app %, study-vs-scroll, pickup gaps, social stacks, gaming, dating, food…), per-app stats (reels/day, km scrolled, hours/year) | ✅ |
| "Did we get it right?" edit screen: fix/add/remove apps, total, pickups; typo → app suggestions; manual entry when OCR fails | ✅ |
| Local demo mode (`DEMO=1`: payment skipped, mock autopsy without API key) | ✅ |
| Privacy/Terms pages, security headers, input validation in Worker | ✅ |

## F. v1.1 (week 2–3)
- **Turn on KV** for one-time payment use (free tier).
- **Analytics** (PostHog/Plausible): upload → roast → share → paid funnel.
- **Story-format card 1080×1920** + "Compare with friend" card (2 scores side by side).
- **Leaderboard by college/city** (opt-in) — massive for India campus virality.

## G. v2 — retention (month 2)
- **Weekly Roast Club ₹99/mo / $3.99**: login (email OTP), upload every Sunday, progress chart, "rot went down 12 points 👏", streaks, reminder push/email.
- Razorpay Subscriptions + Stripe for international.
- **Group roasts**: friend group uploads, ranked "Most Rotted" card.
- iOS Shortcut that screenshots Screen Time weekly → auto-upload.

## H. Tech stack (zero fixed cost)
- Next.js 15 static export + TypeScript, plain CSS design system.
- **Screenshot stays in the browser**: tesseract.js OCR (self-hosted), rule-based parser, local score, canvas share card. No database.
- **Free roast text: Claude Haiku 5.5** via `/api/roast` (effort low, structured output, cached system prompt). Gets only app names + minutes + score + an "avoid" list of jokes the user already saw, so re-roasts never repeat. Template engine (430+ lines) is the instant fallback.
- **Hook-engineered prompt** (`worker/roastPrompt.ts`): specific-or-dead numbers, "how did it know" recognition lines, screenshot-first headline, escalation to a twist, a "Send this to…" callout (share), a next-week dare with score to beat (retention), and an autopsy teaser built from a real tension in the data (conversion).
- **Share links** carry the data in the URL hash (minutes + known app IDs + seed + AI headline/tier with an HMAC signature). `/api/verify` checks the signature; forged text falls back to the template headline, so nobody can put their own words on your domain.
- **Cloudflare Worker** (free plan) serves the static site and 4 endpoints: `/api/roast`, `/api/verify`, `/api/checkout`, `/api/autopsy`. Claude (`@anthropic-ai/sdk`, structured outputs, refusal fallback) is called only after Razorpay signature verification.
- Optional Cloudflare KV (free tier) for one-time payment use.

## I. Design system
Cream paper `#FFF6E9`, ink `#111`, hot pink, acid lime, ultraviolet, tangerine, sky. Thick 3px ink borders, hard offset shadows (neo-brutalist), rotated stickers, grain overlay, Bricolage Grotesque display + Space Grotesk body + JetBrains Mono labels. Vibrant but restrained: one loud colour per block.

## J. Pricing
| Tier | Price | What |
|---|---|---|
| Roast | Free | score, roasts, card |
| Autopsy | ₹49 / $1.99 one-time | deep breakdown + 7-day plan |
| Weekly Roast Club | ₹99/mo / $3.99/mo (v2) | weekly roasts, tracking, streaks |
| Creator pack | ₹499 (later) | bulk roasts for streamers, watermark-free cards |

## K. Unit economics
- Free roast: Claude Haiku 5.5 ($0.10 / $0.50 per M tokens), ~2k cached system + ~300 input + ~600 output ≈ **$0.0007 (~₹0.06)** per roast (estimate, measure after launch). 1M roasts ≈ ₹60k. Hard cap = Claude Console monthly spend limit; above it, templates take over at ₹0.
- Hosting: **₹0** (Cloudflare free: static assets unmetered; Worker 100k requests/day, only paid flows hit it).
- Autopsy: Claude Opus 5.5 ($4 / $20 per M tokens), text-only input ~1k + ~4–6k output ≈ **$0.10 (~₹9)**.
- ₹49 sale − Razorpay ~2.4% − ₹9 AI ≈ **₹38 margin** (minus GST once registered).
- Fixed monthly cost: **₹0**. Variable: roasts only, capped by you. Break-even: ~1 autopsy sale per 600 roasts pays every roast.

## L. Go-to-market (first 30 days)
1. **Day 0–3**: deploy, seed 30 roasts from friends, collect best roast cards.
2. **Shorts (levelupstack)**: 1/day. Formats: "AI rates my subscribers' screen time", "Desi parent reacts to 9h Instagram", "Lowest vs highest score", "I let AI roast my screen time for 7 days". CTA: link in bio.
3. **Instagram story loop**: card has URL baked in; story sticker CTA.
4. **College WhatsApp groups / Reddit (r/india, r/Indiangaming, r/teenagers)**: "my brain rot score is 94, beat that".
5. **Creators**: give 5 mid-size meme/edtech creators a free creator pack; they roast fans live.
6. **Product Hunt + X launch** in week 2 with the best cards.

## M. Metrics
North star: **cards shared / roast**. Track: upload rate, roast success %, share rate (target >25%), K-factor (target >0.6), paywall CTR (target 8%), autopsy conversion (target 1.5–3% of roasts), AI cost per roast, refund rate.

## N. Risks & mitigations
| Risk | Mitigation |
|---|---|
| Spike-and-die virality | Weekly Roast Club, group roasts, leaderboards; launch new "seasons" (exam season, New Year detox) |
| AI cost explosion | Console spend limit (hard cap) + 20/min per-IP rate limit + same-origin check; template fallback keeps the site up when capped |
| Offensive output / brand risk | hand-written roast library (habits only), share links carry no free text, autopsy prompt rules + refusal fallback |
| Privacy (screenshots can show names/notifications) | screenshot never leaves the device; autopsy gets only app names + minutes |
| Payment replay | Razorpay signature verify + KV one-time use |
| Copycats | speed + Hinglish/desi niche + your Shorts channel = distribution moat |

## O. Legal
Terms (entertainment, 13+, refunds), Privacy (DPDP Act 2023 / GDPR — images never uploaded), Razorpay KYC (individual/sole-prop OK), GST registration once revenue > ₹20L.

## P. Launch checklist
- [ ] `wrangler secret put` ANTHROPIC_API_KEY / RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET
- [ ] Create PAYMENTS KV namespace
- [ ] Razorpay live keys + test a ₹1 order
- [ ] Domain + OG preview check (WhatsApp, X, iMessage)
- [ ] Test 10 real screenshots (iOS light/dark, Android, Hindi UI)
- [ ] Analytics + error monitoring
- [ ] 5 Shorts recorded before launch day

## Q–Z. Roadmap beyond
Q: Chrome extension (desktop screen time) · R: Spotify-Wrapped-style yearly "Rot Wrapped" · S: brand deals with digital-detox apps · T: Hindi/Tamil/Spanish UI · U: API for creators · V: school "detox challenge" packs · W: merch ("Certified 94 Rot") · X: native app if retention proves out · Y: B2B wellbeing for colleges · Z: exit = sell to a wellbeing/edtech app or keep as a cash-flowing toy.
