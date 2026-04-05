import connectDB from "@/lib/mongodb";
import Blog from "@/models/Blog";
import {
  FEED_LANGUAGE,
  NEWS_WINDOW_MS,
  PUBLICATION_NAME,
  buildXmlCacheControl,
  escapeXml,
  getAuthorName,
  getCanonicalBlogUrl,
  getCanonicalImageUrl,
  getCategoryLabel,
  getFeedDescription,
  getPrimaryDate,
} from "@/lib/publishing";

export const revalidate = 300;

export async function GET() {
  const baseUrl = "https://news.ezydigital.in";
  const cutoff = new Date(Date.now() - NEWS_WINDOW_MS);

  let items = "";

  try {
    await connectDB();

    const blogs = await Blog.find({
      $or: [
        { publishedAt: { $gte: cutoff } },
        { createdAt: { $gte: cutoff } },
      ],
    })
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(50)
      .select("title slug category content excerpt image thumbnail author publishedAt createdAt updatedAt")
      .lean();

    const uniqueUrls = new Set();

    items = blogs
      .filter((blog) => blog?.slug)
      .filter((blog) => {
        const url = getCanonicalBlogUrl(blog);

        if (uniqueUrls.has(url)) {
          return false;
        }

        uniqueUrls.add(url);
        return true;
      })
      .map((blog) => {
        const url = getCanonicalBlogUrl(blog);
        const title = escapeXml(blog.title || "Untitled News");
        const category = escapeXml(getCategoryLabel(blog));
        const author = escapeXml(getAuthorName(blog));
        const pubDate = new Date(getPrimaryDate(blog)).toUTCString();
        const description = getFeedDescription(blog);
        const imageUrl = getCanonicalImageUrl(blog);

        return `<item>
    <title>${title}</title>
    <link>${escapeXml(url)}</link>
    <guid isPermaLink="true">${escapeXml(url)}</guid>
    <pubDate>${pubDate}</pubDate>
    <author>${author}</author>
    <category>${category}</category>
    <description><![CDATA[${description}]]></description>
    <media:content url="${escapeXml(imageUrl)}" medium="image" />
    <media:thumbnail url="${escapeXml(imageUrl)}" />
  </item>`;
      })
      .join("\n");
  } catch (error) {
    console.error("Feed Error:", error);
  }

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${PUBLICATION_NAME}</title>
    <link>${baseUrl}</link>
    <description>Latest breaking news in Hinglish from Ezy News covering India, world, tech, business, and sports.</description>
    <language>${FEED_LANGUAGE}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <ttl>5</ttl>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" xmlns:atom="http://www.w3.org/2005/Atom" />
    ${items}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=UTF-8",
      "Cache-Control": buildXmlCacheControl(),
    },
  });
}
