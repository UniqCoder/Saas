// Shared (client + server) score helpers
export function scoreColor(s: number) {
  if (s >= 85) return "#FF2E63"; // hot pink — critical
  if (s >= 65) return "#FF7A1A"; // tangerine
  if (s >= 40) return "#FFD21F"; // yellow
  return "#2BD97C"; // mint — healthy
}
export function scoreLabel(s: number) {
  if (s >= 90) return "CRITICAL ROT";
  if (s >= 75) return "SEVERE ROT";
  if (s >= 55) return "MODERATE ROT";
  if (s >= 30) return "MILD ROT";
  return "SUSPICIOUSLY HEALTHY";
}
