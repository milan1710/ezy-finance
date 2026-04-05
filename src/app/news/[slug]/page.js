import React from "react";
import Image from "next/image";
import Link from "next/link";
import dbConnect from "@/lib/mongodb";
import Blog from "@/models/Blog";
import AdsterraBanner from "@/components/Ads/AdsterraBanner";
import SmartLinkCard from "@/components/Ads/SmartLinkCard";
import GoogleNewsSwgScript from "@/components/GoogleNewsSwgScript/GoogleNewsSwgScript";
import ShareButtons from "@/components/ShareButtons/ShareButtons";
import { ADSTERRA_EXTRAS, ADSTERRA_PLACEMENT_MAP, isAdPlacementEnabled } from "@/lib/ad-settings";
import { getAdSettings } from "@/lib/ad-settings-server";
import { getArticleBlocks } from "@/lib/article-content";
import {
  DEFAULT_IMAGE_HEIGHT,
  DEFAULT_IMAGE_WIDTH,
  PUBLICATION_NAME,
  getAuthorName,
  getCanonicalImageUrl,
} from "@/lib/publishing";
import { getNewsFilter } from "@/lib/content-type";
import { generateBlogUrlFromBlog, getCategoryName, getCategorySlug } from "@/utils/slugify";
import "./news-detail.css";

export const dynamic = "force-dynamic";
const NEXT_IMAGE_ALLOWED_HOSTS = new Set([
  "c.ndtvimg.com",
  "i.ndtvimg.com",
  "images.unsplash.com",
  "plus.unsplash.com",
]);

function extractText(html, maxLength = 160) {
  if (!html) return "";
  const plainText = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return plainText.length > maxLength ? `${plainText.slice(0, maxLength)}...` : plainText;
}

function canUseNextImage(src = "") {
  const value = String(src || "").trim();

  if (!value) {
    return false;
  }

  if (value.startsWith("/")) {
    return true;
  }

  try {
    const parsed = new URL(value);
    return NEXT_IMAGE_ALLOWED_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}

function SafeNewsImage({ src, alt, className, sizes, priority = false }) {
  if (!src) {
    return null;
  }

  if (canUseNextImage(src)) {
    return (
      <Image
        className={className}
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
      />
    );
  }

  return (
    // External news images can come from arbitrary RSS hosts, so we intentionally bypass Next image optimization here.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
    />
  );
}

function injectInternalLinks(content, post, relatedPosts = []) {
  if ((content.match(/https:\/\/ezyfinance\.info\//g) || []).length >= 2) {
    return content;
  }

  const links = [
    `<a href="https://ezyfinance.info/">latest finance news</a>`,
    `<a href="https://ezyfinance.info/category/${getCategorySlug(post.category)}">${getCategoryName(post.category)} news section</a>`,
    ...relatedPosts.slice(0, 2).map((related) => `<a href="https://ezyfinance.info${generateBlogUrlFromBlog(related)}">${related.title}</a>`),
  ];

  return content.replace(
    /<\/article>\s*$/i,
    `<section><h2>Continue Reading</h2><p>Aur coverage ke liye ${links.slice(0, 3).join(", ")} bhi dekh sakte hain.</p></section></article>`
  );
}

function generateNewsSchema(post, relatedPosts = []) {
  const baseUrl = "https://ezyfinance.info";
  const imageUrl = getCanonicalImageUrl(post);
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    image: [
      {
        "@type": "ImageObject",
        url: imageUrl,
        width: DEFAULT_IMAGE_WIDTH,
        height: DEFAULT_IMAGE_HEIGHT,
      },
    ],
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt || post.publishedAt || post.createdAt,
    description: extractText(post.content, 180),
    articleSection: getCategoryName(post.category),
    isAccessibleForFree: true,
    author: {
      "@type": "Person",
      name: getAuthorName(post),
    },
    publisher: {
      "@type": "Organization",
      name: PUBLICATION_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/thumbnail/template.png`,
        width: DEFAULT_IMAGE_WIDTH,
        height: DEFAULT_IMAGE_HEIGHT,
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
  const post = await Blog.findOne(getNewsFilter({ slug })).lean();

  if (!post) {
    return {
      title: "News Not Found",
      description: "The requested news article could not be found.",
    };
  }

  const description = extractText(post.content, 160);
  const canonicalUrl = `https://ezyfinance.info${generateBlogUrlFromBlog(post)}`;
  const imageUrl = getCanonicalImageUrl(post);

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
      images: [{ url: imageUrl, width: DEFAULT_IMAGE_WIDTH, height: DEFAULT_IMAGE_HEIGHT, alt: post.title }],
      type: "article",
      publishedTime: post.publishedAt || post.createdAt,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function NewsDetailPage({ params }) {
  const { slug } = await params;
  await dbConnect();
  const adSettings = await getAdSettings();

  let post = null;
  let relatedPosts = [];
  let loadError = false;

  try {
    post = await Blog.findOne(getNewsFilter({ slug })).lean();

    if (post) {
      relatedPosts = await Blog.find(getNewsFilter({
        category: post.category,
        slug: { $ne: post.slug },
        image: { $exists: true, $ne: "" },
      }))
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
  const articleBlocks = getArticleBlocks(articleContent);
  const schema = generateNewsSchema(post, relatedPosts);
  const shareUrl = `https://ezyfinance.info${generateBlogUrlFromBlog(post)}`;
  const smartlinkConfig = ADSTERRA_EXTRAS.find((item) => item.id === "smartlink");

  return (
    <>
      <GoogleNewsSwgScript />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <div className="news-layout">
        <article className="news-detail-container">
          {isAdPlacementEnabled(adSettings, "mobileSticky320x50") ? (
            <div className="article-top-mobile-ad">
              <AdsterraBanner
                placement={ADSTERRA_PLACEMENT_MAP.mobileSticky320x50}
                slotClassName="ad-slot-mobile"
                viewport="mobile"
                stickyMobile
              />
            </div>
          ) : null}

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
              <SafeNewsImage
                className="news-image"
                src={image}
                alt={post.title}
                sizes="(max-width: 768px) 100vw, 700px"
                priority
              />
            </div>
          ) : null}

          {isAdPlacementEnabled(adSettings, "articleHero468x60") ? (
            <div className="article-hero-ad">
              <AdsterraBanner
                placement={ADSTERRA_PLACEMENT_MAP.articleHero468x60}
                slotClassName="ad-slot-desktop"
                viewport="desktop"
              />
            </div>
          ) : null}

          <div className="news-content">
            {articleBlocks.map((block, index) => {
              const shouldShowSectionAd =
                isAdPlacementEnabled(adSettings, "articleInline300x250") &&
                index < articleBlocks.length - 1 &&
                (index === 0 || index % 2 === 1);

              return (
                <React.Fragment key={`article-block-${index}`}>
                  <div
                    className="news-content-block"
                    dangerouslySetInnerHTML={{ __html: block }}
                  />
                  {shouldShowSectionAd ? (
                    <div className="article-section-ad">
                      <AdsterraBanner
                        placement={ADSTERRA_PLACEMENT_MAP.articleInline300x250}
                      />
                    </div>
                  ) : null}
                </React.Fragment>
              );
            })}
          </div>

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

        <aside className="news-rail">
          {isAdPlacementEnabled(adSettings, "articleRail160x300") ? (
            <AdsterraBanner
              placement={ADSTERRA_PLACEMENT_MAP.articleRail160x300}
              slotClassName="ad-slot-desktop"
              wrapperClassName="news-rail-ad"
              viewport="desktop"
            />
          ) : null}
          {adSettings.globalAdsEnabled && adSettings.smartlink ? (
            <SmartLinkCard href={smartlinkConfig?.href} />
          ) : null}
        </aside>
      </div>
    </>
  );
}
