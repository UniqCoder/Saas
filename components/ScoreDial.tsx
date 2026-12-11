"use client";
import { useEffect, useState } from "react";
import { scoreColor } from "@/lib/rank";

export function ScoreDial({ score }: { score: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1400);
      setV(Math.round(score * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);
  const R = 100;
  const C = 2 * Math.PI * R;
  return (
    <div className="dial">
      <svg viewBox="0 0 240 240">
        <circle cx="120" cy="120" r={R} fill="none" stroke="#111" strokeWidth="26" />
        <circle cx="120" cy="120" r={R} fill="none" stroke="#fff" strokeWidth="18" />
        <circle
          cx="120" cy="120" r={R} fill="none" stroke={scoreColor(v)} strokeWidth="18" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - v / 100)}
        />
      </svg>
      <div className="val"><b>{v}</b></div>
    </div>
  );
}
