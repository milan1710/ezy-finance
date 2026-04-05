import connectDB from "@/lib/mongodb";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import { generateBlog } from "@/lib/ai";
import { detectCategory } from "@/lib/category";
import { refreshIndexingSurfaces } from "@/lib/indexing-routes";
import { slugify } from "@/utils/slugify";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { topic } = await request.json();
    
    // Validate input
    if (!topic) {
      return NextResponse.json(
        { error: "Topic is required" },
        { status: 400 }
      );
    }
    
    await connectDB();

    const categoryName = detectCategory(topic);
    const categorySlug = slugify(categoryName);
    let category = await Category.findOne({ slug: categorySlug });

    if (!category) {
      category = await Category.create({
        name: categoryName,
        slug: categorySlug,
      });
    }
    
    // Generate blog content using AI
    let aiResult;
    try {
      aiResult = await generateBlog(topic, categoryName);
    } catch (aiError) {
      console.error("AI generation error:", aiError);
      return NextResponse.json(
        { error: "AI generation failed. Please try again." },
        { status: 500 }
      );
    }

    const generatedTitle = aiResult?.title || topic;
    const generatedContent = aiResult?.content || "";

    if (!generatedContent) {
      return NextResponse.json(
        { error: "AI returned empty content. Please try again." },
        { status: 500 }
      );
    }
    
    // Generate slug
    let slug = slugify(generatedTitle);
    let existingBlog = await Blog.findOne({ slug });
    let counter = 1;
    while (existingBlog) {
      slug = `${slugify(generatedTitle)}-${counter}`;
      existingBlog = await Blog.findOne({ slug });
      counter++;
    }
    
    // Create blog
    const blog = await Blog.create({
      title: generatedTitle,
      content: generatedContent,
      slug: slug,
      category: category.name,
      thumbnail: "/thumbnail/template.png",
      author: "Milan Soni",
      createdAt: new Date(),
      updatedAt: new Date()
    });

    refreshIndexingSurfaces();
    
    return NextResponse.json({
      success: true,
      blog: {
        _id: blog._id.toString(),
        title: blog.title,
        content: blog.content,
        slug: blog.slug,
        category: category.name,
        thumbnail: blog.thumbnail,
        createdAt: blog.createdAt,
        updatedAt: blog.updatedAt
      },
      detectedCategory: category.name,
      url: `/blog/${category.slug}/${slug}`
    }, { status: 201 });
    
  } catch (error) {
    console.error("Blog generation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate blog" },
      { status: 500 }
    );
  }
}
