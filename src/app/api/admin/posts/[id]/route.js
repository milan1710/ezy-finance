import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Blog from "@/models/Blog";
import { refreshIndexingSurfaces } from "@/lib/indexing-routes";
import { notifySearchEnginesOfDelete } from "@/lib/search-indexing";

export async function DELETE(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing post ID" }, { status: 400 });
    }
    const deleted = await Blog.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Post not found" }, { status: 404 });
    }

    await notifySearchEnginesOfDelete(deleted.toObject ? deleted.toObject() : deleted);

    refreshIndexingSurfaces();

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ success: false, error: err.message || "Unknown error" }, { status: 500 });
  }
}
