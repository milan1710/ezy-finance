import { notFound } from "next/navigation";
import Link from "next/link";
import connectDB from "@/lib/mongodb";
import Blog from "@/models/Blog";
import BlogCard from "@/components/BlogCard/BlogCard";
import Thumbnail from "@/components/Thumbnail/Thumbnail";
import AdsterraBanner from "@/components/Ads/AdsterraBanner";
import SmartLinkCard from "@/components/Ads/SmartLinkCard";
import GoogleNewsSwgScript from "@/components/GoogleNewsSwgScript/GoogleNewsSwgScript";
import ShareButtons from "@/components/ShareButtons/ShareButtons";
import { Suspense } from "react";
import { AUTHOR_NAME, AUTHOR_EMAIL } from "@/lib/config";
import { ADSTERRA_EXTRAS, ADSTERRA_PLACEMENT_MAP, isAdPlacementEnabled } from "@/lib/ad-settings";
import { getAdSettings } from "@/lib/ad-settings-server";
import { getArticleBlocks } from "@/lib/article-content";
import { BLOG_CONTENT_TYPE } from "@/lib/content-type";
import {
  DEFAULT_IMAGE_HEIGHT,
  DEFAULT_IMAGE_WIDTH,
  PUBLICATION_NAME,
  getCanonicalImageUrl,
} from "@/lib/publishing";
import { generateBlogUrlFromBlog, getCategoryName, getCategorySlug } from "@/utils/slugify";
import "./blog-detail.css";

export const dynamic = "force-dynamic";

// Loading skeleton component
function LoadingSkeleton() {
  return (
    <div className="loading-skeleton">
      <div className="skeleton-hero"></div>
      <div className="skeleton-content"></div>
    </div>
  );
}

async function getBlog(category, slug) {
  await connectDB();
  const blog = await Blog.findOne({ slug, contentType: BLOG_CONTENT_TYPE }).lean();

  return blog ? JSON.parse(JSON.stringify(blog)) : null;
}

async function getRelatedBlogs(currentBlogId, categoryName) {
  if (!categoryName) return [];

  await connectDB();
  const related = await Blog.find({
    _id: { $ne: currentBlogId },
    category: categoryName,
    contentType: BLOG_CONTENT_TYPE,
  })
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(3)
    .lean();

  return JSON.parse(JSON.stringify(related));
}

// Extract description from HTML
function extractText(html, maxLength = 160) {
  if (!html) return "";
  const plainText = html.replace(/<[^>]+>/g, "").trim();
  return plainText.length > maxLength 
    ? plainText.substring(0, maxLength) + "..." 
    : plainText;
}

function injectInternalLinks(content, blog, relatedBlogs = []) {
  const links = [
    `<a href="https://ezyfinance.info/blog">latest finance blogs</a>`,
    `<a href="https://ezyfinance.info/blog/${getCategorySlug(blog.category)}">${getCategoryName(blog.category)} blog section</a>`,
    ...relatedBlogs.slice(0, 2).map((relatedBlog) => {
      return `<a href="https://ezyfinance.info${generateBlogUrlFromBlog(relatedBlog)}">${relatedBlog.title}</a>`;
    }),
  ];

  if ((content.match(/https:\/\/ezyfinance\.info\//g) || []).length >= 2) {
    return content;
  }

  return content.replace(
    /<\/article>\s*$/i,
    `<section><h2>Related Blog Links</h2><p>Aap aur context ke liye ${links.slice(0, 3).join(", ")} bhi padh sakte hain.</p></section></article>`
  );
}

// Calculate read time
function getReadTime(html) {
  if (!html) return "2 min read";
  const plainText = html.replace(/<[^>]+>/g, "");
  const wordCount = plainText.split(/\s+/).length;
  const readTime = Math.ceil(wordCount / 200);
  return `${readTime} min read`;
}

// Format date
function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

// Generate Article Schema
function generateArticleSchema(blog, baseUrl) {
  const imageUrl = getCanonicalImageUrl(blog);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: extractText(blog.content, 200),
    image: [
      {
        "@type": "ImageObject",
        url: imageUrl,
        width: DEFAULT_IMAGE_WIDTH,
        height: DEFAULT_IMAGE_HEIGHT,
      },
    ],
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt || blog.publishedAt || blog.createdAt,
    author: {
      "@type": "Person",
      name: AUTHOR_NAME,
      email: AUTHOR_EMAIL,
      url: `${baseUrl}/author/milan-soni`
    },
    publisher: {
      "@type": "Organization",
      name: PUBLICATION_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/thumbnail/template.png`,
        width: DEFAULT_IMAGE_WIDTH,
        height: DEFAULT_IMAGE_HEIGHT,
      }
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${baseUrl}${generateBlogUrlFromBlog(blog)}`
    },
    keywords: getCategoryName(blog.category) || "News",
    articleSection: getCategoryName(blog.category) || "News",
    isAccessibleForFree: true,
  };
}

// Generate Breadcrumb Schema
function generateBreadcrumbSchema(blog, baseUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": baseUrl
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Blog",
        "item": `${baseUrl}/blog`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": getCategoryName(blog.category) || "Category",
        "item": `${baseUrl}/blog/${getCategorySlug(blog.category)}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": blog.title,
        "item": `${baseUrl}${generateBlogUrlFromBlog(blog)}`
      }
    ]
  };
}

// Generate FAQ Schema
function generateFAQSchema(blog) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is this blog about?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": extractText(blog.content, 150)
        }
      },
      {
        "@type": "Question",
        "name": `Where can I read more ${getCategoryName(blog.category) || "blog"} coverage?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `You can explore more stories in our ${getCategoryName(blog.category) || "blog"} section for related updates and explainers.`
        }
      },
      {
        "@type": "Question",
        "name": "Why is this story important?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "This article highlights the key developments, context, and possible impact of the story in a reader-friendly format."
        }
      }
    ]
  };
}

// Generate Metadata (Next.js 15 compatible)
export async function generateMetadata({ params }) {
  const { category, slug } = await params;
  const blog = await getBlog(category, slug);
  const baseUrl = process.env.BASE_URL || "https://ezyfinance.info";

  if (!blog || getCategorySlug(blog.category) !== category) {
    return {
      title: "Blog Not Found",
      description: "The requested blog post could not be found."
    };
  }

  const description = extractText(blog.content, 160);
  const imageUrl = getCanonicalImageUrl(blog);

  return {
    title: blog.title,
    description: description,
    keywords: `${getCategoryName(blog.category)}, finance blog, latest market insights, ${blog.title}`,
    authors: [{ name: "Ezy Finance" }],
    metadataBase: new URL(baseUrl),
    openGraph: {
      title: blog.title,
      description: description,
      url: `${baseUrl}${generateBlogUrlFromBlog(blog)}`,
      siteName: "Ezy Finance",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: blog.title
        }
      ],
      locale: "en_IN",
      type: "article",
      publishedTime: blog.publishedAt || blog.createdAt,
      modifiedTime: blog.updatedAt || blog.publishedAt || blog.createdAt,
      authors: ["Ezy Finance"],
      section: getCategoryName(blog.category),
      tags: [getCategoryName(blog.category), "finance blog", "market insights"]
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: description,
      images: [imageUrl],
      creator: "@ezyfinance",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: `${baseUrl}${generateBlogUrlFromBlog(blog)}`,
    },
  };
}

// Main Page Component
export default async function BlogDetail({ params }) {
  const { category, slug } = await params;
  const blog = await getBlog(category, slug);
  const baseUrl = process.env.BASE_URL || "https://ezyfinance.info";

  if (!blog || getCategorySlug(blog.category) !== category) {
    notFound();
  }

  const readTime = getReadTime(blog.content);
  const publishDate = formatDate(blog.publishedAt || blog.createdAt);
  const imageUrl = blog.image || blog.thumbnail || "";
  const relatedBlogs = await getRelatedBlogs(blog._id, blog.category);
  const adSettings = await getAdSettings();
  const articleContent = injectInternalLinks(blog.content, blog, relatedBlogs);
  const articleBlocks = getArticleBlocks(articleContent);
  const shareUrl = `${baseUrl}${generateBlogUrlFromBlog(blog)}`;
  const smartlinkConfig = ADSTERRA_EXTRAS.find((item) => item.id === "smartlink");


  // Generate all schemas
  const articleSchema = generateArticleSchema(blog, baseUrl);
  const breadcrumbSchema = generateBreadcrumbSchema(blog, baseUrl);
  const faqSchema = generateFAQSchema(blog);
  const authorSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": AUTHOR_NAME,
    "email": AUTHOR_EMAIL,
    "url": `${baseUrl}/author/milan-soni`,
    "jobTitle": "Founder & Content Publisher",
    // Uncomment and add social links if available
    // "sameAs": [
    //   "https://x.com/ezyfinance"
    // ]
  };

  return (
    <>
      <GoogleNewsSwgScript />
      {/* JSON-LD Schemas */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(authorSchema) }}
      />

      <div className="blog-detail-page">
        <div className="container">
          {/* Breadcrumb Navigation */}
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <ol>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/blog">Blog</Link></li>
              <li><Link href={`/blog/${getCategorySlug(blog.category)}`}>{getCategoryName(blog.category)}</Link></li>
              <li aria-current="page">{blog.title}</li>
            </ol>
          </nav>

          <div className="article-layout">
            <article className="blog-article">
              {isAdPlacementEnabled(adSettings, "mobileSticky320x50") ? (
                <div className="blog-top-mobile-ad">
                  <AdsterraBanner
                    placement={ADSTERRA_PLACEMENT_MAP.mobileSticky320x50}
                    slotClassName="ad-slot-mobile"
                    viewport="mobile"
                    stickyMobile
                  />
                </div>
              ) : null}

              <div className="blog-detail-thumbnail">
                <Thumbnail title={blog.title} imageUrl={imageUrl} />
              </div>

              {isAdPlacementEnabled(adSettings, "articleHero468x60") ? (
                <div className="blog-hero-ad">
                  <AdsterraBanner
                    placement={ADSTERRA_PLACEMENT_MAP.articleHero468x60}
                    slotClassName="ad-slot-desktop"
                    viewport="desktop"
                  />
                </div>
              ) : null}

              <header className="blog-header">
                {blog.category && (
                  <Link href={`/blog/${getCategorySlug(blog.category)}`} className="blog-category">
                    {getCategoryName(blog.category)}
                  </Link>
                )}

                <h1 className="blog-title">{blog.title}</h1>

                <div className="blog-author-info">
                  <span>
                    By <Link href="/author/milan-soni">{AUTHOR_NAME}</Link>
                  </span>
                  <span>Published on {publishDate}</span>
                </div>

                <div className="blog-meta">
                  <div className="meta-item">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="1.5"/>
                    </svg>
                    <span>{readTime}</span>
                  </div>
                  <div className="meta-item">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M19 4H5C3.89543 4 3 4.89543 3 6V20C3 21.1046 3.89543 22 5 22H19C20.1046 22 21 21.1046 21 20V6C21 4.89543 20.1046 4 19 4Z" stroke="currentColor" strokeWidth="1.5"/>
                      <path d="M8 2V6M16 2V6M3 10H21" stroke="currentColor" strokeWidth="1.5"/>
                    </svg>
                    <span>{publishDate}</span>
                  </div>
                </div>
              </header>

              <div className="blog-content">
                {articleBlocks.map((block, index) => {
                  const shouldShowSectionAd =
                    isAdPlacementEnabled(adSettings, "articleInline300x250") &&
                    index < articleBlocks.length - 1 &&
                    (index === 0 || index % 2 === 1);

                  return (
                    <div key={`blog-content-block-${index}`}>
                      <div
                        className="blog-content-block"
                        dangerouslySetInnerHTML={{ __html: block }}
                      />
                      {shouldShowSectionAd ? (
                        <div className="blog-inline-ad">
                          <AdsterraBanner
                            placement={ADSTERRA_PLACEMENT_MAP.articleInline300x250}
                          />
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              <div className="share-section">
                <h3>Share this article</h3>
                <ShareButtons title={blog.title} url={shareUrl} />
              </div>
            </article>

            {(relatedBlogs?.length > 0 ||
              isAdPlacementEnabled(adSettings, "articleRail160x300") ||
              (adSettings.globalAdsEnabled && adSettings.smartlink)) && (
              <aside className="article-sidebar">
                {isAdPlacementEnabled(adSettings, "articleRail160x300") ? (
                  <AdsterraBanner
                    placement={ADSTERRA_PLACEMENT_MAP.articleRail160x300}
                    slotClassName="ad-slot-desktop"
                    wrapperClassName="blog-sidebar-ad"
                    viewport="desktop"
                  />
                ) : null}

                {adSettings.globalAdsEnabled && adSettings.smartlink ? (
                  <SmartLinkCard href={smartlinkConfig?.href} />
                ) : null}

                {relatedBlogs?.length > 0 ? (
                  <div className="sidebar-related">
                    <div className="section-header left">
                      <h2 className="section-title">Related Blogs</h2>
                      <p className="section-subtitle">More from {getCategoryName(blog.category)}</p>
                    </div>
                    <Suspense fallback={<LoadingSkeleton />}>
                      <div className="sidebar-related-list">
                        {relatedBlogs.map((relatedBlog) => (
                          <BlogCard key={relatedBlog._id} blog={relatedBlog} />
                        ))}
                      </div>
                    </Suspense>
                  </div>
                ) : null}
              </aside>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
