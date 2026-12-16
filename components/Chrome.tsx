import { FREE_BETA } from "@/lib/release";
import Link from "next/link";

export function Nav() {
  return (
    <header className="nav wrap">
      <div className="nav-inner">
        <Link href="/" className="logo">
          <span className="logo-mark">🔥</span> <span className="logo-text">roast my screen time</span>
        </Link>
        <nav className="nav-links">
          <Link href="/#how">How it works</Link>
          <Link href="/#vibes">Roast styles</Link>
          {!FREE_BETA && <Link href="/#pricing">Pricing</Link>}
          <Link href="/#faq">FAQ</Link>
          {!FREE_BETA && <Link href="/club">Weekly Club</Link>}
        </nav>
        <Link href="/roast" className="btn sm ink">Get roasted →</Link>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="wrap footer">
      <span>© {new Date().getFullYear()} Roast My Screen Time. Made for entertainment, not diagnosis.</span>
      <span style={{ display: "flex", gap: 20 }}>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/roast">Roast me</Link>
        {!FREE_BETA && <Link href="/reports">Saved reports</Link>}
        {!FREE_BETA && <Link href="/club">Weekly Club</Link>}
      </span>
    </footer>
  );
}
