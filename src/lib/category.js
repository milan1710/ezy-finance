const CATEGORY_RULES = [
  {
    name: "Sports",
    weight: 140,
    keywords: [
      "ipl",
      "cricket",
      "bcci",
      "t20",
      "odi",
      "test match",
      "world cup",
      "ranji",
      "champions trophy",
      "rcb",
      "csk",
      "mi ",
      "mumbai indians",
      "kkr",
      "srh",
      "rr ",
      "pbks",
      "dc ",
      "lsg",
      "gt ",
      "football",
      "fifa",
      "uefa",
      "tennis",
      "badminton",
      "kabaddi",
      "hockey",
      "wrestling",
    ],
  },
  {
    name: "Politics",
    weight: 110,
    keywords: [
      "election",
      "assembly polls",
      "lok sabha",
      "rajya sabha",
      "bjp",
      "congress",
      "aap",
      "tmc",
      "manifesto",
      "cm ",
      "prime minister",
      "modi",
      "amit shah",
      "rahul gandhi",
      "stalin",
      "vijay",
      "tvk",
      "government",
      "minister",
      "parliament",
      "policy",
    ],
  },
  {
    name: "Business",
    weight: 95,
    keywords: [
      "stock market",
      "sensex",
      "nifty",
      "economy",
      "gdp",
      "inflation",
      "rupee",
      "industry",
      "manufacturing",
      "gst",
      "startup",
      "investment",
      "airport",
      "real estate",
      "property",
      "oil prices",
      "ceo",
      "company",
      "business",
      "market",
    ],
  },
  {
    name: "Tech",
    weight: 90,
    keywords: [
      "ai",
      "artificial intelligence",
      "openclaw",
      "robot",
      "app",
      "startup tech",
      "cyber",
      "smartphone",
      "iphone",
      "android",
      "google",
      "microsoft",
      "openai",
      "chatgpt",
      "tech",
      "software",
      "data breach",
    ],
  },
  {
    name: "World",
    weight: 100,
    keywords: [
      "iran",
      "israel",
      "trump",
      "pakistan",
      "china",
      "greenland",
      "middle east",
      "war",
      "missile",
      "united states",
      "us ",
      "russia",
      "ukraine",
      "tehran",
      "global",
      "foreign",
      "international",
      "world",
    ],
  },
  {
    name: "India",
    weight: 85,
    keywords: [
      "india",
      "hyderabad",
      "bengaluru",
      "dehradun",
      "assam",
      "karnataka",
      "delhi",
      "mumbai",
      "railway",
      "police",
      "census",
      "bribe",
      "raid",
      "court",
      "high court",
      "army",
      "crime",
    ],
  },
];

function normalizeText(value = "") {
  return ` ${String(value).toLowerCase().replace(/\s+/g, " ").trim()} `;
}

function scoreCategory(text, rule) {
  return rule.keywords.reduce((score, keyword) => {
    return text.includes(normalizeText(keyword).trim()) ? score + rule.weight : score;
  }, 0);
}

export function detectCategory(title = "", content = "") {
  const text = normalizeText(`${title} ${content}`);
  let bestCategory = "General";
  let bestScore = 0;

  for (const rule of CATEGORY_RULES) {
    const score = scoreCategory(text, rule);
    if (score > bestScore) {
      bestScore = score;
      bestCategory = rule.name;
    }
  }

  return bestCategory;
}

export function scoreNewsPriority(item = {}) {
  const text = normalizeText(`${item.title || ""} ${item.content || ""}`);
  let score = 0;

  for (const rule of CATEGORY_RULES) {
    score += scoreCategory(text, rule);
  }

  if (text.includes("ipl")) score += 220;
  if (text.includes("cricket")) score += 160;
  if (text.includes("breaking")) score += 80;
  if (text.includes("live")) score += 55;
  if (text.includes("stock market")) score += 60;
  if (text.includes("war")) score += 50;
  if (text.includes("election")) score += 45;
  if (text.includes("trump")) score += 35;
  if (text.includes("india")) score += 20;

  return score;
}

export function sortNewsByPriority(items = []) {
  return [...items].sort((a, b) => {
    return scoreNewsPriority(b) - scoreNewsPriority(a);
  });
}
