// Cloudflare option: Worker serves the static site + the API (alternative to Render + Vercel).
import { handleApi, type Env as ApiEnv } from "../api/core";

interface Env extends ApiEnv {
  ASSETS: Fetcher;
  ROAST_LIMIT?: RateLimit; // optional Workers rate-limit binding
  PAYMENTS?: KVNamespace; // optional one-time-use guard for payment ids
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const ip = req.headers.get("cf-connecting-ip") ?? "anon";
    const res = await handleApi(req, env, {
      limit: env.ROAST_LIMIT ? async (key) => (await env.ROAST_LIMIT!.limit({ key })).success : undefined,
      payments: env.PAYMENTS,
    }, ip);
    return res ?? env.ASSETS.fetch(req);
  },
} satisfies ExportedHandler<Env>;
