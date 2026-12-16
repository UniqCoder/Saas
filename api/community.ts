import { z } from "zod";
import { json } from "./http";
import { digest, token, type Redis } from "./store";

const events = ["upload", "review", "roast", "share", "checkout", "report", "ocr_error", "report_error", "referral", "service_error"] as const;
const Event = z.enum(events);
const Week = 7 * 86400;
const groupCode = z.string().regex(/^[a-f0-9]{16}$/);
const location = z.string().trim().min(2).max(65).regex(/^[\p{L}\p{M}\p{N} .'-]+$/u);
const Board = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("friends"), code: groupCode }),
  z.object({ kind: z.enum(["college", "city"]), place: location }),
]);
const Entry = z.object({ board: Board, member: z.string().regex(/^[a-f0-9]{64}$/), score: z.number().int().min(0).max(100) });

export function utcWeek(now = new Date()) {
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  day.setUTCDate(day.getUTCDate() - day.getUTCDay());
  return day.toISOString().slice(0, 10);
}

export async function countEvent(redis: Redis, event: typeof events[number]) {
  const day = new Date().toISOString().slice(0, 10);
  await redis.command("EVAL", "redis.call('HINCRBY', KEYS[1], ARGV[1], 1); redis.call('EXPIRE', KEYS[1], 7776000); return 1", 1, "events:" + day, event);
}

async function boardKey(board: z.infer<typeof Board>, redis: Redis) {
  if (board.kind === "friends") {
    if (!(await redis.get<boolean>("group:" + board.code))) return null;
    return "board:friends:" + board.code;
  }
  return "board:" + board.kind + ":" + utcWeek() + ":" + await digest(board.place.normalize("NFKC").toLowerCase().replace(/\s+/g, " "));
}

export async function community(path: string, req: Request, redis: Redis, adminSecret?: string) {
  const raw = await req.json().catch(() => null);
  if (path === "event") {
    const parsed = Event.safeParse(z.object({ event: z.unknown() }).safeParse(raw).data?.event);
    if (!parsed.success || parsed.data === "service_error" || parsed.data === "report") return json({ error: "Unknown event" }, 400);
    await countEvent(redis, parsed.data);
    return json({ ok: true });
  }
  if (path === "metrics") {
    if (!adminSecret || req.headers.get("authorization") !== "Bearer " + adminSecret) return json({ error: "Forbidden" }, 403);
    const days = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - i * 86400000).toISOString().slice(0, 10));
    return json({ days: await Promise.all(days.map(async (date) => ({ date, counts: await redis.command("HGETALL", "events:" + date) }))) });
  }
  if (path === "group") {
    const code = token().slice(0, 16);
    await redis.set("group:" + code, true, 30 * 86400);
    return json({ code }, 201);
  }
  if (path === "leaderboard-entry" || path === "leaderboard-remove") {
    const parsed = Entry.safeParse(raw);
    if (!parsed.success) return json({ error: "Choose a board and enter a valid score." }, 400);
    const { board, member, score } = parsed.data;
    const key = await boardKey(board, redis);
    if (!key) return json({ error: "This invite has expired." }, 404);
    const id = (await digest(key + ":" + member)).slice(0, 16);
    if (path === "leaderboard-remove") await redis.command("ZREM", key, id);
    else await redis.command("EVAL", "redis.call('ZADD', KEYS[1], ARGV[1], ARGV[2]); redis.call('EXPIRE', KEYS[1], ARGV[3]); return 1", 1, key, score, id, board.kind === "friends" ? 30 * 86400 : Week * 2);
    return json({ id });
  }
  const board = Board.safeParse(raw);
  if (!board.success) return json({ error: "Choose a board." }, 400);
  const key = await boardKey(board.data, redis);
  if (!key) return json({ error: "This invite has expired." }, 404);
  const values = await redis.command<string[]>("ZREVRANGE", key, 0, 29, "WITHSCORES");
  const entries = values.filter((_, i) => i % 2 === 0).map((id, i) => ({ id, score: Number(values[i * 2 + 1]) }));
  return json({ entries });
}
