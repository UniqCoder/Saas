// Zero-cost roast generator: no AI call. Deterministic per (data, vibe, seed) so share links can rebuild the same roast.
import type { Cat } from "./apps";
import { byId } from "./apps";
import { fmt, type Parsed, type ParsedApp } from "./parse";
import type { Vibe } from "./schema";

export type Roast = {
  score: number;
  tier: string;
  headline: string;
  roasts: string[];
  topApps: { name: string; time: string; burn: string }[];
  totalDaily: string;
  equivalent: string;
  prescription: string;
};

type Lines = string[];
type Band = 0 | 1 | 2 | 3;

/* ---------------- rng ---------------- */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed: number) {
  let a = seed || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T,>(r: () => number, arr: T[]) => arr[Math.floor(r() * arr.length)];

/* ---------------- score ---------------- */
const ROT: Partial<Record<Cat, number>> = { shortform: 1, social: 0.8, video: 0.6, game: 0.6, dating: 0.7, news: 0.6, ott: 0.4, shop: 0.5 };
const GOOD: Partial<Record<Cat, number>> = { study: 1, work: 0.6, music: 0.3, money: 0.2 };

export function brainRotScore(p: Parsed) {
  const h = p.totalMinutes / 60;
  let s = 100 * (1 - Math.exp(-h / 4.2));
  const tot = Math.max(1, p.apps.reduce((a, x) => a + x.minutes, 0));
  const rot = p.apps.reduce((a, x) => a + (ROT[x.cat] ?? 0) * x.minutes, 0) / tot;
  const good = p.apps.reduce((a, x) => a + (GOOD[x.cat] ?? 0) * x.minutes, 0) / tot;
  s += rot * 12 - good * 18;
  if (p.pickups && p.pickups > 80) s += Math.min(8, (p.pickups - 80) / 10);
  return Math.round(Math.max(3, Math.min(99, s)));
}
const band = (s: number): Band => (s >= 80 ? 3 : s >= 55 ? 2 : s >= 30 ? 1 : 0);

const TIERS: Record<Band, string[]> = {
  0: ["Suspiciously Healthy", "Probably Lying", "Touches Grass Daily", "NPC With Discipline"],
  1: ["Casual Scroller", "Mildly Cooked", "Recreational Doomscroller", "Part-time Goblin"],
  2: ["Certified Cooked", "Reel Estate Agent", "Thumb Athlete", "Professional Procrastinator"],
  3: ["Terminally Online", "Brain Fully Fried", "Final Boss of Scrolling", "Wi-Fi Dependent Lifeform"],
};

/* ---------------- headlines ---------------- */
const HEAD: Record<Vibe, Record<Band, Lines>> = {
  savage: {
    0: [
      "{t} a day? Either you're a monk or you screenshotted your grandma's phone.",
      "Only {t} of screen time. Congrats, you're the friend nobody can reach.",
      "{t} daily. Your phone is basically a very expensive paperweight. Respect, sadly.",
    ],
    1: [
      "{t} a day. Not addicted, just emotionally attached to {app}.",
      "{t} daily and you still say 'I don't even use my phone that much'.",
      "{t} a day. You're not cooked yet, but the oven is definitely preheated.",
    ],
    2: [
      "{t} a day on your phone and your biggest achievement is knowing every {app} trend before your friends.",
      "{t} daily. If scrolling burned calories you'd be a fitness influencer by now.",
      "{t} a day. Your thumb has a better work ethic than you do.",
    ],
    3: [
      "{t} a day. That's not screen time, that's a full-time job at {app} with zero salary.",
      "{t} daily. Your phone battery has more life in it than your social life.",
      "{t} a day. At this point {app} should be paying you rent for living there.",
      "{t} a day. Even your phone needs a break from you.",
    ],
  },
  desi: {
    0: [
      "Sirf {t}? Beta sach bolo, kiska phone ka screenshot hai yeh?",
      "{t} a day. Sharma ji ka beta bhi itna sanskari nahi hai. Shabaash.",
      "Sirf {t}. Mummy ko dikhao, aaj dinner mein extra roti milegi.",
    ],
    1: [
      "{t} roz? Itne mein toh ek chapter khatam ho jaata, beta.",
      "{t} daily. Abhi bach sakte ho. Chappal abhi drawer mein hi hai.",
      "{t} a day aur result aane pe bolte ho 'paper tough tha'.",
    ],
    2: [
      "{t} roz phone pe? Beta, padhai pe itna time dete toh aaj Sharma ji tumse jealous hote.",
      "{t} daily. Bijli ka bill tumhare phone charger se hi aata hai, pata hai?",
      "{t} roz. Rishtedaar poochenge 'kya karta hai beta?' Hum bolenge '{app} chalata hai'.",
    ],
    3: [
      "{t} roz?! Beta tum phone chala rahe ho ya phone tumhe chala raha hai?",
      "{t} daily. Is speed se toh {app} wale tumhe naukri de denge, ghar wale nahi denge.",
      "{t} a day. Shaadi ke biodata mein hobby likhenge: 'Scrolling, professional level'.",
      "{t} roz. Ab toh chappal bhi thak gayi hai, beta.",
    ],
  },
  therapist: {
    0: [
      "Patient reports {t} of daily use. I have nothing to write. This has never happened before.",
      "{t} daily. Clinically boring. Please leave, other patients need me.",
      "Patient presents with {t} screen time and an unsettling level of self-control.",
    ],
    1: [
      "Patient reports {t} daily usage and insists it's 'mostly for work'. Noted. Doubted.",
      "{t} a day. Early-stage scrolling. Prognosis: fine, if you stop lying to yourself.",
      "Patient uses {app} as an emotional support app. Mild. Manageable. For now.",
    ],
    2: [
      "Patient presents with acute {app} dependency and a thumb with more cardio than the rest of the body.",
      "{t} daily. Patient describes this as 'relaxing'. Patient is not relaxed.",
      "Patient spends {t} a day avoiding one email. Classic.",
    ],
    3: [
      "{t} daily. Patient no longer uses the phone. The phone uses the patient.",
      "Session notes: {t} a day, primarily {app}. I recommend touching grass, ideally a whole field.",
      "Patient reports {t} of screen time. I am also tired. We are both tired.",
      "{t} daily. Diagnosis: chronically online. Treatment: unclear. Copay: due.",
    ],
  },
  unhinged: {
    0: [
      "{t}?? bestie are you ok. go back online. we miss you",
      "only {t} a day. that's lowkey suspicious. are you a fed",
      "{t} daily. main character who actually touches grass. weird flex but ok",
    ],
    1: [
      "{t} a day. not cooked. just lightly toasted fr",
      "{t} daily and you call yourself 'not a phone person'. delulu era",
      "{t} a day. mid rot. like a 6/10 brain. it's giving 'trying'",
    ],
    2: [
      "{t} a day on {app}. your brain is running on 2% and vibes",
      "{t} daily. bro has the attention span of a reel with no hook",
      "{t} a day. you're not chronically online you're chronically on {app} which is worse",
    ],
    3: [
      "{t} a day. bestie your brain isn't rotting it's fully composted",
      "{t} daily on {app}. negative aura points. -10000. no recovery arc",
      "{t} a day. touch grass? you need to touch a whole forest",
      "{t} a day. the algorithm knows you better than your mom fr",
    ],
  },
};

/* ---------------- per-category lines ---------------- */
const CAT: Record<Vibe, Partial<Record<Cat, Lines>>> = {
  savage: {
    shortform: [
      "{app} {t}. You're not 'staying updated', you're watching strangers' vacations like it's an unpaid internship.",
      "{app} for {t}. 15-second videos, 0-second attention span. Efficient.",
      "{t} on {app}. You've seen more dance trends than sunsets this year.",
    ],
    video: [
      "{app} {t}. Watching 'how to stop procrastinating' is procrastinating with extra steps.",
      "{t} of {app}. You've watched 3 hours of a guy reviewing a phone you'll never buy.",
    ],
    social: [
      "{app} {t}. Keeping up with people you'd cross the road to avoid in real life.",
      "{t} on {app}. Your streaks are healthier than any of your actual relationships.",
    ],
    chat: [
      "{app} {t}. Most of it was typing 'haha', deleting it, and leaving them on seen.",
      "{t} on {app}. 47 group chats, 0 plans that actually happened.",
    ],
    game: [
      "{app} {t}. Your rank went up. Your life didn't.",
      "{t} on {app}. Imagine putting this grind into literally anything else.",
    ],
    dating: [
      "{app} {t}. That's not dating, that's a full-time job in rejection.",
      "{t} swiping on {app}. Your thumb has been in more relationships than you.",
    ],
    shop: ["{app} {t}. 'Just browsing' — said the cart with 23 items.", "{t} on {app}. Window shopping, but the window is your bank balance."],
    news: [
      "{app} {t}. Arguing with strangers about things neither of you understand.",
      "{t} on {app}. You know every controversy and zero solutions.",
    ],
    ott: ["{app} {t}. 'One more episode' has been lying to you since 2019.", "{t} of {app}. You've finished 4 series and 0 tasks."],
    food: ["{t} on {app}. Spending more time choosing food than eating it.", "{app} {t}. Your delivery guy knows your address better than your friends."],
    music: ["{app} {t}. At least your ears are being productive."],
    study: ["{app} {t}. Okay, fine. This one's actually respectable. Don't get used to the compliment."],
    work: ["{app} {t}. Being 'busy' on {app} isn't the same as being productive, champ."],
    browser: ["{app} {t}. 64 tabs open and not one of them is the thing you were supposed to do."],
    money: ["{app} {t}. Checking your balance won't make it go up, bro."],
    other: ["{app} {t}. I don't even know what this app is and I'm still disappointed."],
  },
  desi: {
    shortform: [
      "{app} pe {t}? Beta, reels dekh ke koi IAS nahi bana aaj tak.",
      "{t} {app} pe. Dance ke reels dekhte ho, shaadi mein naachne bolo toh sharma jaate ho.",
      "{app} {t}. Itna scroll karte ho, thoda ghar ka jhaadu bhi lagwa do.",
    ],
    video: [
      "{app} pe {t}. 'Educational video' bolke 2 ghante unboxing dekh rahe ho.",
      "{t} {app} pe. Tumhare liye sabse bada tutor YouTube hai, aur sabse bada distraction bhi.",
    ],
    social: ["{app} pe {t}. Duniya bhar se connected, ghar walon se disconnected.", "{t} {app} pe. Itne followers hain, ghar pe ek glass paani laane wala nahi."],
    chat: [
      "{app} pe {t}. Family group mein good morning forward nahi karte, baaki sab karte ho.",
      "{t} {app} pe. Itni baatein dosto se, aur mummy poochein 'kya hua?' toh 'kuch nahi'.",
    ],
    game: [
      "{app} {t}. Game mein 'chicken dinner', ghar pe dal-chawal bhi khud nahi banate.",
      "{t} {app} pe. Itna dimaag padhai mein lagate toh rank game mein nahi, JEE mein aati.",
    ],
    dating: ["{app} pe {t}? Beta, rishta mummy dhoondh legi, tum padhai pe dhyaan do."],
    shop: ["{app} pe {t}. Cart mein itna samaan, aur papa ka credit card bhi cart mein daal do."],
    news: ["{app} pe {t}. Desh ki har problem pe opinion hai, apne kamre ki safai pe nahi."],
    ott: ["{app} pe {t}. Series khatam, syllabus shuru bhi nahi hua.", "{t} {app} pe. Ek episode aur, ek episode aur... board exam ka bhi ek episode hai beta."],
    food: ["{app} pe {t}? Ghar ka khana kya zeher hai?", "{t} {app} pe. Mummy ne aaj bhindi banayi hai, delete karo yeh app."],
    music: ["{app} pe {t}. Gaane sun lo, par padhai ke saath. Nahi? Theek hai, mat suno."],
    study: ["{app} pe {t}. Waah beta! ...Yeh screenshot photoshop toh nahi kiya?"],
    work: ["{app} {t}. Kaam kar rahe ho ya kaam ka natak?"],
    browser: ["{app} pe {t}. Search history dikhao zara, sab 'research' hi hai na?"],
    money: ["{app} pe {t}. Paisa dekhne se nahi badhta, kamane se badhta hai."],
    other: ["{app} pe {t}. Yeh kaunsa app hai? Mummy ko dikhana padega."],
  },
  therapist: {
    shortform: [
      "{app}: {t}. Patient experiences joy in 15-second increments. Long-form joy not detected.",
      "{t} on {app}. Patient describes this as 'unwinding'. Patient has been unwinding since March.",
    ],
    video: ["{app}: {t}. Patient watches productivity content as a substitute for productivity.", "{t} on {app}. Patient has learned 40 skills theoretically and 0 practically."],
    social: ["{app}: {t}. Patient compares own behind-the-scenes to everyone's highlight reel. Textbook.", "{t} on {app}. Social, technically. Isolated, functionally."],
    chat: ["{app}: {t}. Patient composes, deletes, and re-composes messages. Anxiety presents as 'typing…'.", "{t} on {app}. High message volume. Low emotional disclosure. Interesting."],
    game: ["{app}: {t}. Patient seeks a sense of progress unavailable in real life. Relatable. Still concerning."],
    dating: ["{app}: {t}. Patient seeks connection through an app designed to keep them single. Ironic."],
    shop: ["{app}: {t}. Retail therapy. I'd like to note I am the cheaper therapy."],
    news: ["{app}: {t}. Patient consumes outrage recreationally. Blood pressure not included in screenshot."],
    ott: ["{app}: {t}. Patient has formed parasocial bonds with fictional characters. They don't text back either."],
    food: ["{app}: {t}. Patient browses food as emotional regulation. Has not eaten. Is browsing."],
    music: ["{app}: {t}. Healthy coping mechanism. Finally, something I can work with."],
    study: ["{app}: {t}. Genuinely good. I'm writing this down so I can show my other patients."],
    work: ["{app}: {t}. Patient confuses responsiveness with productivity. Common. Exhausting."],
    browser: ["{app}: {t}. Patient opens tabs as a form of hoarding. Tabs will never be read."],
    money: ["{app}: {t}. Patient refreshes balance hoping for a different outcome. That's the definition of something."],
    other: ["{app}: {t}. I don't know this app. I'm still concerned."],
  },
  unhinged: {
    shortform: [
      "{app} {t}. ur fyp knows ur trauma better than ur therapist",
      "{t} on {app}. ur brain is literally just subway surfers gameplay now",
      "{app} {t}. the reels aren't the content anymore bestie you are",
    ],
    video: ["{app} {t}. watched a 3 hour video essay on a cartoon u never saw. iconic. unwell", "{t} on {app}. ur recommended page is a cry for help"],
    social: ["{app} {t}. lurking on ur ex's best friend's cousin. we see u", "{t} on {app}. maintaining streaks w people u literally hate. loyalty or delulu"],
    chat: ["{app} {t}. 400 unread in the group chat and u still say 'wait what happened'", "{t} on {app}. typing… stopped typing… typing… just send it coward"],
    game: ["{app} {t}. aura farming in a game. 0 aura irl", "{t} on {app}. ur rank is goated. ur sleep schedule is not"],
    dating: ["{app} {t}. swiping like it's a part time job w no salary and no matches"],
    shop: ["{app} {t}. added to cart. removed. added. that's cardio"],
    news: ["{app} {t}. chronically online opinion haver. touch grass speedrun any%"],
    ott: ["{app} {t}. 'just one ep' -> 4am -> existential crisis. classic"],
    food: ["{app} {t}. scrolled food for an hour and ordered the same thing. every time"],
    music: ["{app} {t}. main character soundtrack for a side character life. respect tho"],
    study: ["{app} {t}. wait ur actually learning?? who let u cook"],
    work: ["{app} {t}. corporate girlie/boy energy. no fun detected"],
    browser: ["{app} {t}. ur search history is a crime scene"],
    money: ["{app} {t}. refreshing the balance won't manifest money bestie"],
    other: ["{app} {t}. idk what this app is but it's giving niche"],
  },
};

const PICKUPS: Record<Vibe, Lines> = {
  savage: ["{pk} pickups a day. Your phone isn't addictive, you just treat it like a fidget spinner with Wi-Fi.", "You picked up your phone {pk} times. Nobody texts you that much. Nobody."],
  desi: ["{pk} baar phone uthaya? Itni baar toh mummy ne bhi tumhe nahi uthaya subah.", "{pk} pickups. Itni baar kitaab uthate toh kya hi baat thi."],
  therapist: ["{pk} pickups daily. Patient checks phone the way others check if the stove is off.", "{pk} pickups. Each one a tiny bet that something happened. Nothing happened."],
  unhinged: ["{pk} pickups?? ur phone is ur emotional support rectangle fr", "picked up ur phone {pk} times. nobody's texting u bestie it's just us"],
};

const TOTAL_LINES: Record<Vibe, Lines> = {
  savage: ["That's {days} full days a year. You could've learned a language. Instead you learned every audio trend.", "{days} days a year on your phone. Your phone should be listed as your roommate."],
  desi: ["Saal ke {days} din phone pe. Itne din mein toh rishtedaar bhi bhool jaate hain ki tum ho.", "{days} din saal mein! Utne din mein toh nani ke ghar 4 baar ho aate."],
  therapist: ["Annualised: {days} days. That's a long vacation you didn't enjoy.", "{days} days per year. I'd suggest spending at least one of them outside."],
  unhinged: ["{days} days a year. that's a whole semester of brain rot. no refunds", "{days} full days a year on ur phone. ur screen has seen u more than the sun"],
};

const BURN: Record<Cat, Lines> = {
  shortform: ["unpaid Reels quality tester", "professional doomscroller", "attention span: 0.4 seconds"],
  video: ["edutainment cosplay", "3x speed, 0x learning", "autoplay victim"],
  social: ["streaks with people you hate", "lurking, professionally", "highlight-reel addict"],
  chat: ["professional 'seen' leaver", "group chat lurker", "typing… forever"],
  game: ["rank up, life down", "touch grass (in-game)", "one more match liar"],
  dating: ["swipe-based cardio", "left, left, left, left", "unpaid matchmaking intern"],
  shop: ["cart is fuller than your fridge", "'just browsing'", "wishlist warrior"],
  news: ["outrage hobbyist", "comment-section lawyer", "doom, but text"],
  ott: ["'one more episode' liar", "binge champion", "autoplay hostage"],
  food: ["menu scroller", "orders the same thing anyway", "delivery app tourist"],
  music: ["main character soundtrack", "the only healthy one", "vibes curator"],
  study: ["respectfully, wow", "actually productive?!", "suspiciously smart"],
  work: ["busy ≠ productive", "inbox hostage", "corporate goblin"],
  browser: ["64 open tabs", "search history crime scene", "rabbit-hole explorer"],
  money: ["balance refresher", "watching numbers go down", "finance bro starter pack"],
  other: ["mystery app enjoyer", "niche, unwell", "unclear, but guilty"],
};

const FIX: Record<Cat, string> = {
  shortform: "Move {app} off your home screen and set a 45-minute daily limit. Your thumb deserves a rest day.",
  video: "Turn off autoplay on {app} and only watch things you searched for on purpose.",
  social: "Mute stories from anyone you wouldn't call on their birthday. {app} time halves overnight.",
  chat: "Mute every group except two on {app}. Check them on purpose, twice a day.",
  game: "Play {app} only after one real task is done. Games are a reward, not a lifestyle.",
  dating: "Cap {app} at 15 minutes a day. Quality swipes over quantity swipes.",
  shop: "Delete saved cards from {app}. Friction kills impulse.",
  news: "Unfollow 20 accounts on {app} that make you angry. Read one long article instead.",
  ott: "Turn off 'autoplay next episode' on {app}. Decide each episode, don't let it decide you.",
  food: "Pick from 3 saved favourites on {app}. Decision fatigue is real.",
  music: "Honestly fine. Maybe put the phone face-down while the music plays.",
  study: "Keep doing exactly this. Put {app} where your most-used app used to be.",
  work: "Batch {app} into 3 check-ins a day. Turn off notifications in between.",
  browser: "Close all tabs right now. If it mattered, you'll find it again.",
  money: "Check {app} once a week, on Sunday. Daily checking is just anxiety with a UI.",
  other: "Set a 30-minute limit on {app} and see if you even notice.",
};

const EQUIV: [number, string][] = [
  [8, "about one long weekend you'll never get back"],
  [20, "enough to read 15 books"],
  [40, "a whole month of your life, on a rectangle"],
  [70, "enough to learn a new language to conversational level"],
  [110, "more than a full college semester"],
  [160, "almost half a year. Of a year."],
  [9999, "more than half your waking year. Legend. Not in a good way."],
];

/* ---------------- build ---------------- */
function fill(s: string, v: Record<string, string>) {
  return s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
}

export function buildRoast(p: Parsed, vibe: Vibe, seed: number): Roast {
  const score = brainRotScore(p);
  const b = band(score);
  const r = rng(seed ^ hash(`${p.totalMinutes}|${p.apps.map((a) => a.name).join(",")}|${vibe}`));
  // separate stream so tier + headline depend only on (seed, total, vibe) → share card matches what the user saw
  const rh = rng(seed ^ hash(`${p.totalMinutes}|${vibe}|head`));
  const top: ParsedApp | undefined = p.apps[0];
  const days = Math.round((p.totalMinutes * 365) / 1440);
  const base = { t: fmt(p.totalMinutes), app: top?.name ?? "your phone", days: String(days), pk: String(p.pickups ?? 0) };

  const roasts: string[] = [];
  for (const a of p.apps.slice(0, 3)) {
    const pool = CAT[vibe][a.cat] ?? CAT[vibe].other!;
    roasts.push(fill(pick(r, pool), { ...base, app: a.name, t: fmt(a.minutes) }));
  }
  if (p.pickups && p.pickups >= 40) roasts.push(fill(pick(r, PICKUPS[vibe]), base));
  if (days >= 8) roasts.push(fill(pick(r, TOTAL_LINES[vibe]), base));

  return {
    score,
    tier: pick(rh, TIERS[b]),
    headline: fill(pick(rh, HEAD[vibe][b]), base),
    roasts: roasts.slice(0, 5),
    topApps: p.apps.slice(0, 5).map((a) => ({ name: a.name, time: fmt(a.minutes), burn: pick(r, BURN[a.cat]) })),
    totalDaily: fmt(p.totalMinutes),
    equivalent: `≈ ${days} full days a year: ${EQUIV.find(([d]) => days <= d)![1]}.`,
    prescription: fill(FIX[top?.cat ?? "other"], base),
  };
}

/* ---------------- share payload (no free text → can't be abused) ---------------- */
export type Share = { m: number; v: Vibe; s: number; p: number | null; a: [number, number][] };

export function toShare(p: Parsed, vibe: Vibe, seed: number): Share {
  return {
    m: p.totalMinutes,
    v: vibe,
    s: seed,
    p: p.pickups,
    a: p.apps.filter((x) => x.id !== null).slice(0, 3).map((x) => [x.id!, x.minutes]),
  };
}

export function fromShare(sh: Share): { parsed: Parsed; vibe: Vibe; seed: number } | null {
  const vibes: Vibe[] = ["savage", "desi", "therapist", "unhinged"];
  if (!sh || !vibes.includes(sh.v) || typeof sh.m !== "number" || sh.m < 1 || sh.m > 1440 || !Array.isArray(sh.a)) return null;
  const apps: ParsedApp[] = [];
  for (const [id, min] of sh.a.slice(0, 3)) {
    const a = byId(Number(id));
    if (a && Number(min) > 0 && Number(min) <= 1440) apps.push({ name: a.name, id: a.id, cat: a.cat, minutes: Number(min) });
  }
  const pk = typeof sh.p === "number" && sh.p >= 0 && sh.p < 2000 ? Math.round(sh.p) : null;
  return { parsed: { totalMinutes: Math.round(sh.m), apps, pickups: pk, notifications: null, weekly: false }, vibe: sh.v, seed: Number(sh.s) >>> 0 };
}

export const encodeShare = (s: Share) =>
  btoa(JSON.stringify(s)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export function decodeShare(str: string): Share | null {
  try {
    const b = str.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(b + "===".slice((b.length + 3) % 4)));
  } catch {
    return null;
  }
}
