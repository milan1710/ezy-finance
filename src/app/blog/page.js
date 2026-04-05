import Link from "next/link";
import { notFound } from "next/navigation";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import dbConnect from "@/lib/mongodb";
import { getBlogFilter } from "@/lib/content-type";
import BlogCard from "@/components/BlogCard/BlogCard";
import { getCategoryName } from "@/utils/slugify";
import "./blog-listing.css";

export const dynamic = "force-dynamic";

const BLOGS_PER_PAGE = 9;

function buildPagination(currentPage, totalPages) {
  const pages = [];

  for (let page = 1; page <= totalPages; page += 1) {
    if (
      page === 1 ||
      page === totalPages ||
      (page >= currentPage - 1 && page <= currentPage + 1)
    ) {
      pages.push(page);
      continue;
    }

    if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return pages;
}

async function getBlogListingData(page = 1) {
  await dbConnect();

  const [totalBlogs, blogs, categories] = await Promise.all([
    Blog.countDocuments(getBlogFilter()),
    Blog.find(getBlogFilter())
      .sort({ updatedAt: -1, publishedAt: -1, createdAt: -1 })
      .skip((page - 1) * BLOGS_PER_PAGE)
      .limit(BLOGS_PER_PAGE)
      .lean(),
    Category.find().sort({ name: 1 }).lean(),
  ]);

  return {
    totalBlogs,
    totalPages: Math.max(1, Math.ceil(totalBlogs / BLOGS_PER_PAGE)),
    blogs: JSON.parse(JSON.stringify(blogs)),
    categories: JSON.parse(JSON.stringify(categories)),
  };
}

export default async function BlogListPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const currentPage = Math.max(1, Number.parseInt(resolvedSearchParams?.page || "1", 10) || 1);

  let data;

  try {
    data = await getBlogListingData(currentPage);
  } catch (error) {
    console.error("Blog Listing Error:", error);
    notFound();
  }

  const { totalBlogs, totalPages, blogs, categories } = data;
  const visibleCategories = categories.slice(0, 8);
  const paginationItems = buildPagination(currentPage, totalPages);

  return (
    <div className="blog-listing-page">
      <section className="blog-hero-shell">
        <div className="container">
          <div className="blog-hero-layout">
            <div className="blog-hero-copy">
              <span className="blog-hero-kicker">Finance Blog Desk</span>
              <div className="blog-hero-orb blog-hero-orb-one"></div>
              <div className="blog-hero-orb blog-hero-orb-two"></div>
              <div className="blog-hero-gridlines"></div>
              <h1 className="blog-hero-title">Har finance topic ko clean Hinglish me samjho, bina noise ke.</h1>
              <p className="blog-hero-description">
                Yahan direct latest blogs milenge. Better reading experience, category-wise discovery,
                aur practical explainers ke saath blog section ko fully balanced rakha gaya hai.
              </p>

              <div className="blog-hero-stats">
                <span className="hero-stat-pill">{totalBlogs} latest blogs</span>
                <span className="hero-stat-pill">{categories.length} active categories</span>
                <span className="hero-stat-pill">Fast reading, deep clarity</span>
              </div>

              <div className="blog-category-strip">
                {visibleCategories.map((category) => (
                  <Link key={category._id} href={`/blog/${category.slug}`} className="blog-category-pill">
                    {category.name}
                  </Link>
                ))}
                <Link href="/categories" className="blog-category-pill all-categories-pill">
                  View All Categories
                </Link>
              </div>
              <div className="blog-hero-ticker" aria-hidden="true">
                <span>Stocks</span>
                <span>Mutual Funds</span>
                <span>IPO</span>
                <span>Crypto</span>
                <span>Banking</span>
                <span>Business</span>
              </div>
            </div>

            <div className="blog-hero-side">
              <div className="blog-side-card primary">
                <span className="blog-side-label">Reading Style</span>
                <strong>Deep explainers with simple flow</strong>
                <p>Har blog ko readable sections, useful takeaways aur cleaner pacing ke saath present kiya gaya hai.</p>
              </div>
              <div className="blog-side-card">
                <span className="blog-side-label">Discovery</span>
                <strong>Category-wise learning</strong>
                <p>Latest blog posts aur topic-specific archives dono ko fast discover karne ke liye layout optimize hai.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="blog-grid-section">
        <div className="container">
          <div className="section-heading-row listing-heading minimal">
            <div>
              <h2 className="section-title">Latest Blogs</h2>
            </div>
            <div className="section-mini-filters">
              {visibleCategories.slice(0, 4).map((category) => (
                <Link key={category._id} href={`/blog/${category.slug}`} className="section-filter-pill">
                  {getCategoryName(category)}
                </Link>
              ))}
            </div>
          </div>

          {blogs.length > 0 ? (
            <>
              <div className="blogs-grid">
                {blogs.map((blog) => (
                  <BlogCard
                    key={blog._id}
                    blog={blog}
                  />
                ))}
              </div>

              {totalPages > 1 ? (
                <div className="pagination-container">
                  <div className="pagination">
                    {currentPage > 1 ? (
                      <Link href={`/blog?page=${currentPage - 1}`} className="pagination-link">
                        Previous
                      </Link>
                    ) : (
                      <span className="pagination-link disabled">Previous</span>
                    )}

                    <div className="pagination-pages">
                      {paginationItems.map((item, index) =>
                        item === "..." ? (
                          <span key={`ellipsis-${index}`} className="pagination-ellipsis">
                            ...
                          </span>
                        ) : (
                          <Link
                            key={item}
                            href={`/blog?page=${item}`}
                            className={`pagination-page ${item === currentPage ? "active" : ""}`}
                          >
                            {item}
                          </Link>
                        )
                      )}
                    </div>

                    {currentPage < totalPages ? (
                      <Link href={`/blog?page=${currentPage + 1}`} className="pagination-link">
                        Next
                      </Link>
                    ) : (
                      <span className="pagination-link disabled">Next</span>
                    )}
                  </div>

                  <p className="pagination-info">
                    Page {currentPage} of {totalPages} · Showing blog-only content, separate from news feed.
                  </p>
                </div>
              ) : null}
            </>
          ) : (
            <div className="no-blogs">
              <h3>No blogs published yet</h3>
              <p>Admin panel se generate hone ke baad naye blog yahin show honge.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export const metadata = {
  title: "Finance Blogs | Ezy Finance",
  description: "Category-wise Hinglish finance blogs, explainers, and practical learning articles on Ezy Finance.",
  alternates: {
    canonical: "https://ezyfinance.info/blog",
  },
  openGraph: {
    title: "Finance Blogs | Ezy Finance",
    description: "Category-wise Hinglish finance blogs, explainers, and practical learning articles on Ezy Finance.",
    url: "https://ezyfinance.info/blog",
    siteName: "Ezy Finance",
    images: [
      {
        url: "/thumbnail/template.png",
        width: 1200,
        height: 630,
        alt: "Ezy Finance Blogs",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Finance Blogs | Ezy Finance",
    description: "Category-wise Hinglish finance blogs, explainers, and practical learning articles on Ezy Finance.",
    images: ["/thumbnail/template.png"],
    creator: "@ezyfinance",
  },
};
