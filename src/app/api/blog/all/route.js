import { NextResponse } from 'next/server';
import Blog from '@/models/Blog';
import dbConnect from '@/lib/mongodb';
import { getBlogFilter } from '@/lib/content-type';
import { getCategoryName, getCategorySlug } from '@/utils/slugify';

export async function GET() {
  try {
    // Establish database connection
    await dbConnect();

    // Fetch all blog posts with the most recently updated item first
    const blogs = await Blog.find(getBlogFilter())
      .sort({ updatedAt: -1, publishedAt: -1, createdAt: -1 })
      .select('title slug image category publishedAt updatedAt author createdAt');

    // Validate and sanitize blog data
    const sanitizedBlogs = blogs.map(blog => ({
      _id: blog._id.toString(),
      title: blog.title || 'Untitled',
      slug: blog.slug || '',
      image: blog.image || '',
      category: blog.category
        ? {
            name: getCategoryName(blog.category),
            slug: getCategorySlug(blog.category),
          }
        : null,
      createdAt: blog.createdAt || blog.publishedAt || new Date(),
      publishedAt: blog.publishedAt || new Date(),
      updatedAt: blog.updatedAt || blog.publishedAt || blog.createdAt || new Date(),
      author: blog.author || 'Milan Soni'
    }));

    return NextResponse.json({ 
      success: true, 
      blogs: sanitizedBlogs,
      total: sanitizedBlogs.length
    });
  } catch (error) {
    console.error('Blog Fetch Error:', {
      message: error.message,
      stack: error.stack
    });

    return NextResponse.json({ 
      success: false, 
      error: 'Failed to fetch blogs',
      details: error.message 
    }, { status: 500 });
  }
}
