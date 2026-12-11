const APPS = [
  { e: "📸", n: "Instagram", t: "3h 12m", w: 92, c: "var(--pink)" },
  { e: "▶️", n: "YouTube", t: "1h 58m", w: 64, c: "var(--orange)" },
  { e: "💬", n: "WhatsApp", t: "54m", w: 34, c: "var(--mint)" },
  { e: "👻", n: "Snapchat", t: "41m", w: 26, c: "var(--yellow)" },
];

export function PhoneMock() {
  return (
    <div style={{ position: "relative", padding: "20px 0" }}>
      <div className="float-tag a chip" style={{ background: "var(--yellow)", fontSize: 15, padding: "10px 16px", boxShadow: "var(--sh)" }}>
        😵 112 pickups/day
      </div>
      <div className="float-tag b card" style={{ padding: "14px 18px", background: "var(--pink)", color: "#fff", maxWidth: 230 }}>
        <div className="eyebrow" style={{ fontSize: 11 }}>The verdict</div>
        <div className="display" style={{ fontSize: 22, lineHeight: 1.05, marginTop: 4 }}>“Your thumb has more cardio than you.”</div>
      </div>
      <div className="phone" aria-hidden>
        <div className="phone-notch" />
        <div className="phone-screen">
          <div className="eyebrow" style={{ fontSize: 10, opacity: 0.6 }}>Screen Time · Daily avg</div>
          <div className="display" style={{ fontSize: 40, whiteSpace: "nowrap" }}>7h 42m</div>
          <div style={{ display: "flex", gap: 5, alignItems: "end", height: 50 }}>
            {[40, 65, 55, 90, 70, 100, 85].map((h, i) => (
              <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 6, border: "2px solid var(--ink)", background: i === 5 ? "var(--pink)" : "var(--violet)" }} />
            ))}
          </div>
          <div style={{ display: "grid", gap: 10, marginTop: 6 }}>
            {APPS.map((a) => (
              <div key={a.n} className="bar-row">
                <span className="bar-ico" style={{ background: a.c }}>{a.e}</span>
                <div>
                  <div style={{ marginBottom: 3 }}>{a.n}</div>
                  <div className="bar"><i style={{ width: `${a.w}%`, background: a.c }} /></div>
                </div>
                <span className="mono">{a.t}</span>
              </div>
            ))}
          </div>
          <div className="card" style={{ marginTop: "auto", padding: 12, background: "var(--lime)", textAlign: "center" }}>
            <div className="eyebrow" style={{ fontSize: 10 }}>Brain rot score</div>
            <div className="display" style={{ fontSize: 44 }}>87<span style={{ fontSize: 20 }}>/100</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
