export const VIBES = {
  savage: { label: "Savage", emoji: "🔥", blurb: "No mercy. Pure violence." },
  desi: { label: "Desi Parent", emoji: "🩴", blurb: "Hinglish. Chappal-level disappointment." },
  therapist: { label: "Burnt-out Therapist", emoji: "🛋️", blurb: "Clinical. Tired. Correct." },
  unhinged: { label: "Gen Z Unhinged", emoji: "🧌", blurb: "Lowercase. Feral. No cap." },
} as const;
export type Vibe = keyof typeof VIBES;

export type Autopsy = {
  archetype: string;
  archetype_desc: string;
  sections: { title: string; body: string }[];
  triggers: { trigger: string; fix: string }[];
  seven_day_plan: string[];
  reclaimed: string;
  final_verdict: string;
};
