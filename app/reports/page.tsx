import { Nav, Footer } from "@/components/Chrome";
import { SavedReports } from "@/components/SavedReports";

export default function ReportsPage() {
  return <><Nav /><main className="wrap" style={{ paddingBlock: 40 }}><SavedReports /></main><Footer /></>;
}
