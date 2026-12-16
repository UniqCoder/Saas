import { FREE_BETA } from "@/lib/release";
import { Footer, Nav } from "@/components/Chrome";
import { Club } from "@/components/Club";

export default function ClubPage() {
  if (FREE_BETA) return <><Nav /><main className="wrap" style={{ paddingBlock: 40 }}><h1 className="display app-title">Free beta</h1><p>Weekly Roast Club is paused during the free beta.</p><a href="/roast/" className="btn pink">Get a free roast</a></main><Footer /></>;
  return <><Nav /><main className="wrap" style={{ paddingBlock: 40 }}><Club /></main><Footer /></>;
}
