// Backend base URL. Empty = same origin (Cloudflare). On Vercel set NEXT_PUBLIC_API_URL to the Render URL.
export const API = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
