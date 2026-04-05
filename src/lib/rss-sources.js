export const RSS_SOURCE_DEFINITIONS = [
  {
    key: "finance-primary-feed",
    label: process.env.RSS_FEED_LABEL || "Finance Primary RSS",
    url: process.env.RSS_FEED_URL || "https://feeds.feedburner.com/ndtvprofit-latest",
    categoryMode: "auto",
    categoryName: null,
  },
  {
    key: "cointelegraph-crypto-feed",
    label: "Cointelegraph Crypto RSS",
    url: process.env.COINTELEGRAPH_CRYPTO_RSS_URL || "https://cointelegraph.com/rss",
    categoryMode: "fixed",
    categoryName: "Crypto",
  },
];

export const DEFAULT_AUTO_PUBLISH_SOURCE_KEY = "finance-primary-feed";

export function getAllRssSources() {
  return RSS_SOURCE_DEFINITIONS.map((source) => ({ ...source }));
}

export function getRssSourceByKey(sourceKey) {
  return RSS_SOURCE_DEFINITIONS.find((source) => source.key === sourceKey) || null;
}

