import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";

export const hasAI = () => Boolean(process.env.ANTHROPIC_API_KEY);

let _client: Anthropic | null = null;
const client = () => (_client ??= new Anthropic());

// Models that accept server-side refusal fallbacks.
const FALLBACK_MODELS = new Set([
  "claude-opus-5-5",
  "claude-opus-5",
  "claude-sonnet-5-5",
  "claude-fable-5-2",
  "claude-fable-5-1",
]);

export type ImageInput = { mediaType: "image/png" | "image/jpeg" | "image/webp"; base64: string };

export class RoastRefusedError extends Error {}

export async function visionJSON<S extends z.ZodType>(opts: {
  model: string;
  system: string;
  image: ImageInput;
  instruction: string;
  schema: S;
  effort: "low" | "medium" | "high";
  maxTokens: number;
}): Promise<z.infer<S>> {
  const useFallback = FALLBACK_MODELS.has(opts.model);
  const res = await client().beta.messages.parse({
    model: opts.model,
    max_tokens: opts.maxTokens,
    system: opts.system,
    ...(useFallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
    output_config: { effort: opts.effort, format: betaZodOutputFormat(opts.schema) },
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: opts.image.mediaType, data: opts.image.base64 } },
          { type: "text", text: opts.instruction },
        ],
      },
    ],
  });

  if (res.stop_reason === "refusal") throw new RoastRefusedError("refused");
  if (!res.parsed_output) throw new Error(`no parsed output (stop_reason=${res.stop_reason})`);
  return res.parsed_output as z.infer<S>;
}

export { Anthropic };
