// All roast copy lives here. Tokens are filled from the user's real numbers (see roastEngine.ts → facts()).
//
// Global tokens:  {t} total/day · {h} hours/day · {days} days/year on phone · {weekH} hours/week · {wake} % of waking hours
//                 {app} top app · {appT} its time · {pct} its % of total · {app2} #2 app · {t2} its time · {ratio} top÷#2
//                 {pk} pickups · {gap} awake minutes between pickups · {nt} notifications
//                 {socialList} social/short-form apps · {socialT} their combined time · {studyApp} {studyT} · {gameApp} {gameT}
//                 {foodList} · {shopList} · {datingApp} · {appCount} apps detected
// Per-app tokens (category lines): {app} {t} {pct} {yrH} hours/yr · {yrD} days/yr · {wk} per week
//                 {reels} reels/day · {km} km thumb-scrolled per year · {eps} episodes/day · {matches} matches/day
//                 {songs} songs/day · {books} books/yr that time could read
import type { Cat } from "./apps";
import type { Vibe } from "./schema";

type V = Record<Vibe, string[]>;
export type Band = 0 | 1 | 2 | 3;

/* ============================================================
 * TIERS
 * ============================================================ */
export const TIERS: Record<Band, string[]> = {
  0: ["Suspiciously Healthy", "Probably Lying", "Touches Grass Daily", "NPC With Discipline", "Monk Mode Menace", "Offline Final Boss"],
  1: ["Casual Scroller", "Mildly Cooked", "Recreational Doomscroller", "Part-time Goblin", "Lightly Toasted", "Rot In Progress"],
  2: ["Certified Cooked", "Reel Estate Agent", "Thumb Athlete", "Professional Procrastinator", "Algorithm's Favourite", "Medium-Rare Brain"],
  3: ["Terminally Online", "Brain Fully Fried", "Final Boss of Scrolling", "Wi-Fi Dependent Lifeform", "Brain Rot Grandmaster", "Screen With a Human Attached"],
};

/* ============================================================
 * HEADLINES by score band (only use tokens available in share links:
 * {t} {h} {days} {weekH} {wake} {app} {appT} {pct} {app2} {t2} {pk} {gap})
 * ============================================================ */
export const HEAD: Record<Vibe, Record<Band, string[]>> = {
  savage: {
    0: [
      "{t} a day? Either you're a monk or you screenshotted your grandma's phone.",
      "Only {t} of screen time. Congrats, you're the friend nobody can reach.",
      "{t} daily. Your phone is basically a very expensive paperweight. Respect, sadly.",
      "{t} a day. You're the reason group chats have 'is he alive?' messages.",
      "{t}. I came here to roast and you brought me a salad.",
      "{t} a day. Honestly disappointing. I sharpened my knives for nothing.",
    ],
    1: [
      "{t} a day. Not addicted, just emotionally attached to {app}.",
      "{t} daily and you still say 'I don't even use my phone that much'.",
      "{t} a day. You're not cooked yet, but the oven is definitely preheated.",
      "{t} daily. {app} took {appT} of it. You know exactly what you did.",
      "{t} a day. That's {weekH} hours a week. A part-time job with no paycheck.",
      "{t} daily. You're one bad week away from becoming a {app} statistic.",
    ],
    2: [
      "{t} a day. Your thumb has a better work ethic than you do.",
      "{t} daily. If scrolling burned calories you'd be a fitness influencer by now.",
      "{t} a day — {wake}% of your waking life. The phone isn't a habit, it's a roommate.",
      "{t} daily, {appT} of it on {app}. That's not a hobby, that's a relationship.",
      "{t} a day. You spend {days} days a year on your phone and 0 on your goals.",
      "{t} daily. {app} at {pct}% of your screen time. The algorithm owns you now.",
    ],
    3: [
      "{t} a day. That's not screen time, that's a full-time job at {app} with zero salary.",
      "{t} daily. Your phone battery has more life in it than your social life.",
      "{t} a day. At this point {app} should be paying you rent for living there.",
      "{t} a day. Even your phone needs a break from you.",
      "{t} daily — {wake}% of every waking hour. You're not using the phone. You're inside it.",
      "{t} a day = {days} full days a year. You're not a user, you're a resident.",
      "{appT} on {app} alone. Some people have jobs shorter than your Reels sessions.",
    ],
  },
  desi: {
    0: [
      "Sirf {t}? Beta sach bolo, kiska phone ka screenshot hai yeh?",
      "{t} a day. Sharma ji ka beta bhi itna sanskari nahi hai. Shabaash.",
      "Sirf {t}. Mummy ko dikhao, aaj dinner mein extra roti milegi.",
      "{t} roz? Beta tum theek ho na? Bukhaar toh nahi hai?",
      "Sirf {t}. Itna discipline? Shaadi ke biodata mein yeh screenshot lagayenge.",
      "{t}. Itne kam mein toh papa ka WhatsApp good morning bhi nahi hota.",
    ],
    1: [
      "{t} roz? Itne mein toh ek chapter khatam ho jaata, beta.",
      "{t} daily. Abhi bach sakte ho. Chappal abhi drawer mein hi hai.",
      "{t} a day aur result aane pe bolte ho 'paper tough tha'.",
      "{t} roz, usme {appT} {app} pe. Yeh 'bas 5 minute' tha?",
      "{t} daily. Hafte ke {weekH} ghante. Itne mein tuition ki fees wasool ho jaati.",
      "{t} roz. Abhi theek hai, par mummy ki nazar tum pe hai.",
    ],
    2: [
      "{t} roz phone pe? Beta, padhai pe itna time dete toh aaj Sharma ji tumse jealous hote.",
      "{t} daily. Bijli ka bill tumhare phone charger se hi aata hai, pata hai?",
      "{t} roz. Rishtedaar poochenge 'kya karta hai beta?' Hum bolenge '{app} chalata hai'.",
      "{appT} sirf {app} pe? Itna time toh tumne kabhi mummy se baat nahi ki.",
      "{t} roz — saal ke {days} din! Utne din mein toh 2 baar Goa ho aate.",
      "{t} daily. Phone ko hi beta bana lete hain, kam se kam woh charge pe toh rehta hai.",
    ],
    3: [
      "{t} roz?! Beta tum phone chala rahe ho ya phone tumhe chala raha hai?",
      "{t} daily. Is speed se toh {app} wale tumhe naukri de denge, ghar wale nahi denge.",
      "{t} a day. Shaadi ke biodata mein hobby likhenge: 'Scrolling, professional level'.",
      "{t} roz. Ab toh chappal bhi thak gayi hai, beta.",
      "{appT} {app} pe?! Beta, itne ghante toh papa office mein bhi nahi baithte.",
      "{t} roz. Saal ke {days} din. Nani ko bhi itna time nahi diya kabhi.",
      "{t} daily. Doctor ko dikhana padega. Phone ka nahi, tumhara.",
    ],
  },
  therapist: {
    0: [
      "Patient reports {t} of daily use. I have nothing to write. This has never happened before.",
      "{t} daily. Clinically boring. Please leave, other patients need me.",
      "Patient presents with {t} screen time and an unsettling level of self-control.",
      "{t} a day. Patient may be lying. Patient may also be a houseplant.",
      "Session cancelled. Patient at {t} a day does not require my services. Invoice sent anyway.",
      "{t} daily. I'm recommending this patient to my other patients as a cautionary tale in reverse.",
    ],
    1: [
      "Patient reports {t} daily usage and insists it's 'mostly for work'. Noted. Doubted.",
      "{t} a day. Early-stage scrolling. Prognosis: fine, if you stop lying to yourself.",
      "Patient uses {app} as an emotional support app. {appT} a day. Mild. Manageable. For now.",
      "{t} daily. Patient is on the fence. The fence is made of Reels.",
      "{t} a day. {weekH} hours weekly. Patient calls this 'barely'. Patient's definition of 'barely' is concerning.",
      "Mild symptoms. Patient's relationship with {app} is 'it's complicated'.",
    ],
    2: [
      "Patient presents with acute {app} dependency and a thumb with more cardio than the rest of the body.",
      "{t} daily. Patient describes this as 'relaxing'. Patient is not relaxed.",
      "Patient spends {t} a day avoiding one email. Classic.",
      "{t} a day, {wake}% of waking hours. Patient experiences life mostly through a 6-inch rectangle.",
      "{app}: {pct}% of total usage. Patient has outsourced their personality to an algorithm.",
      "{t} daily. Patient reports 'no time to read'. I have the receipts.",
    ],
    3: [
      "{t} daily. Patient no longer uses the phone. The phone uses the patient.",
      "Session notes: {t} a day, primarily {app}. I recommend touching grass, ideally a whole field.",
      "Patient reports {t} of screen time. I am also tired. We are both tired.",
      "{t} daily. Diagnosis: chronically online. Treatment: unclear. Copay: due.",
      "{days} days per year on the phone. Patient is technically a part-time hologram.",
      "{appT} on {app} daily. I've referred the patient to a specialist. The specialist also quit.",
      "{t} a day. Patient was asked about their hobbies and answered '{app}'. Session ended early.",
    ],
  },
  unhinged: {
    0: [
      "{t}?? bestie are you ok. go back online. we miss you",
      "only {t} a day. that's lowkey suspicious. are you a fed",
      "{t} daily. main character who actually touches grass. weird flex but ok",
      "{t} a day?? who raised you. probably someone with a garden",
      "{t}. ur aura is so clean it's honestly annoying",
      "{t} a day. ur either enlightened or ur phone is broken. no in between",
    ],
    1: [
      "{t} a day. not cooked. just lightly toasted fr",
      "{t} daily and you call yourself 'not a phone person'. delulu era",
      "{t} a day. mid rot. like a 6/10 brain. it's giving 'trying'",
      "{appT} on {app}. bestie the 'just checking' is not just checking",
      "{t} daily. {weekH} hrs a week. thats a whole part time job of vibes",
      "{t} a day. u r one viral audio away from total collapse",
    ],
    2: [
      "{t} a day on ur phone. ur brain is running on 2% and vibes",
      "{t} daily. bro has the attention span of a reel with no hook",
      "{t} a day. ur not chronically online ur chronically on {app} which is worse",
      "{pct}% of ur screen time is {app}. the algorithm has u on a leash bestie",
      "{t} daily. {wake}% of ur waking life is screen. the sun filed a missing person report",
      "{t} a day. ur thumb is in its villain era",
    ],
    3: [
      "{t} a day. bestie ur brain isn't rotting it's fully composted",
      "{t} daily on ur phone. negative aura points. -10000. no recovery arc",
      "{t} a day. touch grass? u need to touch a whole forest",
      "{t} a day. the algorithm knows u better than ur mom fr",
      "{appT} on {app} a day. that's not a habit thats ur personality",
      "{t} daily = {days} days a year. ur phone deserves a salary and a pension",
      "{t} a day. ur not online, ur the internet",
    ],
  },
};

/* ============================================================
 * PERSONAL OBSERVATIONS — triggered by the user's actual data.
 * Highest priority matches become the first roast lines.
 * ============================================================ */
export type ObsId =
  | "dominant" | "twoHeads" | "socialStack" | "studyVsRot" | "gamerStudent" | "dating" | "foodStack" | "shopStack"
  | "pickupMachine" | "pickupLow" | "notifSpam" | "workShift" | "manyApps" | "musicTop" | "ottBinge" | "newsDoom" | "chatTop";

export const OBS: Record<ObsId, V> = {
  dominant: {
    savage: [
      "{app} is {pct}% of your entire screen time. That's not an app, that's a hostage situation.",
      "{pct}% of your phone life goes to {app}. The other apps are just there for decoration.",
      "{app} takes {appT} a day — {pct}% of everything. You don't have a phone, you have a {app} machine.",
      "{yrH} hours a year on {app}. That's {yrD} full days. You could've been fluent in Japanese.",
    ],
    desi: [
      "{app} pe {pct}% time? Beta, baaki apps ko bhi thoda pyaar de do. Kitaab bhi ek app hai.",
      "{appT} roz {app} pe. Saal ke {yrD} din. Itne mein toh MBA ho jaata.",
      "{pct}% sirf {app}. Phone mein aur kuch install kyun kiya tha phir?",
      "Saal ke {yrH} ghante {app} pe! Itne ghante mummy ne tumhare liye khana banaya hai, sochna.",
    ],
    therapist: [
      "{app} accounts for {pct}% of total usage. Patient's phone is effectively a single-purpose device.",
      "Annualised {app} exposure: {yrH} hours. Patient is in a long-term relationship and doesn't know it.",
      "{pct}% {app}. Patient has a favourite child and it's an app.",
      "{appT} daily on {app}. Patient's emotional regulation strategy has a logo.",
    ],
    unhinged: [
      "{pct}% of ur screen time is {app}. ur not a user ur a shareholder",
      "{app} {appT} a day. {yrD} days a year. ur basically an employee of the month",
      "{pct}% {app}. ur other apps are in the friend zone",
      "{yrH} hours a year on {app}. bestie that's a whole season of ur life on one app",
    ],
  },
  twoHeads: {
    savage: [
      "{app} {appT} and {app2} {t2}. Two apps, one brain cell, constantly switching between them.",
      "Top two: {app} and {app2}. Together they've eaten your whole personality.",
      "{app} then {app2} then {app} again. You don't scroll, you commute between apps.",
    ],
    desi: [
      "{app} aur {app2} — dono pe ghante. Ek pe toh padhai kar lete, beta.",
      "{app} {appT}, {app2} {t2}. Ghar mein do log hain jo tumse zyada time paate hain: yeh dono apps.",
      "Pehle {app}, phir {app2}. Isi chakkar mein din nikal jaata hai, phir bolte ho 'time nahi mila'.",
    ],
    therapist: [
      "Patient alternates between {app} ({appT}) and {app2} ({t2}). Classic avoidance loop with extra steps.",
      "Two primary attachment figures identified: {app} and {app2}. Neither is a person.",
      "{app} for stimulation, {app2} for comfort. Patient has built a complete coping ecosystem.",
    ],
    unhinged: [
      "{app} → {app2} → {app} → {app2}. ur brain is a ping pong ball fr",
      "{app} and {app2} are ur parents now. sorry to ur real parents",
      "top 2 apps eating {appT} + {t2} a day. thats a duo. a toxic duo",
    ],
  },
  socialStack: {
    savage: [
      "{socialList}. {socialT} a day across all of them. You're not social, you're everywhere except real life.",
      "You need {socialList} to feel something. That's {socialT} a day of watching other people live.",
      "{socialList} — {socialT} daily. You know what your classmates ate for lunch but not what's due tomorrow.",
    ],
    desi: [
      "{socialList} — sab pe account hai. Bas ghar ke kaam ke liye account nahi hai.",
      "{socialT} roz {socialList} pe. Itne followers, phir bhi shaadi mein dance karne koi nahi bulata.",
      "{socialList}. Itne apps pe 'online' ho, phir bhi mummy ka call miss kar dete ho.",
    ],
    therapist: [
      "Social apps: {socialList}. {socialT} daily. Patient compares their behind-the-scenes to {socialT} of other people's highlights.",
      "Patient maintains presence on {socialList}. Total: {socialT}. Loneliness, but make it high-bandwidth.",
      "{socialT} across {socialList}. Patient is extremely connected and mildly lonely. Common.",
    ],
    unhinged: [
      "{socialList}. {socialT} a day. ur lurking on every platform like a cryptid",
      "{socialT} on {socialList}. ur not chronically online ur omni-online",
      "{socialList} all open?? bestie ur running a surveillance agency",
    ],
  },
  studyVsRot: {
    savage: [
      "{studyApp}: {studyT}. {app}: {appT}. Your priorities called. They're embarrassed.",
      "{studyT} on {studyApp} and {appT} on {app}. You opened the study app like it was a gym membership.",
      "You gave {studyApp} {studyT}. You gave {app} {appT}. We all know who you really love.",
    ],
    desi: [
      "{studyApp} pe {studyT}, {app} pe {appT}. Beta, yeh ratio dekh ke Sharma ji has rahe hain.",
      "Padhai wala app {studyT}, {app} {appT}. Report card mein bhi yahi ratio aayega.",
      "{studyApp} khola tha, {studyT} ke liye. Itna toh namaste karne mein lagta hai.",
    ],
    therapist: [
      "Productive use ({studyApp}): {studyT}. {app}: {appT}. Patient has intentions. Intentions are not habits.",
      "Patient opened {studyApp} for {studyT}, presumably out of guilt, then returned to {app} for {appT}.",
      "{studyApp} {studyT} vs {app} {appT}. Aspirational self vs actual self, quantified.",
    ],
    unhinged: [
      "{studyApp} {studyT} vs {app} {appT}. the study app is just there for the aesthetic",
      "u opened {studyApp} for {studyT} and called it a study session. iconic delusion",
      "{studyT} on {studyApp}. {appT} on {app}. the math is not mathing",
    ],
  },
  gamerStudent: {
    savage: [
      "{gameApp} {gameT} a day. You grind ranks, not grades.",
      "{gameT} on {gameApp}. Imagine if your exam had a battle pass.",
      "{gameApp} at {gameT} a day. Your K/D is great. Your GPA wants a word.",
    ],
    desi: [
      "{gameApp} pe {gameT}! Beta, chicken dinner se placement nahi hota.",
      "{gameT} {gameApp}. Game mein squad lead, ghar pe sabzi laane bhi nahi jaate.",
      "{gameApp} {gameT}. Itni strategy padhai mein lagate toh topper hote.",
    ],
    therapist: [
      "{gameApp}: {gameT}. Patient seeks clear goals and instant feedback — things real life refuses to provide.",
      "Patient levels up nightly on {gameApp} ({gameT}). Real-life XP: stagnant.",
      "{gameT} of {gameApp}. Patient has mastered a skill tree. Just not their own.",
    ],
    unhinged: [
      "{gameApp} {gameT}. aura farming in game. 0 aura irl",
      "{gameT} on {gameApp}. ur rank is cracked. ur sleep is cracked too (different way)",
      "{gameApp} {gameT} a day. u would sell ur kidney for a skin. no cap",
    ],
  },
  dating: {
    savage: [
      "{datingApp} made the list. Swiping for love while scrolling {app} for {appT}. Mixed signals.",
      "You're on {datingApp} hoping someone notices you, then spend {appT} on {app} noticing everyone else.",
      "{datingApp} in your screen time. Your thumb's been in more relationships than you.",
    ],
    desi: [
      "{datingApp}?! Beta, mummy ke paas already 4 rishte ready hain. Delete karo.",
      "{datingApp} pe time? Biodata bana dete hain, wahi zyada kaam karega.",
      "{datingApp} chala rahe ho aur ghar pe bolte ho 'padhai kar raha hoon'. Wah.",
    ],
    therapist: [
      "{datingApp} usage detected. Patient seeks connection via an app incentivised to keep them single.",
      "Patient swipes on {datingApp} for validation. Validation is not a relationship. We'll discuss.",
      "{datingApp} present. Patient's love language appears to be 'push notification'.",
    ],
    unhinged: [
      "{datingApp} on the list. swiping left on everyone and right on delusion",
      "{datingApp}?? bestie the talking stage is not a personality",
      "{datingApp} in the screen time. down bad but make it data",
    ],
  },
  foodStack: {
    savage: [
      "{foodList}. You've browsed food longer than it takes to cook it.",
      "Multiple food apps: {foodList}. You don't eat, you compare delivery fees.",
      "{foodList} in your top apps. Your kitchen is decorative.",
    ],
    desi: [
      "{foodList}?! Ghar ka khana kya zeher hai?",
      "{foodList} dono? Mummy ne aaj bhindi banayi hai, sab delete karo.",
      "Itne food apps — {foodList}. Delivery wala bhaiya ghar ka sadasya ban gaya hai.",
    ],
    therapist: [
      "Food apps ({foodList}): patient uses menus as entertainment. Hunger is optional.",
      "Patient browses {foodList} to self-soothe, then orders the same thing. Every time.",
    ],
    unhinged: [
      "{foodList}. u scrolled food for an hour and ordered the same paneer. every time",
      "{foodList} in ur top apps. ur kitchen is just a room with a fridge",
    ],
  },
  shopStack: {
    savage: [
      "{shopList}. 'Just browsing' — said the cart with 23 items.",
      "You've got {shopList} open more than your books. Window shopping, but the window is your bank balance.",
    ],
    desi: [
      "{shopList}. Papa ka credit card ko bhi cart mein daal do, wahi bacha hai.",
      "{shopList} pe ghante. Cart full, bank khaali, dimaag bhi khaali.",
    ],
    therapist: [
      "Shopping apps ({shopList}): retail therapy detected. I'd like to note I am the cheaper therapy.",
      "Patient fills carts on {shopList} for the dopamine of almost-buying. Fascinating. Expensive.",
    ],
    unhinged: [
      "{shopList}. added to cart. removed. added. that's cardio",
      "{shopList} on rotation. ur wishlist has a wishlist",
    ],
  },
  pickupMachine: {
    savage: [
      "{pk} pickups a day. That's once every {gap} minutes you're awake. Nobody texts you that much. Nobody.",
      "You pick up your phone every {gap} minutes. Goldfish have longer commitment.",
      "{pk} pickups. Your phone isn't addictive, you just treat it like a fidget spinner with Wi-Fi.",
      "{pk} pickups daily. You've unlocked your phone more times than you've unlocked your potential.",
    ],
    desi: [
      "{pk} baar phone uthaya? Itni baar toh mummy ne bhi tumhe nahi uthaya subah.",
      "Har {gap} minute mein phone? Beta, itni baar paani bhi nahi peete.",
      "{pk} pickups. Itni baar kitaab uthate toh kya hi baat thi.",
      "{pk} baar phone check. Koi call nahi aayi, koi message nahi aaya. Phir bhi.",
    ],
    therapist: [
      "{pk} pickups daily — once every {gap} waking minutes. Patient checks phone the way others check if the stove is off.",
      "{pk} pickups. Each one a tiny bet that something happened. Nothing happened.",
      "Phone checked every {gap} minutes. Patient cannot sit with a single thought for {gap} minutes.",
    ],
    unhinged: [
      "{pk} pickups?? ur phone is ur emotional support rectangle fr",
      "picking up ur phone every {gap} mins. nobody's texting u bestie it's just us",
      "{pk} unlocks a day. ur thumb has separation anxiety",
    ],
  },
  pickupLow: {
    savage: [
      "Only {pk} pickups but {t} total. You don't check your phone — you move in.",
      "{pk} pickups, {t} screen time. Every session is a hostage situation.",
    ],
    desi: ["Sirf {pk} baar uthaya, phir bhi {t}. Ek baar uthaya toh chhodte hi nahi, beta."],
    therapist: ["Low pickups ({pk}), high total ({t}). Patient doesn't snack on the phone. Patient feasts."],
    unhinged: ["only {pk} pickups but {t} total. u don't scroll u dive"],
  },
  notifSpam: {
    savage: [
      "{nt} notifications a day. Your phone screams for attention and honestly, same energy as you.",
      "{nt} notifications. You've given every app permission to interrupt your life. Every. App.",
    ],
    desi: ["{nt} notifications roz! Itni baar toh rishtedaar bhi nahi poochte 'result kab aayega?'"],
    therapist: ["{nt} notifications daily. Patient's attention is a public resource. Anyone can take some."],
    unhinged: ["{nt} notifs a day. ur phone is a slot machine that vibrates"],
  },
  workShift: {
    savage: [
      "{t} a day is longer than a full work shift. Your phone is your employer and it doesn't pay.",
      "{h} hours daily. Most people work less than that and get a salary for it.",
    ],
    desi: ["{h} ghante roz phone! Itne ghante papa office mein kaam karte hain, aur tumhe pocket money bhi dete hain."],
    therapist: ["{h} hours daily. Patient has a full-time job: being online. Benefits: none."],
    unhinged: ["{h} hrs a day. thats a 9 to 5 but the 9 to 5 is doomscrolling"],
  },
  manyApps: {
    savage: [
      "{appCount} different apps in one day. You don't have a focus problem, you have a buffet problem.",
      "{appCount} apps on rotation. You open apps like you're speedrunning the App Store.",
    ],
    desi: ["{appCount} apps ek din mein! Beta, ek kaam pe dhyaan do. Kabhi kabhi ek hi kaafi hai."],
    therapist: ["{appCount} distinct apps used daily. Patient's attention is spread thinner than hostel ghee."],
    unhinged: ["{appCount} apps in one day. ur brain has 47 tabs open and they're all playing audio"],
  },
  musicTop: {
    savage: ["Your top app is {app}. Fine. Least embarrassing thing in this screenshot. Still {appT} though."],
    desi: ["{app} sabse upar? Theek hai beta, gaane sunna acchi baat hai. Saath mein padhai bhi kar lo."],
    therapist: ["Top app: {app}. Healthy coping mechanism. Finally, something I can work with."],
    unhinged: ["top app is {app}. main character soundtrack for a side character life. respect tho"],
  },
  ottBinge: {
    savage: ["{app} for {appT}. That's about {eps} episodes a day. You've finished more seasons than semesters."],
    desi: ["{app} pe {appT} — roz {eps} episode! Board exam ka bhi ek episode hai beta."],
    therapist: ["{app}: {appT}, roughly {eps} episodes daily. Patient has parasocial bonds with fictional characters. They don't text back either."],
    unhinged: ["{app} {appT}. ~{eps} eps a day. 'just one more' has been lying to u since 2019"],
  },
  newsDoom: {
    savage: ["{app} for {appT}. You know every controversy on Earth and zero solutions to anything in your own life."],
    desi: ["{app} pe {appT}. Desh ki har problem pe opinion hai, apne kamre ki safai pe nahi."],
    therapist: ["{app}: {appT}. Patient consumes outrage recreationally. Blood pressure not included in screenshot."],
    unhinged: ["{app} {appT}. chronically online opinion haver. touch grass speedrun any%"],
  },
  chatTop: {
    savage: ["Your #1 app is {app} at {appT}. That's a lot of 'haha' for someone who never actually laughs."],
    desi: ["{app} sabse upar, {appT}! Itni baatein dosto se, aur mummy poochein 'kya hua?' toh 'kuch nahi'."],
    therapist: ["Top app: {app} ({appT}). High message volume. Low emotional disclosure. Interesting."],
    unhinged: ["{app} is ur #1 at {appT}. u type 'lmaooo' with a straight face. we know"],
  },
};

/* ============================================================
 * PER-APP CATEGORY LINES (per-app tokens)
 * ============================================================ */
export const CAT: Record<Vibe, Partial<Record<Cat, string[]>>> = {
  savage: {
    shortform: [
      "{app} {t}. You're not 'staying updated', you're watching strangers' vacations like it's an unpaid internship.",
      "{app} for {t}. That's roughly {reels} Reels a day. 15-second videos, 0-second attention span.",
      "{t} on {app}. You've seen more dance trends than sunsets this year.",
      "{app} {t} a day. Your thumb scrolls about {km} km a year. That's a marathon. Several.",
      "{t} on {app}. {yrH} hours a year of other people's lives and zero of your own.",
      "{app} {t}. You could read {books} books a year with that time. You won't. But you could.",
      "{reels} Reels a day on {app}. You've memorised more audios than formulas.",
      "{app} {t}. 'Just one more' — said {reels} times today.",
    ],
    video: [
      "{app} {t}. Watching 'how to stop procrastinating' is procrastinating with extra steps.",
      "{t} of {app}. You've watched a guy review a phone you'll never buy. Twice.",
      "{app} {t} a day. Your recommended page knows your 3am thoughts.",
      "{t} on {app}. You started with a tutorial and ended up watching a man restore a rusty knife.",
      "{app} {t}. {yrD} days a year of 'educational content'. Show us the education.",
      "{t} of {app} on 2x speed. You're not learning faster, you're failing faster.",
    ],
    social: [
      "{app} {t}. Keeping up with people you'd cross the road to avoid in real life.",
      "{t} on {app}. Your streaks are healthier than any of your actual relationships.",
      "{app} {t} a day. You've stalked your ex's cousin's dog. We know.",
      "{t} on {app}. You watch everyone's stories and post none. Professional lurker.",
      "{app} {t}. {yrH} hours a year confirming everyone else is having more fun.",
    ],
    chat: [
      "{app} {t}. Most of it was typing 'haha', deleting it, and leaving them on seen.",
      "{t} on {app}. 47 group chats, 0 plans that actually happened.",
      "{app} {t}. You've typed a whole essay of 'ok' this week.",
      "{t} on {app}. You reply in 2 seconds to memes and 3 days to anything important.",
      "{app} {t} a day. You're the 'typing…' that never sends.",
    ],
    game: [
      "{app} {t}. Your rank went up. Your life didn't.",
      "{t} on {app} — about {matches} matches a day. Imagine putting this grind into literally anything else.",
      "{app} {t}. You've got a battle pass and no plan.",
      "{t} on {app}. {yrD} days a year in a lobby. Your real life is still loading.",
      "{app} {t}. 'One more match' is the biggest lie since 'I'll start Monday'.",
    ],
    dating: [
      "{app} {t}. That's not dating, that's a full-time job in rejection.",
      "{t} swiping on {app}. Your thumb has been in more relationships than you.",
      "{app} {t}. You've swiped through a small city and still have no plans for Saturday.",
    ],
    shop: [
      "{app} {t}. 'Just browsing' — said the cart with 23 items.",
      "{t} on {app}. Window shopping, but the window is your bank balance.",
      "{app} {t}. You've compared the same ₹499 T-shirt across 14 tabs.",
    ],
    news: [
      "{app} {t}. Arguing with strangers about things neither of you understand.",
      "{t} on {app}. You know every controversy and zero solutions.",
      "{app} {t}. You've read 400 hot takes and formed one cold personality.",
      "{t} on {app}. Doomscrolling is not research, no matter what you tell yourself.",
    ],
    ott: [
      "{app} {t}. 'One more episode' has been lying to you since 2019.",
      "{t} of {app}, ~{eps} episodes a day. You've finished 4 series and 0 tasks.",
      "{app} {t}. You've spent more time choosing what to watch than finishing your assignments.",
      "{t} on {app}. The 'Are you still watching?' screen is a cry for help — for you.",
    ],
    food: [
      "{t} on {app}. Spending more time choosing food than eating it.",
      "{app} {t}. Your delivery guy knows your address better than your friends.",
      "{t} on {app}. You scroll 40 restaurants and order the same biryani.",
    ],
    music: [
      "{app} {t}. ~{songs} songs a day. At least your ears are being productive.",
      "{t} on {app}. Your playlists are organised. Your life isn't.",
      "{app} {t}. Sad songs on repeat isn't self-care, it's a mood subscription.",
    ],
    study: [
      "{app} {t}. Okay, fine. This one's respectable. Don't get used to the compliment.",
      "{t} on {app}. Suspiciously productive. Are you sure this is your phone?",
      "{app} {t}. One good app in a sea of bad decisions. Like a salad at a buffet.",
    ],
    work: [
      "{app} {t}. Being 'busy' on {app} isn't the same as being productive, champ.",
      "{t} on {app}. You answer work messages faster than texts from your mom.",
      "{app} {t}. Corporate burnout speedrun.",
    ],
    browser: [
      "{app} {t}. 64 tabs open and not one of them is the thing you were supposed to do.",
      "{t} on {app}. Your search history is a mystery novel and a crime scene.",
      "{app} {t}. You googled 'how to focus' and then googled a celebrity's net worth.",
    ],
    money: [
      "{app} {t}. Checking your balance won't make it go up, bro.",
      "{t} on {app}. Watching red candles like it's a Netflix thriller.",
    ],
    other: [
      "{app} {t}. I don't even know what this app is and I'm still disappointed.",
      "{t} on {app}. Niche app, mainstream problem.",
    ],
  },
  desi: {
    shortform: [
      "{app} pe {t}? Beta, reels dekh ke koi IAS nahi bana aaj tak.",
      "{t} {app} pe. Dance ke reels dekhte ho, shaadi mein naachne bolo toh sharma jaate ho.",
      "{app} {t}. Roz lagbhag {reels} reels! Itne mein toh poora Gita path ho jaata.",
      "{app} pe {t}. Saal ke {yrH} ghante. Itne mein toh driving, cooking, swimming sab seekh lete.",
      "{t} {app} pe. Tumhara angootha {km} km chal chuka hai is saal. Pair kab chalenge?",
      "{app} {t}. Itna scroll karte ho, thoda ghar ka jhaadu bhi lagwa do.",
      "Roz {reels} reels? Beta, utne hi sawaal solve karte toh rank 1 aati.",
    ],
    video: [
      "{app} pe {t}. 'Educational video' bolke 2 ghante unboxing dekh rahe ho.",
      "{t} {app} pe. Tumhare liye sabse bada tutor YouTube hai, aur sabse bada distraction bhi.",
      "{app} {t}. Padhai ka video 10 minute, 'top 10 facts' ka video 2 ghante.",
      "{t} {app} pe. Comment section mein itna gyaan, exam mein zero.",
      "{app} pe {t}. Recipe videos dekhte ho, kitchen mein maggi bhi nahi banti.",
    ],
    social: [
      "{app} pe {t}. Duniya bhar se connected, ghar walon se disconnected.",
      "{t} {app} pe. Itne followers hain, ghar pe ek glass paani laane wala nahi.",
      "{app} {t}. Doston ki photos pe like, mummy ke banaye khane pe ek 'thank you' bhi nahi.",
      "{t} {app} pe. Sabki story dekhte ho, apni life ki story kab likhoge?",
      "{app} pe {t}. Rishtedaaron ki shaadi ki photos sab dekh li, khud ki tayyari zero.",
    ],
    chat: [
      "{app} pe {t}. Family group mein good morning forward nahi karte, baaki sab karte ho.",
      "{t} {app} pe. Itni baatein dosto se, aur mummy poochein 'kya hua?' toh 'kuch nahi'.",
      "{app} {t}. 'Seen' karke chhod dete ho, waise hi jaise homework.",
      "{t} {app} pe. Itne group hain, ek bhi study group active nahi.",
      "{app} pe {t}. Papa ka message 'call me' 3 ghante se pending hai.",
    ],
    game: [
      "{app} {t}. Game mein 'chicken dinner', ghar pe dal-chawal bhi khud nahi banate.",
      "{t} {app} pe. Itna dimaag padhai mein lagate toh rank game mein nahi, JEE mein aati.",
      "{app} pe {t} — roz {matches} match! Itne match toh cricket team ne poore season mein nahi khele.",
      "{t} {app}. Raat ko 2 baje 'bas ek aur', subah 'mummy 5 minute aur'.",
      "{app} pe {t}. Game ki dukaan se skin khareedte ho, coaching ki fees pe drama.",
    ],
    dating: [
      "{app} pe {t}? Beta, rishta mummy dhoondh legi, tum padhai pe dhyaan do.",
      "{t} {app} pe. Itna swipe kiya, utna toh ghar ka pocha bhi nahi lagaya.",
    ],
    shop: [
      "{app} pe {t}. Cart mein itna samaan, aur papa ka credit card bhi cart mein daal do.",
      "{t} {app} pe. 'Sale hai' bolke 7 cheezein, kaam ki ek bhi nahi.",
      "{app} {t}. Ghar mein delivery boxes ka museum ban gaya hai.",
    ],
    news: [
      "{app} pe {t}. Desh ki har problem pe opinion hai, apne kamre ki safai pe nahi.",
      "{t} {app} pe. Duniya bhar ki khabar hai, kal ka test kab hai yeh nahi pata.",
      "{app} {t}. Bahas karne mein expert, homework mein beginner.",
    ],
    ott: [
      "{app} pe {t}. Series khatam, syllabus shuru bhi nahi hua.",
      "{t} {app} pe — roz {eps} episode. Ek episode aur... board exam ka bhi ek episode hai beta.",
      "{app} {t}. Korean drama dekh ke Korean seekh liya, Hindi ka paper phir bhi fail.",
      "{t} {app} pe. Hero ki life sudhar gayi, tumhari wahi ki wahi.",
    ],
    food: [
      "{app} pe {t}? Ghar ka khana kya zeher hai?",
      "{t} {app} pe. Mummy ne aaj bhindi banayi hai, delete karo yeh app.",
      "{app} {t}. Itna paisa delivery pe, utne mein toh ghar ka ration aa jaata.",
    ],
    music: [
      "{app} pe {t}. Roz {songs} gaane. Gaane sun lo, par padhai ke saath. Nahi? Theek hai, mat suno.",
      "{t} {app} pe. Earphones itne lagate ho, mummy ki awaaz kab sunoge?",
      "{app} {t}. Sad songs sunke 'feel' aa raha hai? Result aane do, asli feel tab aayegi.",
    ],
    study: [
      "{app} pe {t}. Waah beta! ...Yeh screenshot photoshop toh nahi kiya?",
      "{t} {app} pe. Accha hai. Ab isko top pe le aao, baaki sab neeche.",
      "{app} {t}. Sharma ji ko yeh screenshot zaroor bhejna.",
    ],
    work: [
      "{app} {t}. Kaam kar rahe ho ya kaam ka natak?",
      "{t} {app} pe. Office ka kaam ghar pe, ghar ka kaam kabhi nahi.",
    ],
    browser: [
      "{app} pe {t}. Search history dikhao zara, sab 'research' hi hai na?",
      "{t} {app} pe. Itne tab khule hain, dimaag ke tab kab khologe?",
    ],
    money: [
      "{app} pe {t}. Paisa dekhne se nahi badhta, kamane se badhta hai.",
      "{t} {app} pe. Stocks ki tension, padhai ki zero tension. Wah.",
    ],
    other: [
      "{app} pe {t}. Yeh kaunsa app hai? Mummy ko dikhana padega.",
      "{t} {app} pe. Naam bhi nahi suna, par time poora diya hai.",
    ],
  },
  therapist: {
    shortform: [
      "{app}: {t}. Patient experiences joy in 15-second increments. Long-form joy not detected.",
      "{t} on {app}, ~{reels} clips daily. Patient describes this as 'unwinding'. Patient has been unwinding since March.",
      "{app}: {t}. Patient's thumb travels ~{km} km per year. Patient's goals travel 0 km.",
      "{app} {t}. {yrH} hours annually. Patient reports 'no time for hobbies'. I have located the time.",
      "{t} of {app}. Patient's dopamine is on a subscription plan.",
      "{app}: ~{reels} short videos daily. Patient's attention span now matches the format.",
    ],
    video: [
      "{app}: {t}. Patient watches productivity content as a substitute for productivity.",
      "{t} on {app}. Patient has learned 40 skills theoretically and 0 practically.",
      "{app}: {t}. Patient uses background video to avoid being alone with thoughts. Valid. Still noted.",
      "{t} of {app}. Patient's 'Watch Later' list is a museum of good intentions.",
    ],
    social: [
      "{app}: {t}. Patient compares own behind-the-scenes to everyone's highlight reel. Textbook.",
      "{t} on {app}. Social, technically. Isolated, functionally.",
      "{app}: {t}. Patient checks who viewed their story more often than how they feel.",
      "{t} on {app}. Patient is very informed about the lives of 600 acquaintances.",
    ],
    chat: [
      "{app}: {t}. Patient composes, deletes, and re-composes messages. Anxiety presents as 'typing…'.",
      "{t} on {app}. High message volume. Low emotional disclosure. Interesting.",
      "{app}: {t}. Patient manages 30 group chats and no boundaries.",
    ],
    game: [
      "{app}: {t}, ~{matches} matches. Patient seeks a sense of progress unavailable in real life. Relatable. Concerning.",
      "{t} of {app}. Patient's coping mechanism has a ranked mode.",
      "{app}: {t}. Patient responds well to clear goals and rewards. Recommend applying this to literally anything else.",
    ],
    dating: [
      "{app}: {t}. Patient seeks connection through an app designed to keep them single. Ironic.",
      "{t} on {app}. Patient treats rejection as a renewable resource.",
    ],
    shop: [
      "{app}: {t}. Retail therapy. I'd like to note I am the cheaper therapy.",
      "{t} on {app}. Patient fills carts for the dopamine of almost-buying.",
    ],
    news: [
      "{app}: {t}. Patient consumes outrage recreationally. Blood pressure not included in screenshot.",
      "{t} on {app}. Patient feels informed. Patient feels anxious. Patient believes these are unrelated.",
    ],
    ott: [
      "{app}: {t}, ~{eps} episodes. Patient has formed parasocial bonds with fictional characters. They don't text back either.",
      "{t} on {app}. Patient dissociates in 45-minute increments with a cliffhanger.",
    ],
    food: [
      "{app}: {t}. Patient browses food as emotional regulation. Has not eaten. Is browsing.",
      "{t} on {app}. Decision fatigue, but make it biryani.",
    ],
    music: [
      "{app}: {t}, ~{songs} songs. Healthy coping mechanism. Finally, something I can work with.",
      "{t} on {app}. Patient soundtracks their life. Recommend also living it.",
    ],
    study: [
      "{app}: {t}. Genuinely good. I'm writing this down so I can show my other patients.",
      "{t} on {app}. Positive behaviour observed. Reinforce. Do not tell the patient, it'll go to their head.",
    ],
    work: [
      "{app}: {t}. Patient confuses responsiveness with productivity. Common. Exhausting.",
      "{t} on {app}. Patient has no off switch, only 'do not disturb' they never enable.",
    ],
    browser: [
      "{app}: {t}. Patient opens tabs as a form of hoarding. Tabs will never be read.",
      "{t} on {app}. Patient's curiosity is admirable and entirely unsupervised.",
    ],
    money: [
      "{app}: {t}. Patient refreshes balance hoping for a different outcome. That's the definition of something.",
    ],
    other: [
      "{app}: {t}. I don't know this app. I'm still concerned.",
      "{t} on {app}. Unusual app. Usual problem.",
    ],
  },
  unhinged: {
    shortform: [
      "{app} {t}. ur fyp knows ur trauma better than ur therapist",
      "{t} on {app}. ~{reels} reels a day. ur brain is literally just subway surfers gameplay now",
      "{app} {t}. the reels aren't the content anymore bestie u are",
      "{app} {t} a day. ur thumb ran {km} km this year. olympic level. zero medals",
      "{t} on {app}. {yrH} hrs a year. ur whole personality is a sound that's trending",
      "{app} {t}. u could read {books} books a year. instead u know every capcut template",
      "~{reels} reels daily. ur attention span has left the chat",
    ],
    video: [
      "{app} {t}. watched a 3 hour video essay on a cartoon u never saw. iconic. unwell",
      "{t} on {app}. ur recommended page is a cry for help",
      "{app} {t}. falling asleep to a guy explaining the roman empire. every night",
      "{t} on {app}. 'study with me' videos but u never study. just vibe",
    ],
    social: [
      "{app} {t}. lurking on ur ex's best friend's cousin. we see u",
      "{t} on {app}. maintaining streaks w people u literally hate. loyalty or delulu",
      "{app} {t}. viewed every story, posted none. ghost behaviour",
      "{t} on {app}. ur close friends list has 300 people. none of them close",
    ],
    chat: [
      "{app} {t}. 400 unread in the group chat and u still say 'wait what happened'",
      "{t} on {app}. typing… stopped typing… typing… just send it coward",
      "{app} {t}. 'lmaooo' with a dead face. every time",
      "{t} on {app}. u left 9 ppl on read and called it 'protecting ur peace'",
    ],
    game: [
      "{app} {t}. aura farming in a game. 0 aura irl",
      "{t} on {app}, ~{matches} matches. ur rank is goated. ur sleep schedule is not",
      "{app} {t}. ur teammates know ur voice better than ur family",
      "{t} on {app}. 'last game' is ur biggest lie fr",
    ],
    dating: [
      "{app} {t}. swiping like it's a part time job w no salary and no matches",
      "{t} on {app}. talking stage speedrun. never reached the next stage",
    ],
    shop: [
      "{app} {t}. added to cart. removed. added. that's cardio",
      "{t} on {app}. ur wishlist has a wishlist",
    ],
    news: [
      "{app} {t}. chronically online opinion haver. touch grass speedrun any%",
      "{t} on {app}. ur arguing w a bot named 'user8812'. and losing",
    ],
    ott: [
      "{app} {t}. 'just one ep' -> 4am -> existential crisis. classic",
      "{t} on {app}. ~{eps} eps a day. ur comfort show is now ur whole personality",
    ],
    food: [
      "{app} {t}. scrolled food for an hour and ordered the same thing. every time",
      "{t} on {app}. ur delivery guy is ur most consistent relationship",
    ],
    music: [
      "{app} {t}. ~{songs} songs a day. main character soundtrack for a side character life. respect tho",
      "{t} on {app}. sad playlist on repeat. it's giving music video in the rain",
    ],
    study: [
      "{app} {t}. wait ur actually learning?? who let u cook",
      "{t} on {app}. ok smarty pants. still the minority of ur screen time tho",
    ],
    work: [
      "{app} {t}. corporate energy. no fun detected",
      "{t} on {app}. ur replying to emails at midnight. touch grass AND boundaries",
    ],
    browser: [
      "{app} {t}. ur search history is a crime scene",
      "{t} on {app}. 3am wiki rabbit hole about deep sea fish. again",
    ],
    money: [
      "{app} {t}. refreshing the balance won't manifest money bestie",
    ],
    other: [
      "{app} {t}. idk what this app is but it's giving niche",
      "{t} on {app}. obscure app. same rot",
    ],
  },
};

/* ============================================================
 * Fallback "total time" lines (used when few observations matched)
 * ============================================================ */
export const TOTAL_LINES: V = {
  savage: [
    "That's {days} full days a year. You could've learned a language. Instead you learned every audio trend.",
    "{days} days a year on your phone. Your phone should be listed as your roommate.",
    "{weekH} hours a week. That's a part-time job where you pay them in attention.",
    "{wake}% of your waking hours on a screen. The sun is starting to forget your face.",
  ],
  desi: [
    "Saal ke {days} din phone pe. Itne din mein toh rishtedaar bhi bhool jaate hain ki tum ho.",
    "{days} din saal mein! Utne din mein toh nani ke ghar 4 baar ho aate.",
    "Hafte ke {weekH} ghante phone pe. Itne mein toh tuition wale sir bhi thak jaate.",
    "Jaagte hue {wake}% time phone pe. Baaki time? Phone charge hone ka intezaar.",
  ],
  therapist: [
    "Annualised: {days} days. That's a long vacation you didn't enjoy.",
    "{days} days per year. I'd suggest spending at least one of them outside.",
    "{weekH} hours weekly. Patient has a second life. It's in the phone.",
    "{wake}% of waking hours on-screen. Patient is mostly a viewer of their own life.",
  ],
  unhinged: [
    "{days} days a year. that's a whole semester of brain rot. no refunds",
    "{days} full days a year on ur phone. ur screen has seen u more than the sun",
    "{weekH} hrs a week. ur phone should be paying u rent",
    "{wake}% of ur awake time is screen time. the grass is filing a restraining order",
  ],
};

/* ============================================================
 * Burns (short tags on each app row)
 * ============================================================ */
export const BURN: Record<Cat, string[]> = {
  shortform: ["unpaid Reels quality tester", "professional doomscroller", "attention span: 0.4 seconds", "audio trend encyclopedia", "thumb marathoner", "for-you-page hostage"],
  video: ["edutainment cosplay", "3x speed, 0x learning", "autoplay victim", "'watch later' hoarder", "video essay addict"],
  social: ["streaks with people you hate", "lurking, professionally", "highlight-reel addict", "story viewer, never poster", "ex-stalker (allegedly)"],
  chat: ["professional 'seen' leaver", "group chat lurker", "typing… forever", "'haha' manufacturer", "voice note abuser"],
  game: ["rank up, life down", "touch grass (in-game)", "one more match liar", "battle pass, no plan", "3am squad leader"],
  dating: ["swipe-based cardio", "left, left, left, left", "unpaid matchmaking intern", "talking stage veteran"],
  shop: ["cart is fuller than your fridge", "'just browsing'", "wishlist warrior", "sale alert victim"],
  news: ["outrage hobbyist", "comment-section lawyer", "doom, but text", "hot take factory"],
  ott: ["'one more episode' liar", "binge champion", "autoplay hostage", "skip-intro speedrunner"],
  food: ["menu scroller", "orders the same thing anyway", "delivery app tourist", "biryani loyalist"],
  music: ["main character soundtrack", "the only healthy one", "vibes curator", "sad playlist DJ"],
  study: ["respectfully, wow", "actually productive?!", "suspiciously smart", "the one good decision"],
  work: ["busy ≠ productive", "inbox hostage", "corporate goblin", "no boundaries detected"],
  browser: ["64 open tabs", "search history crime scene", "rabbit-hole explorer", "googling symptoms again"],
  money: ["balance refresher", "watching numbers go down", "finance bro starter pack"],
  other: ["mystery app enjoyer", "niche, unwell", "unclear, but guilty"],
};

/* ============================================================
 * Prescriptions (keyed by top app category)
 * ============================================================ */
export const FIX: Record<Cat, string> = {
  shortform: "Move {app} off your home screen and set a 45-minute daily limit. Cutting it in half gives you back {halfYr} hours a year.",
  video: "Turn off autoplay on {app} and only watch things you searched for on purpose. That alone saves ~{halfYr} hours a year.",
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

export const EQUIV: [number, string][] = [
  [8, "about one long weekend you'll never get back"],
  [20, "enough to read 15 books"],
  [40, "a whole month of your life, on a rectangle"],
  [70, "enough to learn a new language to conversational level"],
  [110, "more than a full college semester"],
  [160, "almost half a year. Of a year."],
  [9999, "more than half your waking year. Legend. Not in a good way."],
];
