import { NextResponse } from "next/server";
import { refreshIndexingSurfaces } from "@/lib/indexing-routes";
import { runAutoPublishWithRetry } from "@/lib/auto-news-service";

export const revalidate = 600;
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    let payload = {};

    try {
      payload = await request.json();
    } catch {
      payload = {};
    }

    const sourceKey = typeof payload?.sourceKey === "string" ? payload.sourceKey : undefined;
    const autoRotate = payload?.autoRotate === true;

    const result = await runAutoPublishWithRetry({
      retries: 3,
      debug: true,
      sourceKey,
      autoRotate,
    });

    if (result?.success && result?.count > 0) {
      refreshIndexingSurfaces();
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("[AutoPublish] API route failed:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Unknown auto publish error",
      },
      { status: 500 }
    );
  }
}
