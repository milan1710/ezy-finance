import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Category from "@/models/Category";
import Blog from "@/models/Blog";

export async function DELETE(_request, context) {
  try {
    const params = context?.params ? await context.params : {};
    const { id } = params;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Category id is required" },
        { status: 400 }
      );
    }

    await connectDB();

    const category = await Category.findById(id);

    if (!category) {
      return NextResponse.json(
        { success: false, error: "Category not found" },
        { status: 404 }
      );
    }

    const linkedPosts = await Blog.countDocuments({ category: category.name });

    if (linkedPosts > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Is category me ${linkedPosts} posts linked hain. Pehle unko delete ya move karo.`,
        },
        { status: 409 }
      );
    }

    await Category.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete category" },
      { status: 500 }
    );
  }
}
