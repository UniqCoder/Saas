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
| Claude vision → structured JSON (score, tier, headline, 4 roasts, top apps, yearly equivalent, prescription) | ✅ |
| "Not a screen-time screenshot" detection | ✅ |
| Animated score dial + result page | ✅ |
| Share card PNG 1080×1350 (IG/WhatsApp) + OG 1200×630 (link previews) | ✅ |
| Signed, stateless share links `/r/<payload>.<hmac>` — no DB, can't be forged | ✅ |
| Native share sheet with image file (mobile), copy-link fallback | ✅ |
| Paywall + Razorpay checkout (INR/USD auto-detected) + server-side signature verify | ✅ |
| Full Psychological Autopsy (archetype, 5 sections, triggers→fixes, 7-day plan) | ✅ |
| Demo mode (no API key → canned roast; no Razorpay in dev → free autopsy) | ✅ |
| Privacy/Terms pages, rate limiting, magic-byte image validation, security headers | ✅ |

## F. v1.1 (week 2–3)
- **Redis (Upstash)**: real rate limits across instances + one-time payment use (replace in-memory maps).
- **Analytics** (PostHog/Plausible): upload → roast → share → paid funnel.
- **Story-format card 1080×1920** + "Compare with friend" card (2 scores side by side).
- **Leaderboard by college/city** (opt-in) — massive for India campus virality.
- **Cost switch**: free roasts on cheaper model if volume explodes (see M).

## G. v2 — retention (month 2)
- **Weekly Roast Club ₹99/mo / $3.99**: login (email OTP), upload every Sunday, progress chart, "rot went down 12 points 👏", streaks, reminder push/email.
- Razorpay Subscriptions + Stripe for international.
- **Group roasts**: friend group uploads, ranked "Most Rotted" card.
- iOS Shortcut that screenshots Screen Time weekly → auto-upload.

## H. Tech stack
- Next.js 15 (App Router) + TypeScript, plain CSS design system (no UI kit → unique look).
- Claude API via `@anthropic-ai/sdk` — vision + structured outputs (zod), refusal fallback on.
- `next/og` (Satori) for share cards.
- Razorpay (orders + checkout.js + HMAC verify).
- Deploy: Vercel (Hobby → Pro when traffic). Domain: `roastmyscreentime.app` / `.in`.

## I. Design system
Cream paper `#FFF6E9`, ink `#111`, hot pink, acid lime, ultraviolet, tangerine, sky. Thick 3px ink borders, hard offset shadows (neo-brutalist), rotated stickers, grain overlay, Bricolage Grotesque display + Space Grotesk body + JetBrains Mono labels. Vibrant but restrained: one loud colour per block.

## J. Pricing
| Tier | Price | What |
|---|---|---|
| Roast | Free | score, roasts, card |
| Autopsy | ₹49 / $1.99 one-time | deep breakdown + 7-day plan |
| Weekly Roast Club | ₹99/mo / $3.99/mo (v2) | weekly roasts, tracking, streaks |
| Creator pack | ₹499 (later) | bulk roasts for streamers, watermark-free cards |

## K. Unit economics (estimate, verify after launch)
Claude Opus 5.5 = $4 / $20 per M tokens.
- Roast: ~2k input + ~1–1.5k output → **≈ $0.03–0.04 (~₹3)**.
- Autopsy: ~2.5k input + ~4–6k output → **≈ $0.10–0.13 (~₹10)**.
- ₹49 sale − Razorpay ~2.4% − GST (18% if registered) − ₹10 AI ≈ **₹28–30 margin**.
- **Break-even**: each paid autopsy covers ~9 free roasts → need ≥ ~11% of roasters to pay… which won't happen (expect 1–3%).
- ⇒ **Free roasts on Opus are the #1 cost risk at viral scale.** 10k roasts/day ≈ $350/day. Options (your call): set `ROAST_MODEL=claude-haiku-5-5` for free tier (~30× cheaper), keep Opus for paid autopsy; daily spend cap; "roast queue" when over budget.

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
| AI cost explosion | model switch for free tier, per-IP limits, daily budget cap |
| Offensive output / brand risk | prompt rules (habits only, no identity jokes), refusal fallback, signed cards (no forged text on your domain) |
| Privacy (screenshots can show names/notifications) | never store images; only score/headline/app names in share link |
| Payment replay | Razorpay signature verify + Redis one-time use (v1.1) |
| Copycats | speed + Hinglish/desi niche + your Shorts channel = distribution moat |

## O. Legal
Terms (entertainment, 13+, refunds), Privacy (DPDP Act 2023 / GDPR — no image storage), Razorpay KYC (individual/sole-prop OK), GST registration once revenue > ₹20L.

## P. Launch checklist
- [ ] `ANTHROPIC_API_KEY`, `APP_SECRET`, `NEXT_PUBLIC_SITE_URL` on Vercel
- [ ] Razorpay live keys + test a ₹1 order
- [ ] Domain + OG preview check (WhatsApp, X, iMessage)
- [ ] Test 10 real screenshots (iOS light/dark, Android, Hindi UI)
- [ ] Analytics + error monitoring
- [ ] 5 Shorts recorded before launch day

## Q–Z. Roadmap beyond
Q: Chrome extension (desktop screen time) · R: Spotify-Wrapped-style yearly "Rot Wrapped" · S: brand deals with digital-detox apps · T: Hindi/Tamil/Spanish UI · U: API for creators · V: school "detox challenge" packs · W: merch ("Certified 94 Rot") · X: native app if retention proves out · Y: B2B wellbeing for colleges · Z: exit = sell to a wellbeing/edtech app or keep as a cash-flowing toy.
