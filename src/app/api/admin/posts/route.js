import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Blog from "@/models/Blog";
import { BLOG_CONTENT_TYPE, NEWS_CONTENT_TYPE, getBlogFilter, getNewsFilter } from "@/lib/content-type";
import { getCategoryName, getCategorySlug } from "@/utils/slugify";

export async function GET(request) {
  try {
    await dbConnect();
    const requestedType = new URL(request.url).searchParams.get("contentType");
    const query =
      requestedType === BLOG_CONTENT_TYPE
        ? getBlogFilter()
        : requestedType === NEWS_CONTENT_TYPE
          ? getNewsFilter()
          : {};

    const posts = await Blog.find(query, {
      title: 1,
      slug: 1,
      category: 1,
      contentType: 1,
      createdAt: 1,
      updatedAt: 1,
      publishedAt: 1,
    })
      .sort({ updatedAt: -1, publishedAt: -1, createdAt: -1 })
      .lean();

    // Format category to only include name and slug
    const formatted = posts.map(post => ({
      _id: post._id.toString(),
      title: post.title,
      slug: post.slug,
      contentType: post.contentType || NEWS_CONTENT_TYPE,
      category: post.category ? {
        name: getCategoryName(post.category),
        slug: getCategorySlug(post.category)
      } : null,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    }));

    return NextResponse.json({ success: true, posts: formatted });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message || "Unknown error" }, { status: 500 });
  }
}
