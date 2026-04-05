import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import Blog from "@/models/Blog";
import dbConnect from "@/lib/mongodb";
import { generateBlogUrlFromBlog, getCategoryName } from "@/utils/slugify";

export const dynamic = "force-dynamic";

export default async function BlogListPage() {
  try {
    await dbConnect();
  } catch (error) {
    console.error("Blog Listing Error:", error);
    notFound();
  }

  const blogs = await Blog.find({})
    .sort({ publishedAt: -1 })
    .select("title slug image category publishedAt author");

  return (
    <div className="blog-listing container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Latest News</h1>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map((blog) => (
          <Link
            key={blog.slug}
            href={generateBlogUrlFromBlog(blog)}
            className="blog-card block bg-white shadow-md rounded-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
          >
            {blog.image ? (
              <Image
                src={blog.image}
                alt={blog.title}
                className="w-full h-48 object-cover"
                width={640}
                height={360}
                sizes="(max-width: 1024px) 100vw, 33vw"
              />
            ) : null}
            <div className="p-4">
              <h2 className="text-xl font-semibold mb-2 line-clamp-2">{blog.title}</h2>
              <div className="text-sm text-gray-600 flex justify-between">
                <span>{blog.author}</span>
                <span>{new Date(blog.publishedAt).toLocaleDateString()}</span>
              </div>
              <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mt-2">
                {getCategoryName(blog.category)}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export const metadata = {
  title: "Latest News | EzyNews",
  description: "Stay updated with the latest AI-generated news in Hinglish",
};
