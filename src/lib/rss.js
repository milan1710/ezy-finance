import Parser from "rss-parser";
import { getRssSourceByKey } from "@/lib/rss-sources";

const parser = new Parser({
  customFields: {
    item: [["media:content", "mediaContent", { keepArray: false }]],
  },
});

/**
 * Fetch and parse configured RSS feed.
 * Returns RSS-native image first and only falls back to empty string.
 */
export async function fetchRssNews(sourceKey) {
  const source = getRssSourceByKey(sourceKey);

  if (!source) {
    throw new Error(`Unsupported RSS source: ${sourceKey}`);
  }

  try {
    const feed = await parser.parseURL(source.url);

    return (feed.items || []).map((item) => {
      const title = item.title || "";
      const content = item.contentSnippet || item.content || "";
      const link = item.link || "";
      const pubDate = item.pubDate || "";
      const isoDate = item.isoDate || "";
      let image = "";

      if (item.mediaContent?.$?.url) {
        image = item.mediaContent.$.url;
      } else if (item["media:content"]?.[0]?.$?.url) {
        image = item["media:content"][0].$.url;
      } else if (item.enclosure?.url) {
        image = item.enclosure.url;
      }

      console.log("FINAL IMAGE:", image);

      return {
        title,
        content,
        link,
        pubDate,
        isoDate,
        image,
        sourceKey: source.key,
        sourceLabel: source.label,
      };
    });
  } catch (err) {
    console.error(`Failed to fetch RSS for ${sourceKey}:`, err);
    return [];
  }
}
