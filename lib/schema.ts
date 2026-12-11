import { z } from "zod";

export const VIBES = {
  savage: { label: "Savage", emoji: "🔥", blurb: "No mercy. Pure violence." },
  desi: { label: "Desi Parent", emoji: "🩴", blurb: "Hinglish. Chappal-level disappointment." },
  therapist: { label: "Burnt-out Therapist", emoji: "🛋️", blurb: "Clinical. Tired. Correct." },
  unhinged: { label: "Gen Z Unhinged", emoji: "🧌", blurb: "Lowercase. Feral. No cap." },
} as const;
export type Vibe = keyof typeof VIBES;
export const VibeSchema = z.enum(["savage", "desi", "therapist", "unhinged"]);

export const RoastSchema = z.object({
  is_screen_time: z
    .boolean()
    .describe("true only if the image is a phone screen-time / digital wellbeing screenshot"),
  total_daily: z.string().describe('Daily average or total as shown, e.g. "7h 42m". "unknown" if not visible'),
  score: z.number().int().describe("Brain rot score 0-100. 100 = fully rotted"),
  tier: z.string().describe('Short funny rank name, 2-4 words, e.g. "Terminally Online"'),
  headline: z.string().describe("One killer roast line, max 140 chars. The line people screenshot"),
  roasts: z.array(z.string()).describe("4 roast lines, each max 160 chars, each about a specific app or pattern seen"),
  top_apps: z
    .array(
      z.object({
        name: z.string(),
        time: z.string().describe('e.g. "3h 12m"'),
        burn: z.string().describe("A 3-8 word burn for this app"),
      }),
    )
    .describe("Up to 5 apps visible in the screenshot, highest usage first"),
  equivalent: z
    .string()
    .describe('What this time equals per year in something absurd/real, e.g. "≈ 41 full days, or 3 Duolingo streaks you abandoned"'),
  prescription: z.string().describe("One genuinely useful, short fix, still in voice"),
});
export type Roast = z.infer<typeof RoastSchema>;

export const AutopsySchema = z.object({
  archetype: z.string().describe('Psychological archetype name, e.g. "The Anxious Refresher"'),
  archetype_desc: z.string().describe("2-3 sentences on what this archetype is"),
  sections: z
    .array(z.object({ title: z.string(), body: z.string() }))
    .describe("5 sections: Cause of Death, Dopamine Map, The Avoidance Pattern, Social Comparison Index, Prognosis"),
  triggers: z
    .array(z.object({ trigger: z.string(), fix: z.string() }))
    .describe("3 likely triggers inferred from the app mix, each with a concrete fix"),
  seven_day_plan: z.array(z.string()).describe("7 items, one per day, short concrete actions"),
  reclaimed: z.string().describe("What they could do with the time if they cut 50%, specific and motivating"),
  final_verdict: z.string().describe("One closing line, funny but kind"),
});
export type Autopsy = z.infer<typeof AutopsySchema>;

/** What travels inside a share link / card. Keep it small. */
export type SharePayload = {
  s: number; // score
  t: string; // tier
  h: string; // headline
  d: string; // daily total
  v: Vibe;
  a: { n: string; m: string }[]; // top 3 apps
};
