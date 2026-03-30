import React from "react";
import Image from "next/image";
import Link from "next/link";
import dbConnect from "@/lib/mongodb";
import Blog from "@/models/Blog";
import ShareButtons from "@/components/ShareButtons/ShareButtons";
import { generateBlogUrlFromBlog, getCategoryName, getCategorySlug } from "@/utils/slugify";
import "./news-detail.css";

function extractText(html, maxLength = 160) {
  if (!html) return "";
  const plainText = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return plainText.length > maxLength ? `${plainText.slice(0, maxLength)}...` : plainText;
}

function injectInternalLinks(content, post, relatedPosts = []) {
  if ((content.match(/https:\/\/news\.ezydigital\.in\//g) || []).length >= 2) {
    return content;
  }

  const links = [
    `<a href="https://news.ezydigital.in/">latest breaking news</a>`,
    `<a href="https://news.ezydigital.in/category/${getCategorySlug(post.category)}">${getCategoryName(post.category)} news section</a>`,
    ...relatedPosts.slice(0, 2).map((related) => `<a href="https://news.ezydigital.in${generateBlogUrlFromBlog(related)}">${related.title}</a>`),
  ];

  return content.replace(
    /<\/article>\s*$/i,
    `<section><h2>Continue Reading</h2><p>Aur coverage ke liye ${links.slice(0, 3).join(", ")} bhi dekh sakte hain.</p></section></article>`
  );
}

function generateNewsSchema(post, relatedPosts = []) {
  const baseUrl = "https://news.ezydigital.in";
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    image: post.image ? [post.image] : [],
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt || post.publishedAt || post.createdAt,
    description: extractText(post.content, 180),
    articleSection: getCategoryName(post.category),
    isAccessibleForFree: true,
    author: {
      "@type": "Person",
      name: post.author || "Milan Soni",
    },
    publisher: {
      "@type": "Organization",
      name: "Ezy News",
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/thumbnail/template.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${baseUrl}${generateBlogUrlFromBlog(post)}`,
    },
    relatedLink: relatedPosts.slice(0, 3).map((related) => `${baseUrl}${generateBlogUrlFromBlog(related)}`),
  };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  await dbConnect();
  const post = await Blog.findOne({ slug }).lean();

  if (!post) {
    return {
      title: "News Not Found",
      description: "The requested news article could not be found.",
    };
  }

  const description = extractText(post.content, 160);
  const canonicalUrl = `https://news.ezydigital.in${generateBlogUrlFromBlog(post)}`;

  return {
    title: post.title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: post.title,
      description,
      url: canonicalUrl,
      images: post.image ? [{ url: post.image, alt: post.title }] : [],
      type: "article",
      publishedTime: post.publishedAt || post.createdAt,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: post.image ? [post.image] : [],
    },
  };
}

export default async function NewsDetailPage({ params }) {
  const { slug } = await params;
  await dbConnect();

  let post = null;
  let relatedPosts = [];
  let loadError = false;

  try {
    post = await Blog.findOne({ slug }).lean();

    if (post) {
      relatedPosts = await Blog.find({
        category: post.category,
        slug: { $ne: post.slug },
        image: { $exists: true, $ne: "" },
      })
        .sort({ publishedAt: -1, createdAt: -1 })
        .limit(5)
        .lean();
    }
  } catch (error) {
    console.error("[NewsDetailPage] Error loading news:", error);
    loadError = true;
  }

  if (loadError) {
    return <div className="news-not-found">Error loading news.</div>;
  }

  if (!post) {
    return <div className="news-not-found">News not found.</div>;
  }

  const image = post.image || "";
  const articleContent = injectInternalLinks(post.content, post, relatedPosts);
  const schema = generateNewsSchema(post, relatedPosts);
  const shareUrl = `https://news.ezydigital.in${generateBlogUrlFromBlog(post)}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <article className="news-detail-container">
        <nav className="news-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href={`/category/${getCategorySlug(post.category)}`}>{getCategoryName(post.category)}</Link>
        </nav>

        <h1 className="news-title">{post.title}</h1>
        <div className="news-meta">
          <span className="news-category">{getCategoryName(post.category)}</span>
          <span className="news-date">{new Date(post.publishedAt || post.createdAt).toLocaleDateString("en-IN")}</span>
        </div>

        {image ? (
          <div className="news-image-wrap">
            <Image
              className="news-image"
              src={image}
              alt={post.title}
              fill
              sizes="(max-width: 768px) 100vw, 700px"
              priority
            />
          </div>
        ) : null}

        <div className="news-content" dangerouslySetInnerHTML={{ __html: articleContent }} />
        <div className="share-section news-share-section">
          <h3>Share this article</h3>
          <ShareButtons title={post.title} url={shareUrl} />
        </div>
        <div className="news-source">
          <a href={post.source} target="_blank" rel="nofollow noopener noreferrer">
            Read original source
          </a>
        </div>

        {relatedPosts.length > 0 && (
          <section className="related-posts">
            <h3>Related News</h3>
            <ul className="related-list">
              {relatedPosts.slice(0, 3).map((related) => (
                <li key={related._id}>
                  <Link href={generateBlogUrlFromBlog(related)}>{related.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </>
  );
}
