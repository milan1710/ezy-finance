import dbConnect from "@/lib/mongodb";
import Blog from "@/models/Blog";
import Image from "next/image";
import Link from "next/link";
import { getNewsFilter } from "@/lib/content-type";
import { generateBlogUrlFromBlog, getCategoryName } from "@/utils/slugify";
import "./category-page.css";

export const dynamic = "force-dynamic";

function formatDate(dateString) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function toCategoryName(slug) {
  if (!slug) return "News";
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = toCategoryName(slug);

  return {
    title: `${category} News - Ezy Finance`,
    description: `Latest ${category} news, headlines, and updates on Ezy Finance.`,
    openGraph: {
      title: `${category} News - Ezy Finance`,
      description: `Read the latest ${category} updates on Ezy Finance.`,
    },
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const category = toCategoryName(slug);

  await dbConnect();
  const newsList = await Blog.find(getNewsFilter({
    category: new RegExp(`^${category}$`, "i"),
  }))
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(24)
    .lean();

  return (
    <section className="category-news-page">
      <div className="container">
        <div className="category-news-hero">
          <span className="category-news-eyebrow">Category Feed</span>
          <h1>{category} News</h1>
          <p>
            Read the latest {category.toLowerCase()} stories in a clean newsroom layout with
            fast scanning, strong visuals, and mobile-first readability for finance readers.
          </p>
        </div>

        {newsList.length ? (
          <div className="category-news-grid">
            {newsList.map((news, index) => (
              <Link key={news._id} href={generateBlogUrlFromBlog(news)} className={`category-news-card ${index === 0 ? "lead" : ""}`}>
                {news.image ? (
                  <Image
                    src={news.image}
                    alt={news.title}
                    className="category-news-thumb"
                    width={640}
                    height={360}
                    sizes="(max-width: 980px) 100vw, 320px"
                  />
                ) : null}
                <div className="category-news-copy">
                  <span className="category-news-tag">{getCategoryName(news.category)}</span>
                  <h2>{news.title}</h2>
                  <p>{news.content?.replace(/<[^>]+>/g, "").slice(0, 150)}...</p>
                  <div className="category-news-meta">
                    <span>{formatDate(news.publishedAt || news.createdAt)}</span>
                    {news.source ? <span className="category-news-source">Source: RSS Feed</span> : null}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="category-not-found">
            <h2>No news found in this category.</h2>
            <p>Fresh stories will appear here once this section gets new posts.</p>
            <Link href="/" className="category-back-link">
              Back to homepage
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
