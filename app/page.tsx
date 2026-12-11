import Link from "next/link";
import { Footer, Nav } from "@/components/Chrome";
import { PhoneMock } from "@/components/PhoneMock";

const MARQUEE = ["7h 42m on Reels", "Brain Rot Score: 94", "112 pickups a day", "Touch grass speedrun", "Sharma ji is disappointed", "Doomscroll Olympics gold"];

const VIBE_CARDS = [
  { em: "🔥", name: "Savage", bg: "var(--pink)", fg: "#fff", q: "You opened Instagram 84 times. Even your ex doesn't check your profile that much." },
  { em: "🩴", name: "Desi Parent", bg: "var(--yellow)", fg: "var(--ink)", q: "Beta 6 ghante YouTube? Itne mein toh Sharma ji ka beta IIT nikal leta." },
  { em: "🛋️", name: "Burnt-out Therapist", bg: "var(--sky)", fg: "var(--ink)", q: "Patient reports ‘just checking one thing’. Patient checked 212 things." },
  { em: "🧌", name: "Gen Z Unhinged", bg: "var(--lime)", fg: "var(--ink)", q: "bestie ur screen time is giving unemployed main character. negative aura fr" },
];

const FAQ = [
  ["Do you store my screenshot?", "Never. Your screenshot is read right on your phone and never uploaded anywhere. Share links only contain your score, minutes and top 3 app names."],
  ["Where do I find my screen time?", "iPhone: Settings → Screen Time → See All App & Website Activity. Android: Settings → Digital Wellbeing & parental controls. Screenshot the page that shows your apps."],
  ["Is the Brain Rot Score scientific?", "Absolutely not. It's a vibes-based number calculated from your hours, pickups and how many of them were short-form video. The Full Autopsy is written by AI using real behavioural-psychology ideas, but it's still entertainment, not medical advice."],
  ["Is the roast AI?", "The free roast comes from our hand-written roast engine: 400+ lines in 4 voices that use your real numbers (your % on each app, hours per year, minutes between pickups), so it's instant, personal and private. You can fix anything we misread before roasting. The paid Full Psychological Autopsy is written by Claude AI, personalised to your apps — and even then only your app names and minutes are sent, never the image."],
  ["What's in the Full Psychological Autopsy?", "Your scrolling archetype, cause of death, dopamine map, avoidance patterns, social-comparison index, 3 personal triggers with fixes, a 7-day detox plan and what you could do with the time you get back."],
  ["Is it mean?", "It roasts your habits, never who you are. No jokes about looks, identity or mental health. Pick a softer style if you're fragile today."],
];

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <section className="hero wrap">
          <div className="hero-grid">
            <div>
              <span className="chip sticker" style={{ background: "var(--yellow)", marginBottom: 22 }}>⚠️ Emotional damage guaranteed</span>
              <h1 className="display">
                Your screen time is <span className="hl">embarrassing.</span>
                <br />
                <span className="pk">We’ll say it.</span>
              </h1>
              <p className="lead">
                Upload a screenshot of your iPhone or Android screen time. Get roasted in 10 seconds, get your <b>Brain Rot Score</b>, and a card your friends will screenshot. Nothing gets uploaded.
              </p>
              <div className="hero-ctas">
                <Link href="/roast" className="btn pink">Roast me — it&apos;s free 🔥</Link>
                <Link href="#how" className="btn ghost">How it works</Link>
              </div>
              <div className="proof">
                <div className="faces">
                  {["😵‍💫", "💀", "🫠", "🤡"].map((e, i) => (
                    <span key={i} style={{ background: ["var(--lime)", "var(--pink)", "var(--yellow)", "var(--sky)"][i] }}>{e}</span>
                  ))}
                </div>
                <span>No signup. Screenshot never leaves your phone.</span>
              </div>
            </div>
            <PhoneMock />
          </div>
        </section>

        <div className="marquee" aria-hidden>
          <div className="marquee-track">
            {[...MARQUEE, ...MARQUEE].map((m, i) => (
              <span key={i}>{m}</span>
            ))}
          </div>
        </div>

        <section className="block wrap" id="how">
          <div className="sec-head">
            <h2 className="display">Three steps to <span style={{ color: "var(--violet)" }}>public humiliation.</span></h2>
            <span className="eyebrow">⏱ takes ~15 seconds</span>
          </div>
          <div className="steps">
            {[
              { n: "01", t: "Screenshot", d: "Open Screen Time (iPhone) or Digital Wellbeing (Android). Screenshot the app list. Yes, the scary one.", bg: "var(--lime)" },
              { n: "02", t: "Get roasted", d: "Pick a roast style. We read every app, every hour, every pickup — right on your phone — and turn it into violence.", bg: "var(--yellow)" },
              { n: "03", t: "Share the damage", d: "Download your Brain Rot card. Post it. Tag the friend whose score is definitely worse.", bg: "var(--sky)" },
            ].map((s) => (
              <div key={s.n} className="card step" style={{ background: s.bg }}>
                <span className="num">{s.n}</span>
                <div>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="block wrap" id="vibes" style={{ paddingTop: 20 }}>
          <div className="sec-head">
            <h2 className="display">Choose who destroys you.</h2>
            <span className="eyebrow">4 roast styles · 🇮🇳 Hinglish included</span>
          </div>
          <div className="vibes">
            {VIBE_CARDS.map((v, i) => (
              <div key={v.name} className="card vibe-card" style={{ background: v.bg, color: v.fg, transform: `rotate(${[-1.5, 1, -1, 1.5][i]}deg)` }}>
                <span className="em">{v.em}</span>
                <h3>{v.name}</h3>
                <q>{v.q}</q>
              </div>
            ))}
          </div>
        </section>

        <section className="block wrap" id="pricing">
          <div className="sec-head">
            <h2 className="display">The roast is free. <br />The truth costs ₹49.</h2>
          </div>
          <div className="pricing">
            <div className="card plan">
              <span className="eyebrow">The Roast</span>
              <div className="price">Free</div>
              <ul>
                <li>Brain Rot Score (0–100)</li>
                <li>4 savage, app-specific roast lines</li>
                <li>Top-apps breakdown with burns</li>
                <li>Shareable story + post card</li>
                <li>4 roast styles incl. Desi Parent</li>
              </ul>
              <Link href="/roast" className="btn ghost" style={{ marginTop: "auto" }}>Roast me free</Link>
            </div>
            <div className="card plan hot">
              <span className="chip ribbon sticker" style={{ background: "var(--lime)", color: "var(--ink)" }}>🧠 most brutal</span>
              <span className="eyebrow">Full Psychological Autopsy</span>
              <div className="price">₹49 <small>/ $1.99 · one-time</small></div>
              <ul>
                <li>Your scrolling archetype (you&apos;re one of 12)</li>
                <li>Cause of death + dopamine map</li>
                <li>Avoidance pattern & social-comparison index</li>
                <li>3 personal triggers with real fixes</li>
                <li>7-day detox plan built from your apps</li>
              </ul>
              <Link href="/roast" className="btn" style={{ marginTop: "auto" }}>Get roasted, then unlock →</Link>
              <span style={{ fontSize: 13, opacity: 0.85 }}>Weekly Roast Club (₹99/mo) — coming soon: auto-roast every Sunday + progress tracking.</span>
            </div>
          </div>
        </section>

        <section className="block wrap" id="faq" style={{ paddingTop: 20 }}>
          <div className="sec-head">
            <h2 className="display">Questions from <br />the recently roasted.</h2>
          </div>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q} className="card">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="wrap" style={{ paddingBottom: 40 }}>
          <div className="big-cta">
            <span className="chip sticker" style={{ color: "var(--ink)", marginBottom: 20 }}>Your friends already know</span>
            <h2 className="display">How rotted <br />is your brain?</h2>
            <Link href="/roast" className="btn" style={{ marginTop: 34, fontSize: 22, padding: "20px 34px" }}>Find out — free 🔥</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
