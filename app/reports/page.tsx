import { FREE_BETA } from "@/lib/release";
import { Nav, Footer } from "@/components/Chrome";
import { SavedReports } from "@/components/SavedReports";

export default function ReportsPage() {
  if (FREE_BETA) return <><Nav /><main className="wrap" style={{ paddingBlock: 40 }}><h1 className="display app-title">Free beta</h1><p>Paid reports are paused during the free beta.</p><a href="/roast/" className="btn pink">Get a free roast</a></main><Footer /></>;
  return <><Nav /><main className="wrap" style={{ paddingBlock: 40 }}><SavedReports /></main><Footer /></>;
}
