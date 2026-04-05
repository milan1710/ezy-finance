import { PRIMARY_FINANCE_CATEGORIES } from "@/lib/config";
import { normalizeCategoryName } from "@/lib/category-catalog";

const CATEGORY_RULES = [
  {
    name: "Stock Market",
    strongKeywords: [
      "stock market",
      "share market",
      "sensex",
      "nifty",
      "nifty 50",
      "bse",
      "nse",
      "market cap",
      "equity market",
      "stocks to watch",
      "shares surge",
      "shares fall",
    ],
    keywords: [
      "stock",
      "stocks",
      "share",
      "shares",
      "benchmark indices",
      "bullish",
      "bearish",
      "midcap",
      "smallcap",
      "trading",
      "market",
      "equity",
    ],
  },
  {
    name: "IPO",
    strongKeywords: [
      "ipo",
      "initial public offering",
      "mainboard ipo",
      "sme ipo",
      "listing day",
      "issue price",
      "price band",
      "grey market premium",
      "gmp",
      "share allotment",
    ],
    keywords: [
      "subscription",
      "listing gains",
      "anchor investors",
      "allotment",
      "drhp",
      "rhp",
      "public issue",
      "lot size",
      "offer for sale",
      "fresh issue",
    ],
  },
  {
    name: "Crypto",
    strongKeywords: [
      "crypto",
      "cryptocurrency",
      "bitcoin",
      "ethereum",
      "blockchain",
      "token",
      "web3",
      "altcoin",
      "stablecoin",
      "defi",
    ],
    keywords: [
      "btc",
      "eth",
      "solana",
      "dogecoin",
      "ripple",
      "wallet",
      "exchange",
      "coin",
      "digital asset",
      "crypto market",
    ],
  },
  {
    name: "Business",
    strongKeywords: [
      "business",
      "startup",
      "funding",
      "earnings",
      "profit",
      "loss",
      "merger",
      "acquisition",
      "ceo",
      "company results",
    ],
    keywords: [
      "industry",
      "manufacturing",
      "retail",
      "exports",
      "trade",
      "deal",
      "expansion",
      "revenue",
      "quarterly results",
      "corporate",
    ],
  },
  {
    name: "Banking & Finance",
    strongKeywords: [
      "banking",
      "bank",
      "rbi",
      "repo rate",
      "loan",
      "credit card",
      "mutual fund",
      "insurance",
      "financial services",
      "nbfc",
    ],
    keywords: [
      "finance",
      "financial",
      "emi",
      "deposit",
      "fd rates",
      "savings account",
      "lender",
      "borrower",
      "bank",
      "money",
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

  let bestCategory = "Business";
  let bestScore = 0;

  for (const rule of scoredRules) {
    const { score, name } = rule;
    const currentPriority = PRIMARY_FINANCE_CATEGORIES.indexOf(name);
    const bestPriority = PRIMARY_FINANCE_CATEGORIES.indexOf(bestCategory);

    if (
      score > bestScore ||
      (score === bestScore &&
        currentPriority !== -1 &&
        (bestPriority === -1 || currentPriority < bestPriority))
    ) {
      bestScore = score;
      bestCategory = name;
    }
  }

  return normalizeCategoryName(bestScore > 0 ? bestCategory : "Business");
}

export function scoreNewsPriority(item = {}) {
  const titleText = normalizeText(item.title || "");
  const contentText = normalizeText(item.content || "");
  const combinedText = `${titleText} ${contentText}`;
  let score = 0;

  for (const rule of CATEGORY_RULES) {
    score += getRuleBreakdown(titleText, contentText, rule).score;
  }

  if (hasKeyword(combinedText, "stock market")) score += 320;
  if (hasKeyword(combinedText, "sensex")) score += 240;
  if (hasKeyword(combinedText, "nifty")) score += 240;
  if (hasKeyword(combinedText, "ipo")) score += 220;
  if (hasKeyword(combinedText, "grey market premium")) score += 180;
  if (hasKeyword(combinedText, "crypto")) score += 160;
  if (hasKeyword(combinedText, "bitcoin")) score += 150;
  if (hasKeyword(combinedText, "bank")) score += 100;
  if (hasKeyword(combinedText, "rbi")) score += 100;
  if (hasKeyword(combinedText, "earnings")) score += 90;

  return score;
}

export function sortNewsByPriority(items = []) {
  return [...items].sort((a, b) => {
    return scoreNewsPriority(b) - scoreNewsPriority(a);
  });
}
