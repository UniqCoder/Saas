// Known apps → category. Used to roast precisely and to keep share links free of arbitrary text.
export type Cat =
  | "shortform" | "video" | "social" | "chat" | "game" | "dating" | "shop"
  | "news" | "music" | "ott" | "study" | "work" | "browser" | "money" | "food" | "other";

export const APPS: { id: number; name: string; cat: Cat; alias?: string[] }[] = [
  { id: 1, name: "Instagram", cat: "shortform", alias: ["insta"] },
  { id: 2, name: "TikTok", cat: "shortform" },
  { id: 3, name: "YouTube", cat: "video", alias: ["youtube shorts"] },
  { id: 4, name: "Snapchat", cat: "social" },
  { id: 5, name: "Facebook", cat: "social" },
  { id: 6, name: "X", cat: "news", alias: ["twitter"] },
  { id: 7, name: "Reddit", cat: "news" },
  { id: 8, name: "WhatsApp", cat: "chat", alias: ["whatsapp business"] },
  { id: 9, name: "Telegram", cat: "chat" },
  { id: 10, name: "Discord", cat: "chat" },
  { id: 11, name: "Messages", cat: "chat", alias: ["imessage"] },
  { id: 12, name: "Threads", cat: "social" },
  { id: 13, name: "Pinterest", cat: "social" },
  { id: 14, name: "LinkedIn", cat: "work" },
  { id: 15, name: "Moj", cat: "shortform" },
  { id: 16, name: "Josh", cat: "shortform" },
  { id: 17, name: "ShareChat", cat: "shortform" },
  { id: 18, name: "Netflix", cat: "ott" },
  { id: 19, name: "Prime Video", cat: "ott", alias: ["amazon prime video"] },
  { id: 20, name: "Hotstar", cat: "ott", alias: ["jiohotstar", "disney+ hotstar", "jiocinema"] },
  { id: 21, name: "Spotify", cat: "music" },
  { id: 22, name: "JioSaavn", cat: "music" },
  { id: 23, name: "YouTube Music", cat: "music" },
  { id: 24, name: "BGMI", cat: "game", alias: ["battlegrounds"] },
  { id: 25, name: "PUBG", cat: "game" },
  { id: 26, name: "Free Fire", cat: "game", alias: ["free fire max"] },
  { id: 27, name: "Clash of Clans", cat: "game" },
  { id: 28, name: "Clash Royale", cat: "game" },
  { id: 29, name: "Candy Crush", cat: "game", alias: ["candy crush saga"] },
  { id: 30, name: "Ludo King", cat: "game" },
  { id: 31, name: "Subway Surfers", cat: "game" },
  { id: 32, name: "Roblox", cat: "game" },
  { id: 33, name: "Minecraft", cat: "game" },
  { id: 34, name: "Call of Duty", cat: "game" },
  { id: 35, name: "Tinder", cat: "dating" },
  { id: 36, name: "Bumble", cat: "dating" },
  { id: 37, name: "Hinge", cat: "dating" },
  { id: 38, name: "Amazon", cat: "shop", alias: ["amazon shopping"] },
  { id: 39, name: "Flipkart", cat: "shop" },
  { id: 40, name: "Myntra", cat: "shop" },
  { id: 41, name: "Meesho", cat: "shop" },
  { id: 42, name: "Zomato", cat: "food" },
  { id: 43, name: "Swiggy", cat: "food" },
  { id: 44, name: "Blinkit", cat: "food" },
  { id: 45, name: "Zepto", cat: "food" },
  { id: 46, name: "Chrome", cat: "browser", alias: ["google chrome"] },
  { id: 47, name: "Safari", cat: "browser" },
  { id: 48, name: "Google", cat: "browser" },
  { id: 49, name: "Gmail", cat: "work" },
  { id: 50, name: "Slack", cat: "work" },
  { id: 51, name: "Teams", cat: "work", alias: ["microsoft teams"] },
  { id: 52, name: "Notion", cat: "work" },
  { id: 53, name: "Duolingo", cat: "study" },
  { id: 54, name: "Kindle", cat: "study" },
  { id: 55, name: "Physics Wallah", cat: "study", alias: ["pw"] },
  { id: 56, name: "Unacademy", cat: "study" },
  { id: 57, name: "ChatGPT", cat: "study" },
  { id: 58, name: "Claude", cat: "study" },
  { id: 59, name: "PhonePe", cat: "money" },
  { id: 60, name: "Google Pay", cat: "money", alias: ["gpay"] },
  { id: 61, name: "Paytm", cat: "money" },
  { id: 62, name: "Groww", cat: "money" },
  { id: 63, name: "Zerodha", cat: "money", alias: ["kite"] },
  { id: 64, name: "Dream11", cat: "game" },
  { id: 65, name: "Cricbuzz", cat: "news" },
  { id: 66, name: "Inshorts", cat: "news" },
  { id: 67, name: "Truecaller", cat: "chat" },
  { id: 68, name: "Phone", cat: "chat" },
  { id: 69, name: "Camera", cat: "other" },
  { id: 70, name: "Photos", cat: "other", alias: ["gallery"] },
  { id: 71, name: "Settings", cat: "other" },
  { id: 72, name: "Twitch", cat: "video" },
  { id: 73, name: "MX Player", cat: "ott" },
  { id: 74, name: "Wattpad", cat: "study" },
  { id: 75, name: "Pocket FM", cat: "music" },
];

export const byId = (id: number) => APPS.find((a) => a.id === id);

function lev(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** Fuzzy match an OCR'd label to a known app. */
export function matchApp(raw: string) {
  const s = raw.toLowerCase().replace(/[^a-z0-9+ ]/g, " ").replace(/\s+/g, " ").trim();
  if (s.length < 1) return null;
  let best: (typeof APPS)[number] | null = null;
  let bestD = 99;
  for (const a of APPS) {
    for (const n of [a.name, ...(a.alias ?? [])]) {
      const t = n.toLowerCase();
      if (s === t) return a;
      if (t.length >= 4 && (s.startsWith(t + " ") || s.endsWith(" " + t))) return a;
      const d = lev(s, t);
      const tol = t.length <= 4 ? 0 : t.length <= 7 ? 1 : 2;
      if (d <= tol && d < bestD) { best = a; bestD = d; }
    }
  }
  return best;
}
