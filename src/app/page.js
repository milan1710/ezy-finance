import BlogCard from "@/components/BlogCard/BlogCard";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import AdsterraBanner from "@/components/Ads/AdsterraBanner";
import SmartLinkCard from "@/components/Ads/SmartLinkCard";
import { ADSTERRA_EXTRAS, ADSTERRA_PLACEMENT_MAP, isAdPlacementEnabled } from "@/lib/ad-settings";
import { getAdSettings } from "@/lib/ad-settings-server";
import { generateBlogUrlFromBlog, getCategoryName } from "@/utils/slugify";
import "./homepage.css";

export const dynamic = "force-dynamic";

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

export async function generateMetadata() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://news.ezydigital.in";

  return {
    title: "Ezy News - Breaking News, India News, World News, Tech & Business",
    description:
      "Ezy News brings breaking news, India updates, world headlines, tech stories, business reports, and sports coverage in a modern fast-reading format.",
    keywords: "breaking news, India news, world news, tech news, business news, sports news, Ezy News",
    authors: [{ name: "Ezy News" }],
    metadataBase: new URL(baseUrl),
    openGraph: {
      title: "Ezy News - Breaking News, India News, World News, Tech & Business",
      description:
        "Read the latest breaking news, India updates, global stories, business developments, and tech headlines on Ezy News.",
      url: baseUrl,
      siteName: "Ezy News",
      images: [
        {
          url: "/thumbnail/template.png",
          width: 1200,
          height: 630,
          alt: "Ezy News homepage",
        },
      ],
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "Ezy News - Breaking News, India News, World News, Tech & Business",
      description:
        "Read the latest breaking news, India updates, global stories, business developments, and tech headlines on Ezy News.",
      images: ["/thumbnail/template.png"],
      creator: "@ezydigital",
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
          <h1 className="section-title">Breaking News Right Now</h1>
        </div>
        <p className="section-note">Fast updates, premium reading experience, and a newsroom-first layout.</p>
      </div>

      <div className="featured-layout">
        <Link href={generateBlogUrlFromBlog(main)} className="featured-main-card">
          {main.image ? (
            <Image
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
                <Image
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

  const totalBlogs = await Blog.countDocuments({});
  const totalPages = Math.ceil(totalBlogs / postsPerPage);

  const blogs = await Blog.find({})
    .sort({ publishedAt: -1, createdAt: -1 })
    .skip((currentPage - 1) * postsPerPage)
    .limit(postsPerPage)
    .lean();

  const serializedBlogs = JSON.parse(JSON.stringify(blogs));
  const adSettings = await getAdSettings();
  const { main, side, remaining } = getLeadBlogs(serializedBlogs);
  const trendingBlogs = serializedBlogs.slice(0, 5);
  const techBlogs = getSectionBlogs(serializedBlogs, "Tech");
  const businessBlogs = getSectionBlogs(serializedBlogs, "Business");
  const sportsBlogs = getSectionBlogs(serializedBlogs, "Sports");
  const smartlinkConfig = ADSTERRA_EXTRAS.find((item) => item.id === "smartlink");

  return (
    <div className="homepage">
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

          <div className="section-heading compact">
            <div>
              <span className="eyebrow">Latest</span>
              <h2 className="section-title">Latest News</h2>
            </div>
            <p className="section-note">Fresh headlines across India, world, business, and technology.</p>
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

          <CategorySection title="Tech" blogs={techBlogs} />
          <CategorySection title="Business" blogs={businessBlogs} />
          <CategorySection title="Sports" blogs={sportsBlogs} />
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
