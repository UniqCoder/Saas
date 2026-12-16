import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const scratch = await mkdtemp(join(tmpdir(), "roast-api-test-"));
try {
  const outfile = join(scratch, "api.cjs");
  await build({ entryPoints: ["api/core.ts"], outfile, bundle: true, platform: "node", format: "cjs" });
  const { handleApi } = (await import(pathToFileURL(outfile))).default;

  await test("captured purchase survives generation failure and concurrent recovery", async () => {
    const redis = new Map();
    let orders = 0;
    let generations = 0;
    let captured = false;
    let aiStarted;
    let finishAi;
    const generating = new Promise((resolve) => { aiStarted = resolve; });
    const generationDone = new Promise((resolve) => { finishAi = resolve; });
    const original = globalThis.fetch;
    const content = {
      archetype: "Test archetype", archetype_desc: "Test description", sections: [],
      triggers: [], seven_day_plan: [], reclaimed: "Test reclaimed", final_verdict: "Test verdict",
    };

    globalThis.fetch = async (input, init) => {
      const url = new URL(input instanceof Request ? input.url : input);
      if (url.host === "redis.test") {
        const [op, ...args] = JSON.parse(init.body);
        const [key, value, flag] = args;
        if (op === "GET") return Response.json({ result: redis.get(key) ?? null });
        if (op === "SET") {
          if (flag === "NX" && redis.has(key)) return Response.json({ result: null });
          redis.set(key, value);
          return Response.json({ result: "OK" });
        }
        assert.equal(op, "EVAL");
        const [script, size, ...parts] = args;
        const [lock, resource, owner, entry] = parts;
        if (script.includes("HINCRBY")) return Response.json({ result: 1 });
        if (size === 1) return Response.json({ result: Number(redis.get(lock) === resource && redis.delete(lock)) });
        if (redis.get(lock) !== owner) return Response.json({ result: 0 });
        redis.set(resource, entry);
        redis.delete(lock);
        return Response.json({ result: 1 });
      }
      if (url.pathname === "/v1/orders") {
        orders++;
        return Response.json({ id: "order_test" });
      }
      if (url.pathname === "/v1/orders/order_test/payments") {
        return Response.json({ items: [{ status: captured ? "captured" : "failed", currency: "INR", amount: 4900 }] });
      }
      if (url.pathname === "/v1/messages") {
        generations++;
        if (generations === 1) return Response.json({ error: { type: "api_error", message: "test outage" } }, { status: 500 });
        aiStarted();
        await generationDone;
        return Response.json({
          type: "message", id: "msg_test", role: "assistant", model: "claude-test", stop_reason: "end_turn",
          content: [{ type: "text", text: JSON.stringify(content) }], usage: { input_tokens: 1, output_tokens: 1 },
        });
      }
      throw new Error("Unexpected test HTTP request: " + url);
    };

    const env = {
      UPSTASH_REDIS_REST_URL: "https://redis.test", UPSTASH_REDIS_REST_TOKEN: "mock",
      RAZORPAY_KEY_ID: "mock", RAZORPAY_KEY_SECRET: "mock", ANTHROPIC_API_KEY: "mock",
    };
    const recovery = "a".repeat(64);
    const checkout = { currency: "INR", recovery, vibe: "savage", data: { total_minutes: 250, pickups: null, notifications: null, apps: [] } };
    const post = (path, body) => handleApi(new Request("https://roast.test/api/" + path, {
      method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" },
    }), env);

    try {
      assert.equal((await post("checkout", checkout)).status, 200);
      assert.equal((await post("checkout", checkout)).status, 200);
      assert.equal(orders, 1);
      assert.equal((await post("autopsy", { recovery: "b".repeat(64) })).status, 404);
      assert.equal((await post("autopsy", { recovery })).status, 402);
      captured = true;
      assert.equal((await post("autopsy", { recovery })).status, 500);
      const retry = post("autopsy", { recovery });
      await Promise.race([generating, retry.then(async (response) => assert.fail(await response.clone().text()))]);
      const simultaneous = await post("autopsy", { recovery });
      assert.equal(simultaneous.status, 202);
      finishAi();
      assert.deepEqual(await (await retry).json(), { autopsy: content });
      assert.deepEqual(await (await post("autopsy", { recovery })).json(), { autopsy: content });
      assert.equal(generations, 2);
      assert.equal(orders, 1);
      assert.ok([...redis.values()].every((value) => !String(value).includes("total_minutes")));
    } finally {
      finishAi();
      globalThis.fetch = original;
    }
  });
  const parserFile = join(scratch, "parse.cjs");
  await build({ entryPoints: ["lib/parse.ts"], outfile: parserFile, bundle: true, platform: "node", format: "cjs" });
  const { parseScreenTime } = (await import(pathToFileURL(parserFile))).default;
  await test("OCR parser distinguishes daily totals from chart and day-over-day values", () => {
    const samsung = parseScreenTime(["Digital Wellbeing", "Th34m", "1 h 36 m less than yesterday", "Instagram 38m"].join("\n"));
    assert.equal(samsung.totalMinutes, 94);
    assert.equal(samsung.apps[0].minutes, 38);
    assert.equal(samsung.explicitTotal, true);
    const ios = parseScreenTime(["Week Day", "Screen Time", "Today, 13 February", "4h 30m", "1h 32m 26m 17m", "Chrome 1h 26m"].join("\n"));
    assert.equal(ios.totalMinutes, 270);
    assert.equal(ios.weekly, false);
    assert.equal(ios.apps[0].minutes, 86);
    assert.equal(ios.explicitTotal, true);
  });
} finally {
  await rm(scratch, { recursive: true, force: true });
}
