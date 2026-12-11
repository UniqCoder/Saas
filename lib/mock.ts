import type { Autopsy, Roast, Vibe } from "./schema";

// Used when ANTHROPIC_API_KEY is not set, so the full UI works in demo mode.
const HEADLINES: Record<Vibe, string> = {
  savage: "7 hours a day on Instagram and your biggest achievement is a 2-second Reel you watched 40 times.",
  desi: "Beta, itna time padhai mein lagate toh aaj Sharma ji ka beta tumse jealous hota.",
  therapist: "Patient presents with acute Reels dependency and a thumb with more cardio than the rest of the body.",
  unhinged: "bestie your thumb has walked a marathon this week and your aura points are in the negatives fr",
};

export function mockRoast(vibe: Vibe): Roast {
  return {
    is_screen_time: true,
    total_daily: "7h 42m",
    score: 87,
    tier: "Terminally Online",
    headline: HEADLINES[vibe],
    roasts: [
      "Instagram 3h 12m. You're not 'staying updated', you're watching strangers' vacations like it's a paid internship.",
      "YouTube 1h 58m of 'productive' videos. Watching 'how to stop procrastinating' is procrastinating with extra steps.",
      "112 pickups a day. Your phone isn't addictive, you just treat it like a fidget spinner with WiFi.",
      "WhatsApp 54m. 47 of those were typing 'haha' and deleting it.",
    ],
    top_apps: [
      { name: "Instagram", time: "3h 12m", burn: "unpaid Reels quality tester" },
      { name: "YouTube", time: "1h 58m", burn: "edutainment cosplay" },
      { name: "WhatsApp", time: "54m", burn: "professional 'seen' leaver" },
      { name: "Snapchat", time: "41m", burn: "streaks with people you hate" },
    ],
    equivalent: "≈ 117 full days a year. That's a semester you spent scrolling.",
    prescription: "Move Instagram off your home screen and set a 45-min app limit. Your thumb deserves a rest day.",
  };
}

export function mockAutopsy(): Autopsy {
  return {
    archetype: "The Anxious Refresher",
    archetype_desc:
      "You don't use your phone, you check it. Every pickup is a tiny bet that something new happened. Usually nothing did.",
    sections: [
      { title: "Cause of Death", body: "Death by a thousand micro-scrolls. No single session is long; the 112 pickups are the real killer." },
      { title: "Dopamine Map", body: "Reels give you the slot-machine hit, WhatsApp gives you social reassurance, YouTube is the comfort blanket you call 'learning'." },
      { title: "The Avoidance Pattern", body: "Usage spikes look like escape hatches: when a task feels boring or hard, the thumb takes over before the brain notices." },
      { title: "Social Comparison Index", body: "High. 3 hours of curated lives a day is a lot of evidence that everyone else is winning. They aren't." },
      { title: "Prognosis", body: "Extremely curable. Your habits are loud but shallow, which means small friction changes will move the numbers fast." },
    ],
    triggers: [
      { trigger: "Boredom in 30-second gaps (queues, loading screens)", fix: "Keep a Kindle/notes app on the home screen where Instagram was." },
      { trigger: "Notification bait from group chats", fix: "Mute every group except 2. Check them on purpose, twice a day." },
      { trigger: "Bedtime scrolling", fix: "Charge the phone outside the bedroom. Buy a ₹200 alarm clock." },
    ],
    seven_day_plan: [
      "Day 1: Turn off all non-human notifications.",
      "Day 2: Move social apps into a folder on page 3.",
      "Day 3: 45-min daily limit on your #1 app.",
      "Day 4: Phone-free first hour after waking.",
      "Day 5: Delete one app you open out of habit, not joy.",
      "Day 6: Grayscale mode after 9pm.",
      "Day 7: Re-upload your screen time and get roasted again.",
    ],
    reclaimed: "Cutting 50% gives you ~1,400 hours a year: enough to get conversational in a new language, or read 40 books.",
    final_verdict: "You're not broken, your feed is just very good at its job. Time to be better at yours.",
  };
}
