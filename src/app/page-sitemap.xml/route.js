import connectDB from "@/lib/mongodb";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import { SITE_URL } from "@/lib/config";
import { generateBlogUrlFromBlog } from "@/utils/slugify";
import { buildXmlCacheControl, escapeXml } from "@/lib/publishing";

export const revalidate = 300;

export async function GET() {
  const baseUrl = SITE_URL;
  const currentDate = new Date().toISOString();

  let blogUrls = "";
  let categoryUrls = "";
  let blogCategoryUrls = "";

  try {
    await connectDB();

    const blogs = await Blog.find({})
      .select("slug category updatedAt publishedAt createdAt contentType")
      .lean();

    blogUrls = blogs
      .filter((blog) => blog?.slug)
      .map((blog) => {
        const lastmod = new Date(
          blog.updatedAt || blog.publishedAt || blog.createdAt || currentDate
        ).toISOString();

        return `
  <url>
    <loc>${escapeXml(`${baseUrl}${generateBlogUrlFromBlog(blog)}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`;
      })
      .join("");

    const categories = await Category.find({})
      .select("slug updatedAt createdAt")
      .lean();

    categoryUrls = categories
      .filter((category) => category?.slug)
      .map((category) => {
        const lastmod = new Date(
          category.updatedAt || category.createdAt || currentDate
        ).toISOString();

        return `
  <url>
    <loc>${escapeXml(`${baseUrl}/category/${category.slug}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
      })
      .join("");

    blogCategoryUrls = categories
      .filter((category) => category?.slug)
      .map((category) => {
        const lastmod = new Date(
          category.updatedAt || category.createdAt || currentDate
        ).toISOString();

        return `
  <url>
    <loc>${escapeXml(`${baseUrl}/blog/${category.slug}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
      })
      .join("");
  } catch (error) {
    console.error("Page Sitemap Error:", error);
  }

  const staticUrls = `
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/blog</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/categories</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/author/milan-soni</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${baseUrl}/about</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${baseUrl}/contact</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${baseUrl}/privacy-policy</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.4</priority>
  </url>
  <url>
    <loc>${baseUrl}/terms-of-service</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.4</priority>
  </url>`;

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticUrls}
${categoryUrls}
${blogCategoryUrls}
${blogUrls}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      "Content-Type": "application/xml; charset=UTF-8",
      "Cache-Control": buildXmlCacheControl(),
    },
  });
}
