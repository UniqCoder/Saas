export interface RedisEnv {
  UPSTASH_REDIS_REST_URL?: string;
  UPSTASH_REDIS_REST_TOKEN?: string;
}

export class Redis {
  constructor(private url: string, private token: string) {}

  async command<T>(...args: (string | number)[]): Promise<T> {
    const response = await fetch(this.url, {
      method: "POST",
      headers: { authorization: "Bearer " + this.token, "content-type": "application/json" },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Storage unavailable");
    const body = await response.json() as { result: T; error?: string };
    if (body.error) throw new Error("Storage command failed");
    return body.result;
  }

  async get<T>(key: string): Promise<T | null> {
    const value = await this.command<string | null>("GET", key);
    return value === null ? null : JSON.parse(value) as T;
  }

  set(key: string, value: unknown, seconds: number) {
    return this.command("SET", key, JSON.stringify(value), "EX", seconds);
  }

  takeLock(key: string, owner: string, seconds: number) {
    return this.command<"OK" | null>("SET", key, owner, "NX", "EX", seconds);
  }

  releaseLock(key: string, owner: string) {
    return this.command("EVAL", "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end return 0", 1, key, owner);
  }

  finishLocked(lock: string, owner: string, key: string, value: unknown, seconds: number) {
    return this.command<number>("EVAL", "if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end redis.call('SET', KEYS[2], ARGV[2], 'EX', ARGV[3]); redis.call('DEL', KEYS[1]); return 1", 2, lock, key, owner, JSON.stringify(value), seconds);
  }
}

export function storage(env: RedisEnv) {
  return env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis(env.UPSTASH_REDIS_REST_URL, env.UPSTASH_REDIS_REST_TOKEN)
    : null;
}

export function token() {
  return crypto.randomUUID().replaceAll("-", "") + crypto.randomUUID().replaceAll("-", "");
}

export async function digest(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}
