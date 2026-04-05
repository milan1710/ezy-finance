import { SITE_URL } from "@/lib/config";
import { buildXmlCacheControl } from "@/lib/publishing";

export const revalidate = 300;

export async function GET() {
  const baseUrl = SITE_URL;
  const currentDate = new Date().toISOString();
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${baseUrl}/page-sitemap.xml</loc>
    <lastmod>${currentDate}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${baseUrl}/news-sitemap.xml</loc>
    <lastmod>${currentDate}</lastmod>
  </sitemap>
</sitemapindex>`;

  return new Response(sitemap, {
    headers: {
      "Content-Type": "application/xml; charset=UTF-8",
      "Cache-Control": buildXmlCacheControl(),
    },
  });
}
