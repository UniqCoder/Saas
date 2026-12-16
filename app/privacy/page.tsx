import { FREE_BETA } from "@/lib/release";
import { Footer, Nav } from "@/components/Chrome";
export const metadata = { title: "Privacy — Roast My Screen Time" };
export default function Privacy() {
  return (
    <>
      <Nav />
      <main className="wrap" style={{ maxWidth: 760, padding: "60px 0", lineHeight: 1.65, display: "grid", gap: 16, fontWeight: 500 }}>
        <h1 className="display" style={{ fontSize: 64 }}>Privacy</h1>
        <p><b>Screenshots:</b> read on your own device. They are never uploaded to us or anyone else.</p>
        {FREE_BETA ? <p>The free beta processes screenshots and creates roasts in your browser. Shared links include usage numbers and recognized apps. Anyone with a share link can view its result.</p> : <>
        <p><b>Free roast:</b> Anthropic receives the reviewed app names, minutes and usage counts when AI roasts are enabled. The screenshot stays on your device.</p>
        <p><b>Paid reports:</b> We keep the reviewed usage data until the report is generated, then replace it with the report. Purchase and report records expire after 90 days. Anyone with your private recovery link can open the report.</p>
        <p><b>Share links:</b> Anyone with a roast link can see the included usage numbers, known apps and roast headline. Joining a scoreboard publishes your score under a generated alias. You can remove your entry from the browser that posted it.</p>
        <p><b>Weekly Roast Club:</b> We store your email, subscription reference, scores, and reminder preference. Resend delivers sign-in codes and optional reminders. You can turn reminders off from the club dashboard.</p>
        <p><b>Payments:</b> Razorpay and Stripe handle card and payment details. We keep payment references to deliver reports and check membership access.</p>
        <p><b>Analytics:</b> We count product actions and service failures by day. These aggregate counts expire after 90 days.</p>
        </>}
        <p>Do not upload screenshots containing other people&apos;s personal information.</p>
      </main>
      <Footer />
    </>
  );
}
