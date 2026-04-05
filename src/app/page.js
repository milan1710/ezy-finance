import BlogCard from "@/components/BlogCard/BlogCard";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import AdsterraBanner from "@/components/Ads/AdsterraBanner";
import SmartLinkCard from "@/components/Ads/SmartLinkCard";
import { ADSTERRA_EXTRAS, ADSTERRA_PLACEMENT_MAP, isAdPlacementEnabled } from "@/lib/ad-settings";
import { getAdSettings } from "@/lib/ad-settings-server";
import { getNewsFilter } from "@/lib/content-type";
import { PRIMARY_FINANCE_CATEGORIES, SITE_NAME, SITE_URL, X_HANDLE } from "@/lib/config";
import { generateBlogUrlFromBlog, getCategoryName } from "@/utils/slugify";
import "./homepage.css";

export const dynamic = "force-dynamic";
const NEXT_IMAGE_ALLOWED_HOSTS = new Set([
  "c.ndtvimg.com",
  "i.ndtvimg.com",
  "images.unsplash.com",
  "plus.unsplash.com",
]);

function LoadingSkeleton() {
  return (
    <div className="loading-skeleton homepage-shell">
      <div className="skeleton-featured"></div>
      <div className="skeleton-grid"></div>
    </div>
  );
}

function formatDate(dateString) {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getLeadBlogs(blogs) {
  const ordered = [...blogs];
  return {
    main: ordered[0] || null,
    side: ordered.slice(1, 4),
    remaining: ordered.slice(4),
  };
}

function getSectionBlogs(blogs, categoryName, count = 4) {
  return blogs
    .filter((blog) => getCategoryName(blog.category).toLowerCase() === categoryName.toLowerCase())
    .slice(0, count);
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

function SafeHomepageImage({ src, alt, className, fill = false, width, height, sizes, priority = false }) {
  if (!src) {
    return null;
  }

  if (canUseNextImage(src)) {
    if (fill) {
      return (
        <Image
          src={src}
          alt={alt}
          className={className}
          fill
          priority={priority}
          sizes={sizes}
        />
      );
    }

    return (
      <Image
        src={src}
        alt={alt}
        className={className}
        width={width}
        height={height}
        priority={priority}
        sizes={sizes}
      />
    );
  }

  return (
    // External RSS images can come from arbitrary hosts, so we intentionally bypass Next image optimization here.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
    />
  );
}

export async function generateMetadata() {
  const baseUrl = SITE_URL;

  return {
    title: `${SITE_NAME} - Stock Market, IPO, Crypto, Business & Banking News`,
    description:
      "Ezy Finance brings finance-first Hinglish coverage focused on stock market updates, IPO moves, crypto trends, business stories, and banking news.",
    keywords: "stock market news, ipo news, crypto news, business news, banking news, finance news, Ezy Finance",
    authors: [{ name: SITE_NAME }],
    metadataBase: new URL(baseUrl),
    openGraph: {
      title: `${SITE_NAME} - Stock Market, IPO, Crypto, Business & Banking News`,
      description:
        "Read the latest stock market, IPO, crypto, business, and banking headlines on Ezy Finance.",
      url: baseUrl,
      siteName: SITE_NAME,
      images: [
        {
          url: "/thumbnail/template.png",
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} homepage`,
        },
      ],
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${SITE_NAME} - Stock Market, IPO, Crypto, Business & Banking News`,
      description:
        "Read the latest stock market, IPO, crypto, business, and banking headlines on Ezy Finance.",
      images: ["/thumbnail/template.png"],
      creator: X_HANDLE,
    },
    alternates: {
      canonical: baseUrl,
    },
  };
}

function FeaturedPanel({ main, side, adSettings }) {
  if (!main) return null;

  return (
    <section className="featured-news container">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Top Story</span>
          <h1 className="section-title">Finance News Right Now</h1>
        </div>
        <p className="section-note">Fast finance updates, premium reading experience, and a newsroom-first layout.</p>
      </div>

      <div className="featured-layout">
        <Link href={generateBlogUrlFromBlog(main)} className="featured-main-card">
          {main.image ? (
            <SafeHomepageImage
              src={main.image}
              alt={main.title}
              className="featured-main-image"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 66vw"
            />
          ) : null}
          <div className="featured-main-overlay">
            <span className="news-badge">{getCategoryName(main.category)}</span>
            <h2>{main.title}</h2>
            <p>{main.content?.replace(/<[^>]+>/g, "").slice(0, 190)}...</p>
            <div className="featured-meta">
              <span>{formatDate(main.publishedAt || main.createdAt)}</span>
              <span>Lead Story</span>
            </div>
          </div>
        </Link>

        {isAdPlacementEnabled(adSettings, "homepageInline300x250") ? (
          <div className="homepage-hero-mobile-ad">
            <AdsterraBanner
              placement={ADSTERRA_PLACEMENT_MAP.homepageInline300x250}
              wrapperClassName="homepage-banner-ad"
              viewport="mobile"
            />
          </div>
        ) : null}

        <div className="featured-side-list">
          {side.map((blog, index) => (
            <Link key={blog._id} href={generateBlogUrlFromBlog(blog)} className="featured-side-card">
              <div className="featured-side-copy">
                <span className="news-badge ghost-badge">{getCategoryName(blog.category)}</span>
                <h3>{blog.title}</h3>
                <div className="featured-meta">
                  <span>{formatDate(blog.publishedAt || blog.createdAt)}</span>
                  <span>#{index + 2}</span>
                </div>
              </div>
              {blog.image ? (
                <SafeHomepageImage
                  src={blog.image}
                  alt={blog.title}
                  className="featured-side-image"
                  width={120}
                  height={110}
                  sizes="120px"
                />
              ) : null}
            </Link>
          ))}
        </div>
      </div>

      {isAdPlacementEnabled(adSettings, "desktopHeader728x90") ? (
        <div className="homepage-top-ad-band">
          <AdsterraBanner
            placement={ADSTERRA_PLACEMENT_MAP.desktopHeader728x90}
            slotClassName="ad-slot-desktop"
            wrapperClassName="homepage-banner-ad"
            viewport="desktop"
          />
        </div>
      ) : null}

    </section>
  );
}

function HomepageHero() {
  return (
    <section className="homepage-editorial-hero">
      <div className="container">
        <div className="homepage-hero-layout">
          <div className="homepage-editorial-copy">
            <span className="eyebrow">Ezy Finance</span>
            <div className="homepage-hero-orb homepage-hero-orb-one"></div>
            <div className="homepage-hero-orb homepage-hero-orb-two"></div>
            <div className="homepage-hero-gridlines"></div>
            <h1>Har finance topic ko clean Hinglish me samjho, bina noise ke.</h1>
            <p>
              Yahan fast finance updates ke saath readable explainers bhi milte hain. Better reading experience,
              category-wise discovery, aur practical clarity ke saath pura platform ko balanced rakha gaya hai.
            </p>
            <div className="homepage-hero-stats">
              <span className="homepage-stat-pill">Stock Market</span>
              <span className="homepage-stat-pill">IPO</span>
              <span className="homepage-stat-pill">Crypto</span>
            </div>
            <div className="homepage-hero-actions">
              <a href="#latest-news" className="hero-primary-link">Read News</a>
              <Link href="/blog" className="hero-secondary-link">Explore Blogs</Link>
            </div>
            <div className="homepage-hero-ticker" aria-hidden="true">
              <span>Stocks</span>
              <span>Mutual Funds</span>
              <span>IPO</span>
              <span>Crypto</span>
              <span>Banking</span>
              <span>Business</span>
            </div>
          </div>

          <div className="homepage-hero-side">
            <div className="homepage-side-card primary">
              <span className="homepage-side-label">Reading Style</span>
              <strong>Short updates + deep context</strong>
              <p>News ke liye speed aur blogs ke liye clarity, dono ek hi clean flow me.</p>
            </div>
            <div className="homepage-side-card">
              <span className="homepage-side-label">Coverage</span>
              <strong>Stocks, IPO, Crypto, Banking</strong>
              <p>Core finance categories ko readable Hinglish format me organize kiya gaya hai.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrendingSidebar({ blogs }) {
  return (
    <aside className="trending-sidebar">
      <div className="sidebar-card">
        <div className="sidebar-head">
          <span className="eyebrow">Trending</span>
          <h2>Most Read</h2>
        </div>
        <div className="trending-list">
          {blogs.map((blog, index) => (
            <Link key={blog._id} href={generateBlogUrlFromBlog(blog)} className="trending-item">
              <span className="trending-rank">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <span className="trending-category">{getCategoryName(blog.category)}</span>
                <h3>{blog.title}</h3>
                <p>{formatDate(blog.publishedAt || blog.createdAt)}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}

function CategorySection({ title, blogs }) {
  if (!blogs.length) return null;

  return (
    <section className="homepage-category-section">
      <div className="section-heading compact">
        <div>
          <span className="eyebrow">{title}</span>
          <h2 className="section-title">{title} News</h2>
        </div>
      </div>
      <div className="news-grid category-grid">
        {blogs.map((blog) => (
          <BlogCard key={blog._id} blog={blog} />
        ))}
      </div>
    </section>
  );
}

export default async function Home({ searchParams }) {
  const { page: pageParam } = await searchParams;
  const currentPage = parseInt(pageParam) || 1;
  const postsPerPage = 12;

  const connectDB = (await import("@/lib/mongodb")).default;
  await connectDB();
  const Blog = (await import("@/models/Blog")).default;

  const totalBlogs = await Blog.countDocuments(getNewsFilter());
  const totalPages = Math.ceil(totalBlogs / postsPerPage);

  const blogs = await Blog.find(getNewsFilter())
    .sort({ publishedAt: -1, createdAt: -1 })
    .skip((currentPage - 1) * postsPerPage)
    .limit(postsPerPage)
    .lean();

  const serializedBlogs = JSON.parse(JSON.stringify(blogs));
  const adSettings = await getAdSettings();
  const { main, side, remaining } = getLeadBlogs(serializedBlogs);
  const trendingBlogs = serializedBlogs.slice(0, 5);
  const stockMarketBlogs = getSectionBlogs(serializedBlogs, PRIMARY_FINANCE_CATEGORIES[0]);
  const ipoBlogs = getSectionBlogs(serializedBlogs, PRIMARY_FINANCE_CATEGORIES[1]);
  const cryptoBlogs = getSectionBlogs(serializedBlogs, PRIMARY_FINANCE_CATEGORIES[2]);
  const businessBlogs = getSectionBlogs(serializedBlogs, "Business");
  const bankingBlogs = getSectionBlogs(serializedBlogs, PRIMARY_FINANCE_CATEGORIES[4]);
  const smartlinkConfig = ADSTERRA_EXTRAS.find((item) => item.id === "smartlink");

  return (
    <div className="homepage">
      <HomepageHero />
      <FeaturedPanel main={main} side={side} adSettings={adSettings} />

      <div className="container homepage-main-grid">
        <section className="homepage-primary">
          {isAdPlacementEnabled(adSettings, "homepageInline300x250") ? (
            <div className="homepage-inline-ad">
              <AdsterraBanner
                placement={ADSTERRA_PLACEMENT_MAP.homepageInline300x250}
                viewport="desktop"
              />
            </div>
          ) : null}

          <div className="section-heading compact" id="latest-news">
            <div>
              <span className="eyebrow">Latest</span>
              <h2 className="section-title">Latest Finance News</h2>
            </div>
            <p className="section-note">Fresh headlines across stock market, IPO, crypto, business, and banking.</p>
          </div>

          <Suspense fallback={<LoadingSkeleton />}>
            <div className="news-grid latest-grid">
              {remaining.map((blog) => (
                <BlogCard key={blog._id} blog={blog} />
              ))}
            </div>
          </Suspense>

          {isAdPlacementEnabled(adSettings, "homepageMid468x60") ? (
            <div className="homepage-mid-ad">
              <AdsterraBanner
                placement={ADSTERRA_PLACEMENT_MAP.homepageMid468x60}
                slotClassName="ad-slot-desktop"
                viewport="desktop"
              />
            </div>
          ) : null}

          {totalPages > 1 && (
            <div className="pagination">
              {currentPage > 1 ? (
                <Link href={`/?page=${currentPage - 1}`} className="pagination-link">
                  Newer
                </Link>
              ) : (
                <span />
              )}
              <div className="pagination-status">Page {currentPage} of {totalPages}</div>
              {currentPage < totalPages ? (
                <Link href={`/?page=${currentPage + 1}`} className="pagination-link">
                  Older
                </Link>
              ) : (
                <span />
              )}
            </div>
          )}

          <CategorySection title={PRIMARY_FINANCE_CATEGORIES[0]} blogs={stockMarketBlogs} />
          <CategorySection title={PRIMARY_FINANCE_CATEGORIES[1]} blogs={ipoBlogs} />
          <CategorySection title={PRIMARY_FINANCE_CATEGORIES[2]} blogs={cryptoBlogs} />
          <CategorySection title="Business" blogs={businessBlogs} />
          <CategorySection title={PRIMARY_FINANCE_CATEGORIES[4]} blogs={bankingBlogs} />
        </section>

        <div className="homepage-secondary-column">
          <TrendingSidebar blogs={trendingBlogs} />
          {isAdPlacementEnabled(adSettings, "homepageSidebar160x600") ? (
            <AdsterraBanner
              placement={ADSTERRA_PLACEMENT_MAP.homepageSidebar160x600}
              slotClassName="ad-slot-desktop homepage-sidebar-ad-slot"
              wrapperClassName="homepage-sidebar-ad"
              viewport="desktop"
            />
          ) : null}
          {adSettings.globalAdsEnabled && adSettings.smartlink ? (
            <SmartLinkCard href={smartlinkConfig?.href} />
          ) : null}
        </div>
      </div>
    </div>
  );
}
