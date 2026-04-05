import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Blog from "@/models/Blog";
import { getCategoryName, getCategorySlug } from "@/utils/slugify";

export async function GET() {
  try {
    await dbConnect();
    const posts = await Blog.find({}, {
      title: 1,
      slug: 1,
      category: 1,
      createdAt: 1,
      updatedAt: 1,
      publishedAt: 1,
    })
      .sort({ updatedAt: -1, publishedAt: -1, createdAt: -1 })
      .lean();

    // Format category to only include name and slug
    const formatted = posts.map(post => ({
      title: post.title,
      slug: post.slug,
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
