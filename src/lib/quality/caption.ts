import { toUK } from "./ukSpelling";

// Contextual hooks that vary the feel — not the same closer every time
const ThemeHooks: Record<string, string[]> = {
  rebuilding: [
    "You already survived the hard part. This is what comes after.",
    "Rebuilding doesn't have to be loud. Quiet counts.",
    "You don't need to explain why you started over.",
    "One honest step is still a step forward.",
  ],
  soft_strength: [
    "Softness is not a weakness. It never was.",
    "You can hold your ground without hardening.",
    "Gentle and strong are not opposites.",
    "Your kindness is not something to apologise for.",
  ],
  self_trust: [
    "You already know. You just need to listen.",
    "Trust the version of you that chose to keep going.",
    "Your instincts have been right more than you think.",
    "You don't need permission to believe yourself.",
  ],
  letting_go: [
    "Some things leave so something better can stay.",
    "You can love what was and still choose what's next.",
    "Letting go doesn't mean it didn't matter.",
    "Peace starts where the grip loosens.",
  ],
  becoming: [
    "You are not the same person you were six months ago. That's the point.",
    "Growth is quiet. It doesn't always announce itself.",
    "You are allowed to outgrow who you used to be.",
    "Becoming is not a destination. It's how you move.",
  ],
};

const FallbackHooks = [
  "Save this for the days when you need a gentle reminder.",
  "Some words find you when you need them most.",
  "Read this slowly. Let it land.",
  "This one's for the quiet moments.",
];

// Theme-specific hashtags (3 per theme, high signal, low spam)
const ThemeHashtags: Record<string, string[]> = {
  soft_strength: ["#gentlestrength", "#softpower", "#quietconfidence"],
  rebuilding: ["#rebuilding", "#startingover", "#newchapter"],
  self_trust: ["#selftrust", "#innerwisdom", "#trustyourself"],
  letting_go: ["#lettinggo", "#release", "#findingpeace"],
  becoming: ["#becoming", "#growth", "#selfgrowth"],
};

// Rotate universals to avoid repetitive hashtag sets
const UniversalHashtags = [
  "#softlybecoming", "#gentlewisdom", "#selfkindness",
  "#quietstrength", "#intentionalliving", "#selfacceptance",
  "#healingquotes", "#womenrebuilding", "#gentlereminder",
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function buildCaption(firstLine: string, theme = "becoming", fullQuote?: string[]) {
  const hooks = ThemeHooks[theme] || FallbackHooks;
  const hook = pick(hooks);

  // Theme hashtags + 2 random universals (avoid repeats, always include #softlybecoming)
  const themeHashtags = ThemeHashtags[theme] || ThemeHashtags["becoming"];
  const shuffled = [...UniversalHashtags].sort(() => Math.random() - 0.5);
  const universals = shuffled
    .filter(h => !themeHashtags.includes(h) && h !== "#softlybecoming")
    .slice(0, 2);
  const allHashtags = ["#softlybecoming", ...themeHashtags, ...universals].slice(0, 6);

  // Sentence case for lead
  const lead = firstLine.charAt(0).toUpperCase() + firstLine.slice(1);

  // Clean, varied caption structure
  const body = `${lead}

${hook}

${allHashtags.join(" ")}`;

  return toUK(body);
}
