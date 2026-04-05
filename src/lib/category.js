const CATEGORY_RULES = [
  {
    name: "Sports",
    strongKeywords: [
      "ipl",
      "cricket",
      "bcci",
      "t20",
      "odi",
      "test match",
      "world cup",
      "champions trophy",
      "mumbai indians",
      "royal challengers bengaluru",
      "rajasthan royals",
      "punjab kings",
      "football",
      "fifa",
      "uefa",
      "tennis",
      "badminton",
      "kabaddi",
      "hockey",
      "wrestling",
    ],
    keywords: [
      "ranji",
      "rcb",
      "csk",
      "kkr",
      "srh",
      "pbks",
      "lsg",
      "gt",
      "athlete",
      "match",
      "tournament",
      "league",
      "goal",
      "medal",
    ],
  },
  {
    name: "Politics",
    strongKeywords: [
      "election",
      "assembly polls",
      "lok sabha",
      "rajya sabha",
      "prime minister",
      "parliament",
      "cabinet",
      "manifesto",
      "governor",
      "chief minister",
    ],
    keywords: [
      "bjp",
      "congress",
      "aap",
      "tmc",
      "modi",
      "amit shah",
      "rahul gandhi",
      "stalin",
      "vijay",
      "tvk",
      "government",
      "minister",
      "policy",
      "vote",
      "poll",
      "political",
    ],
  },
  {
    name: "Business",
    strongKeywords: [
      "stock market",
      "sensex",
      "nifty",
      "economy",
      "gdp",
      "inflation",
      "startup",
      "investment",
      "funding",
      "earnings",
      "profit",
      "loss",
    ],
    keywords: [
      "rupee",
      "industry",
      "manufacturing",
      "gst",
      "real estate",
      "property",
      "oil prices",
      "ceo",
      "company",
      "business",
      "market",
      "shares",
      "tariff",
      "trade",
    ],
  },
  {
    name: "Tech",
    strongKeywords: [
      "artificial intelligence",
      "openai",
      "chatgpt",
      "google",
      "microsoft",
      "android",
      "iphone",
      "smartphone",
      "cyber attack",
      "data breach",
    ],
    keywords: [
      "ai",
      "robot",
      "app",
      "cyber",
      "tech",
      "software",
      "startup tech",
      "gemini",
      "chip",
      "semiconductor",
    ],
  },
  {
    name: "World",
    strongKeywords: [
      "iran",
      "israel",
      "pakistan",
      "china",
      "middle east",
      "united states",
      "russia",
      "ukraine",
      "tehran",
      "washington",
      "foreign ministry",
    ],
    keywords: [
      "trump",
      "war",
      "missile",
      "global",
      "foreign",
      "international",
      "world",
      "border",
      "ceasefire",
      "tariff",
    ],
  },
  {
    name: "India",
    strongKeywords: [
      "supreme court",
      "high court",
      "indian army",
      "railway",
      "police",
      "crime branch",
    ],
    keywords: [
      "india",
      "hyderabad",
      "bengaluru",
      "dehradun",
      "assam",
      "karnataka",
      "delhi",
      "mumbai",
      "census",
      "bribe",
      "raid",
      "court",
      "army",
      "crime",
      "state",
    ],
  },
];

function normalizeText(value = "") {
  return ` ${String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;
}

function escapeRegex(value = "") {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasKeyword(text, keyword) {
  const normalizedKeyword = normalizeText(keyword).trim();

  if (!normalizedKeyword) {
    return false;
  }

  const pattern = new RegExp(`(^| )${escapeRegex(normalizedKeyword).replace(/ /g, " +")}(?= |$)`, "i");
  return pattern.test(text.trim());
}

function countMatches(text, keywords = []) {
  return keywords.reduce((count, keyword) => {
    return hasKeyword(text, keyword) ? count + 1 : count;
  }, 0);
}

function getRuleBreakdown(titleText, contentText, rule) {
  const titleStrongMatches = countMatches(titleText, rule.strongKeywords);
  const titleMatches = countMatches(titleText, rule.keywords);
  const contentStrongMatches = countMatches(contentText, rule.strongKeywords);
  const contentMatches = countMatches(contentText, rule.keywords);

  const score =
    titleStrongMatches * 120 +
    titleMatches * 55 +
    contentStrongMatches * 55 +
    contentMatches * 25;

  return {
    score,
    titleStrongMatches,
    titleMatches,
    contentStrongMatches,
    contentMatches,
  };
}

export function detectCategory(title = "", content = "") {
  const titleText = normalizeText(title);
  const contentText = normalizeText(content);
  const scoredRules = CATEGORY_RULES.map((rule) => ({
    ...rule,
    ...getRuleBreakdown(titleText, contentText, rule),
  }));

  let bestCategory = "General";
  let bestScore = 0;

  for (const rule of scoredRules) {
    const { score } = rule;

    if (score > bestScore) {
      bestScore = score;
      bestCategory = rule.name;
    }
  }

  if (bestCategory === "India") {
    const indiaRule = scoredRules.find((rule) => rule.name === "India");
    const specificRule = scoredRules.find((rule) => {
      return (
        rule.name !== "India" &&
        rule.titleStrongMatches > 0 &&
        indiaRule &&
        rule.score >= indiaRule.score - 60
      );
    });

    if (specificRule) {
      return specificRule.name;
    }
  }

  return bestScore > 0 ? bestCategory : "General";
}

export function scoreNewsPriority(item = {}) {
  const titleText = normalizeText(item.title || "");
  const contentText = normalizeText(item.content || "");
  const combinedText = `${titleText} ${contentText}`;
  let score = 0;

  for (const rule of CATEGORY_RULES) {
    score += getRuleBreakdown(titleText, contentText, rule).score;
  }

  if (hasKeyword(combinedText, "ipl")) score += 220;
  if (hasKeyword(combinedText, "cricket")) score += 160;
  if (hasKeyword(combinedText, "breaking")) score += 80;
  if (hasKeyword(combinedText, "live")) score += 55;
  if (hasKeyword(combinedText, "stock market")) score += 60;
  if (hasKeyword(combinedText, "war")) score += 50;
  if (hasKeyword(combinedText, "election")) score += 45;
  if (hasKeyword(combinedText, "trump")) score += 35;
  if (hasKeyword(combinedText, "india")) score += 20;

  return score;
}

export function sortNewsByPriority(items = []) {
  return [...items].sort((a, b) => {
    return scoreNewsPriority(b) - scoreNewsPriority(a);
  });
}
