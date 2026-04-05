import connectDB from "@/lib/mongodb";
import Blog from "@/models/Blog";
import Category from "@/models/Category";
import { generateBlog } from "@/lib/blog-ai";
import { detectCategory } from "@/lib/category";
import { BLOG_CONTENT_TYPE } from "@/lib/content-type";
import { refreshIndexingSurfaces } from "@/lib/indexing-routes";
import { slugify } from "@/utils/slugify";
import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const BLOG_UPLOAD_DIR = path.join(PUBLIC_DIR, "uploads", "blogs");

function sanitizeFilename(value = "image") {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "blog-image";
}

function sanitizeImageUrl(value = "") {
  const trimmed = String(value || "").trim();

  if (!trimmed) {
    return "";
  }

  if (trimmed.startsWith("/")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return "";
  }

  return "";
}

async function saveUpload(file, title) {
  if (!file || typeof file.arrayBuffer !== "function" || !file.size) {
    return "";
  }

  await mkdir(BLOG_UPLOAD_DIR, { recursive: true });
  const extension = path.extname(file.name || "").toLowerCase() || ".png";
  const fileName = `${Date.now()}-${sanitizeFilename(title)}${extension}`;
  const absolutePath = path.join(BLOG_UPLOAD_DIR, fileName);
  const buffer = Buffer.from(await file.arrayBuffer());

  await writeFile(absolutePath, buffer);

  return `/uploads/blogs/${fileName}`;
}

async function parseRequestPayload(request) {
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    return {
      topic: String(formData.get("topic") || "").trim(),
      imageUrl: String(formData.get("imageUrl") || "").trim(),
      imageFile: formData.get("image"),
      categoryId: String(formData.get("categoryId") || "").trim(),
      categoryName: String(formData.get("categoryName") || "").trim(),
    };
  }

  const body = await request.json();

  return {
    topic: String(body?.topic || "").trim(),
    imageUrl: String(body?.imageUrl || "").trim(),
    imageFile: null,
    categoryId: String(body?.categoryId || "").trim(),
    categoryName: String(body?.categoryName || "").trim(),
  };
}

async function resolveBlogCategory({ categoryId = "", categoryName = "", topic = "" }) {
  if (categoryId) {
    const selectedCategory = await Category.findById(categoryId);
    if (selectedCategory) {
      return selectedCategory;
    }
  }

  if (categoryName) {
    const selectedCategory = await Category.findOne({
      $or: [{ name: categoryName }, { slug: slugify(categoryName) }],
    });

    if (selectedCategory) {
      return selectedCategory;
    }
  }

  const detectedCategoryName = detectCategory(topic);
  const detectedSlug = slugify(detectedCategoryName);
  let category = await Category.findOne({
    $or: [{ name: detectedCategoryName }, { slug: detectedSlug }],
  });

  if (!category) {
    category = await Category.create({
      name: detectedCategoryName,
      slug: detectedSlug,
      thumbnail: "/thumbnail/category.png",
    });
  }

  return category;
}

export async function POST(request) {
  try {
    const { topic, imageUrl, imageFile, categoryId, categoryName } = await parseRequestPayload(request);
    
    if (!topic) {
      return NextResponse.json(
        { error: "Blog title is required" },
        { status: 400 }
      );
    }

    if (imageUrl && imageFile?.size) {
      return NextResponse.json(
        { error: "Use either image URL or upload image, not both." },
        { status: 400 }
      );
    }
    
    await connectDB();

    const category = await resolveBlogCategory({
      categoryId,
      categoryName,
      topic,
    });
    
    let aiResult;
    try {
      aiResult = await generateBlog(topic, category.name, {
        categorySlug: category.slug,
      });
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
    
    let slug = slugify(generatedTitle);
    let existingBlog = await Blog.findOne({ slug });
    let counter = 1;
    while (existingBlog) {
      slug = `${slugify(generatedTitle)}-${counter}`;
      existingBlog = await Blog.findOne({ slug });
      counter++;
    }

    const uploadedImagePath = await saveUpload(imageFile, generatedTitle);
    const finalImage = sanitizeImageUrl(imageUrl) || uploadedImagePath || "/thumbnail/template.png";
    
    const blog = await Blog.create({
      title: generatedTitle,
      content: generatedContent,
      slug: slug,
      category: category.name,
      contentType: BLOG_CONTENT_TYPE,
      thumbnail: finalImage,
      image: finalImage,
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
        image: blog.image,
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
