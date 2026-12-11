import { Footer, Nav } from "@/components/Chrome";
export const metadata = { title: "Terms — Roast My Screen Time" };
export default function Terms() {
  return (
    <>
      <Nav />
      <main className="wrap" style={{ maxWidth: 760, padding: "60px 0", lineHeight: 1.65, display: "grid", gap: 16, fontWeight: 500 }}>
        <h1 className="display" style={{ fontSize: 64 }}>Terms</h1>
        <p>Roast My Screen Time is entertainment. Roasts, scores and autopsies are AI-generated comedy, not medical, psychological or professional advice.</p>
        <p>You must be 13+ to use the service. Upload only your own screenshots.</p>
        <p><b>Refunds:</b> if your Full Psychological Autopsy fails to generate, you get a full refund. Email us with your Razorpay payment ID within 7 days.</p>
        <p>Don&apos;t abuse the service (automated scraping, offensive content, attempts to break the AI).</p>
      </main>
      <Footer />
    </>
  );
}
