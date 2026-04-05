import connectDB from "@/lib/mongodb";
import Blog from "@/models/Blog";
import { SITE_URL, DEFAULT_DESCRIPTION } from "@/lib/config";
import {
  FEED_LANGUAGE,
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
  const baseUrl = SITE_URL;

  let items = "";
  let lastBuildDate = new Date().toUTCString();

  try {
    await connectDB();

    const blogs = await Blog.find({})
      .sort({ updatedAt: -1, publishedAt: -1, createdAt: -1 })
      .limit(100)
      .select("title slug category content excerpt image thumbnail author publishedAt createdAt updatedAt contentType")
      .lean();

    const uniqueUrls = new Set();
    const latestDate = blogs[0]?.updatedAt || blogs[0]?.publishedAt || blogs[0]?.createdAt;
    if (latestDate) {
      lastBuildDate = new Date(latestDate).toUTCString();
    }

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
        const contentType = blog.contentType === "blog" ? "Blog" : "News";
        const encodedContent = blog?.content || "";

        return `<item>
    <title>${title}</title>
    <link>${escapeXml(url)}</link>
    <guid isPermaLink="true">${escapeXml(url)}</guid>
    <pubDate>${pubDate}</pubDate>
    <author>${author}</author>
    <category>${category}</category>
    <category>${contentType}</category>
    <description><![CDATA[${description}]]></description>
    <content:encoded><![CDATA[${encodedContent}]]></content:encoded>
    <media:content url="${escapeXml(imageUrl)}" medium="image" />
    <media:thumbnail url="${escapeXml(imageUrl)}" />
  </item>`;
      })
      .join("\n");
  } catch (error) {
    console.error("Feed Error:", error);
  }

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${PUBLICATION_NAME}</title>
    <link>${baseUrl}</link>
    <description>${escapeXml(DEFAULT_DESCRIPTION)}</description>
    <language>${FEED_LANGUAGE}</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <ttl>5</ttl>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />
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
