import connectDB from "@/lib/mongodb";
import Blog from "@/models/Blog";
import {
  GOOGLE_NEWS_LANGUAGE,
  MAX_NEWS_SITEMAP_URLS,
  NEWS_WINDOW_MS,
  PUBLICATION_NAME,
  buildXmlCacheControl,
  escapeXml,
  formatDateToISTISO,
  getCanonicalBlogUrl,
  getCanonicalImageUrl,
  getPrimaryDate,
} from "@/lib/publishing";
import { getNewsFilter } from "@/lib/content-type";

export const revalidate = 300;

export async function GET() {
  const cutoff = new Date(Date.now() - NEWS_WINDOW_MS);

  let newsUrls = "";

  try {
    await connectDB();

    const blogs = await Blog.find(getNewsFilter({
      $or: [
        { publishedAt: { $gte: cutoff } },
        { createdAt: { $gte: cutoff } },
      ],
    }))
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(MAX_NEWS_SITEMAP_URLS)
      .select("title slug category image thumbnail publishedAt createdAt")
      .lean();

    newsUrls = blogs
      .filter((blog) => blog?.slug && blog?.title)
      .map((blog) => {
        const publicationDate = formatDateToISTISO(getPrimaryDate(blog));
        const articleUrl = getCanonicalBlogUrl(blog);
        const imageUrl = getCanonicalImageUrl(blog);

        return `
  <url>
    <loc>${escapeXml(articleUrl)}</loc>
    <image:image>
      <image:loc>${escapeXml(imageUrl)}</image:loc>
    </image:image>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(PUBLICATION_NAME)}</news:name>
        <news:language>${GOOGLE_NEWS_LANGUAGE}</news:language>
      </news:publication>
      <news:publication_date>${publicationDate}</news:publication_date>
      <news:title>${escapeXml(blog.title)}</news:title>
    </news:news>
  </url>`;
      })
      .join("");
  } catch (error) {
    console.error("News Sitemap Error:", error);
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>
${newsUrls}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      "Content-Type": "application/xml; charset=UTF-8",
      "Cache-Control": buildXmlCacheControl(),
    },
  });
}
