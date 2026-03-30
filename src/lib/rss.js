import Parser from "rss-parser";

const parser = new Parser({
  customFields: {
    item: [["media:content", "mediaContent", { keepArray: false }]],
  },
});

/**
 * Fetch and parse NDTV RSS.
 * Returns RSS-native image first and only falls back to empty string.
 */
export async function fetchNdtvNews() {
  const url = process.env.RSS_FEED_URL;
  if (!url) {
    throw new Error("Missing required environment variable: RSS_FEED_URL");
  }

  try {
    const feed = await parser.parseURL(url);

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

      return { title, content, link, pubDate, isoDate, image };
    });
  } catch (err) {
    console.error("Failed to fetch NDTV RSS:", err);
    return [];
  }
}
