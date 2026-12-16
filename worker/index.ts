// Cloudflare option: Worker serves the static site + the API (alternative to Render + Vercel).
import { handleApi, type Env as ApiEnv } from "../api/core";

import { sendClubReminders } from "../api/club";
import { storage } from "../api/store";

interface Env extends ApiEnv {
  ASSETS: Fetcher;
  ROAST_LIMIT?: RateLimit; // optional Workers rate-limit binding
}

export default {
  async scheduled(_controller: ScheduledController, env: Env) {
    const redis = storage(env);
    if (redis) {
      const result = await sendClubReminders(redis, env);
      if (result.failed) console.error("Club reminder delivery failures", result.failed);
    }
  },
  async fetch(req: Request, env: Env): Promise<Response> {
    const ip = req.headers.get("cf-connecting-ip") ?? "anon";
    const res = await handleApi(req, env, {
      limit: env.ROAST_LIMIT ? async (key) => (await env.ROAST_LIMIT!.limit({ key })).success : undefined,
    }, ip);
    return res ?? env.ASSETS.fetch(req);
  },
} satisfies ExportedHandler<Env>;
