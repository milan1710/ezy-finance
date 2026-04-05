
import Image from "next/image";
import Link from "next/link";
import Blog from "@/models/Blog";
import connectDB from "@/lib/mongodb";
import { AUTHOR_NAME, AUTHOR_EMAIL } from "@/lib/config";
import { getNewsFilter } from "@/lib/content-type";
import { generateBlogUrlFromBlog } from "@/utils/slugify";
import "./author.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `${AUTHOR_NAME} - Author | Ezy Finance`,
  description: `Meet ${AUTHOR_NAME}, Founder & Content Publisher at Ezy Finance. Expert in digital publishing, AI, and finance news operations. Connect for insights and updates.`,
  keywords: `${AUTHOR_NAME}, Ezy Finance, Author, Finance News Publisher, AI, Founder, Contact`,
  openGraph: {
    title: `${AUTHOR_NAME} - Author | Ezy Finance`,
    description: `Meet ${AUTHOR_NAME}, Founder & Content Publisher at Ezy Finance. Expert in digital publishing, AI, and finance news operations.`,
    url: "https://ezyfinance.info/author/milan-soni",
    siteName: "Ezy Finance",
    images: [
      {
        url: "/thumbnail/template.png",
        width: 1200,
        height: 630,
        alt: `${AUTHOR_NAME} - Ezy Finance Author`
      }
    ],
    locale: "en_IN",
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: `${AUTHOR_NAME} - Author | Ezy Finance`,
    description: `Meet ${AUTHOR_NAME}, Founder & Content Publisher at Ezy Finance.`,
    images: ["/thumbnail/template.png"],
    creator: "@ezyfinance",
  },
  alternates: {
    canonical: "https://ezyfinance.info/author/milan-soni",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function AuthorMilanSoniPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": AUTHOR_NAME,
    "email": AUTHOR_EMAIL,
    "url": "https://ezyfinance.info/author/milan-soni",
    "jobTitle": "Founder & Content Publisher",
    // Uncomment and add social links if available
    // "sameAs": [
    //   "https://x.com/ezyfinance"
    // ]
  };

  await connectDB();
  const posts = await Blog.find(getNewsFilter({ author: AUTHOR_NAME }))
    .sort({ createdAt: -1 })
    .lean();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="author-page">
        <section className="author-hero">
          <div className="container">
            <div className="author-profile">
              <div className="profile-image">
                <Image
                  src="/thumbnail/template.png"
                  alt="Milan Soni profile photo"
                  width={160}
                  height={160}
                  className="profile-img"
                />
              </div>
              <div className="profile-details">
                <h1 className="author-name">{AUTHOR_NAME}</h1>
                <h2 className="author-role">Founder &amp; Content Publisher</h2>
                <p className="author-bio">
                  Milan Soni is a passionate digital publishing strategist and the visionary Founder of Ezy Finance. With a strong background in AI-driven content creation and news publishing, Milan blends technology and journalism to deliver timely, reliable, and engaging finance news to readers. His expertise spans SEO, content strategy, and leveraging artificial intelligence to enhance the finance news experience. Milan is dedicated to maintaining the highest standards of accuracy and trust in digital media.
                </p>
                <div className="author-contact">
                  <p><strong>Email:</strong> <a href={`mailto:${AUTHOR_EMAIL}`}>{AUTHOR_EMAIL}</a></p>
                  <p><strong>Phone:</strong> <a href="tel:+919512648085">+91 9512648085</a></p>
                  <p><strong>Address:</strong> 212, 3rd Floor, Nilkamal Complex, Adarsh Street, Upleta - 360490</p>
                </div>
                <div className="author-social">
                  {/* Optional: Add social links here */}
                  {/* Example: <a href="https://x.com/ezyfinance" target="_blank" rel="noopener noreferrer">Twitter</a> */}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* More articles by Milan Soni */}
        <section className="author-articles">
          <div className="container">
            <h2 className="author-articles-title">More articles by {AUTHOR_NAME}</h2>
            <div className="author-articles-list">
              {posts.length === 0 ? (
                <p>No articles found.</p>
              ) : (
                posts.map(post => (
                  <div key={post._id} className="author-article-item">
                    <Link href={generateBlogUrlFromBlog(post)} className="author-article-link">
                      {post.title}
                    </Link>
                    <span className="author-article-date">{new Date(post.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
