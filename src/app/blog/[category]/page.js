import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import connectDB from "@/lib/mongodb";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import BlogCard from "@/components/BlogCard/BlogCard";
import { getBlogFilter } from "@/lib/content-type";
import "./category-page.css";

export const dynamic = "force-dynamic";

const POSTS_PER_PAGE = 9;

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

async function getCategoryPosts(categorySlug, page = 1) {
  await connectDB();

  const category = await Category.findOne({ slug: categorySlug }).lean();
  if (!category) {
    return null;
  }

  const filter = getBlogFilter({ category: category.name });
  const [blogs, totalBlogs, allCategories] = await Promise.all([
    Blog.find(filter)
      .sort({ updatedAt: -1, publishedAt: -1, createdAt: -1 })
      .skip((page - 1) * POSTS_PER_PAGE)
      .limit(POSTS_PER_PAGE)
      .lean(),
    Blog.countDocuments(filter),
    Category.find().sort({ name: 1 }).lean(),
  ]);

  return {
    category: JSON.parse(JSON.stringify(category)),
    blogs: JSON.parse(JSON.stringify(blogs)),
    totalBlogs,
    totalPages: Math.max(1, Math.ceil(totalBlogs / POSTS_PER_PAGE)),
    allCategories: JSON.parse(JSON.stringify(allCategories)),
  };
}

export async function generateMetadata({ params }) {
  const { category } = await params;

  await connectDB();
  const categoryData = await Category.findOne({ slug: category }).lean();

  if (!categoryData) {
    return {
      title: "Category Not Found",
      description: "The requested blog category could not be found.",
    };
  }

  const baseUrl = process.env.BASE_URL || "https://ezyfinance.info";

  return {
    title: `${categoryData.name} Blogs | Ezy Finance`,
    description: `Explore ${categoryData.name} finance blogs, explainers, and practical Hinglish guides on Ezy Finance.`,
    metadataBase: new URL(baseUrl),
    openGraph: {
      title: `${categoryData.name} Blogs | Ezy Finance`,
      description: `Explore ${categoryData.name} finance blogs, explainers, and practical Hinglish guides on Ezy Finance.`,
      url: `${baseUrl}/blog/${category}`,
      siteName: "Ezy Finance",
      images: [
        {
          url: categoryData.thumbnail || "/thumbnail/category.png",
          width: 1200,
          height: 630,
          alt: categoryData.name,
        },
      ],
      locale: "en_IN",
      type: "website",
    },
    alternates: {
      canonical: `${baseUrl}/blog/${category}`,
    },
  };
}

export default async function CategoryPage({ params, searchParams }) {
  const { category } = await params;
  const resolvedSearchParams = await searchParams;
  const currentPage = Math.max(1, Number.parseInt(resolvedSearchParams?.page || "1", 10) || 1);

  const data = await getCategoryPosts(category, currentPage);

  if (!data) {
    notFound();
  }

  const { category: categoryData, blogs, totalBlogs, totalPages, allCategories } = data;
  const paginationItems = buildPagination(currentPage, totalPages);

  return (
    <div className="category-page">
      <section className="category-hero">
        <div className="container">
          <div className="category-hero-layout">
            <div className="category-hero-copy">
              <span className="section-eyebrow">Category Archive</span>
              <h1 className="category-hero-title">{categoryData.name} blogs for focused finance learning</h1>
              <p className="category-hero-description">
                Is section me sirf {categoryData.name} category ke blog explainers dikh rahe hain. News feed se
                alag, yahan deeper breakdowns aur practical reading experience maintain kiya gaya hai.
              </p>
              <div className="category-stats">
                <span className="stat-badge">{totalBlogs} blog articles</span>
                <span className="stat-badge">Dedicated category archive</span>
                <Link href="/blog" className="stat-badge stat-badge-link">
                  Back to All Blogs
                </Link>
              </div>
            </div>

            <div className="category-hero-visual">
              <Image
                src={categoryData.thumbnail || "/thumbnail/category.png"}
                alt={categoryData.name}
                width={220}
                height={220}
                priority
              />
            </div>
          </div>

          <div className="category-pill-row">
            {allCategories.slice(0, 10).map((item) => (
              <Link
                key={item._id}
                href={`/blog/${item.slug}`}
                className={`category-pill ${item.slug === categoryData.slug ? "active" : ""}`}
              >
                {item.name}
              </Link>
            ))}
            <Link href="/categories" className="category-pill">
              View All Categories
            </Link>
          </div>
        </div>
      </section>

      <section className="category-blogs-section">
        <div className="container">
          {blogs.length > 0 ? (
            <>
              <div className="section-heading-row">
                <div>
                  <span className="section-eyebrow">Latest In {categoryData.name}</span>
                  <h2 className="section-title">Readable blog explainers in one place</h2>
                </div>
                <p className="section-copy">
                  Page {currentPage} par curated category-specific blog cards dikh rahe hain, without mixing news posts.
                </p>
              </div>

              <div className="blogs-grid">
                {blogs.map((blog, index) => (
                  <BlogCard key={blog._id} blog={blog} featured={currentPage === 1 && index === 0} />
                ))}
              </div>

              {totalPages > 1 ? (
                <div className="pagination-container">
                  <div className="pagination">
                    {currentPage > 1 ? (
                      <Link href={`/blog/${categoryData.slug}?page=${currentPage - 1}`} className="pagination-link">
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
                            href={`/blog/${categoryData.slug}?page=${item}`}
                            className={`pagination-page ${item === currentPage ? "active" : ""}`}
                          >
                            {item}
                          </Link>
                        )
                      )}
                    </div>

                    {currentPage < totalPages ? (
                      <Link href={`/blog/${categoryData.slug}?page=${currentPage + 1}`} className="pagination-link">
                        Next
                      </Link>
                    ) : (
                      <span className="pagination-link disabled">Next</span>
                    )}
                  </div>

                  <p className="pagination-info">
                    {categoryData.name} archive · page {currentPage} of {totalPages}
                  </p>
                </div>
              ) : null}
            </>
          ) : (
            <div className="no-blogs">
              <h3>No blog articles in this category yet</h3>
              <p>Admin panel se is category me blog generate hoga to woh yahin show hoga.</p>
              <Link href="/blog" className="empty-link">
                Explore All Blogs
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
