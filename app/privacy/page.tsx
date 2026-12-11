import { Footer, Nav } from "@/components/Chrome";
export const metadata = { title: "Privacy — Roast My Screen Time" };
export default function Privacy() {
  return (
    <>
      <Nav />
      <main className="wrap" style={{ maxWidth: 760, padding: "60px 0", lineHeight: 1.65, display: "grid", gap: 16, fontWeight: 500 }}>
        <h1 className="display" style={{ fontSize: 64 }}>Privacy</h1>
        <p><b>Screenshots:</b> read on your own device. They are never uploaded to us or anyone else.</p>
        <p><b>Roast (free):</b> only the app names, minutes and pickup counts (after you review them) are sent to our AI provider (Anthropic) to write your roast. Not the image. We don&apos;t store it. Share links contain those numbers plus the roast headline, signed so nobody can fake one.</p>
        <p><b>Full Psychological Autopsy (paid):</b> only the app names, minutes and pickup counts we detected are sent to our AI provider (Anthropic) to write your report. Not the image. We don&apos;t keep it.</p>
        <p><b>Share links:</b> contain only your daily minutes, pickups and top 3 app names, encoded in the link itself. Anyone with the link can see them.</p>
        <p><b>Payments:</b> handled by Razorpay. We never see your card details.</p>
        <p><b>Analytics:</b> aggregate, cookie-less page analytics only.</p>
        <p><b>Your rights (DPDP Act 2023 / GDPR):</b> since we store no personal data from roasts, there is nothing to delete; for payment records contact support.</p>
        <p>Do not upload screenshots containing other people&apos;s personal information.</p>
      </main>
      <Footer />
    </>
  );
}
