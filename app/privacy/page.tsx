import { Footer, Nav } from "@/components/Chrome";
export const metadata = { title: "Privacy — Roast My Screen Time" };
export default function Privacy() {
  return (
    <>
      <Nav />
      <main className="wrap" style={{ maxWidth: 760, padding: "60px 0", lineHeight: 1.65, display: "grid", gap: 16, fontWeight: 500 }}>
        <h1 className="display" style={{ fontSize: 64 }}>Privacy</h1>
        <p><b>Screenshots:</b> sent to our AI provider (Anthropic) to generate your roast, then discarded. We do not store your images.</p>
        <p><b>Share cards:</b> contain only your score, rank, headline, daily total and top 3 app names, encoded in the link itself. Anyone with the link can see them.</p>
        <p><b>Payments:</b> handled by Razorpay. We never see your card details.</p>
        <p><b>Analytics:</b> aggregate, cookie-less page analytics only.</p>
        <p><b>Your rights (DPDP Act 2023 / GDPR):</b> since we store no personal data from roasts, there is nothing to delete; for payment records contact support.</p>
        <p>Do not upload screenshots containing other people&apos;s personal information.</p>
      </main>
      <Footer />
    </>
  );
}
