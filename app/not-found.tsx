import Link from "next/link";
export default function NotFound() {
  return (
    <main className="wrap" style={{ minHeight: "80vh", display: "grid", placeItems: "center", textAlign: "center" }}>
      <div>
        <h1 className="display" style={{ fontSize: 120 }}>404</h1>
        <p style={{ fontSize: 20, fontWeight: 600, margin: "10px 0 26px" }}>This page scrolled away. Like your attention span.</p>
        <Link href="/" className="btn pink">Go home</Link>
      </div>
    </main>
  );
}
