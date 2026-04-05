import { NextResponse } from "next/server";
import {
  isBingIndexingConfigured,
  publishBingUrlNotification,
  publishBingUrlsNotification,
} from "@/lib/bing-indexing";

export async function POST(request) {
  try {
    if (!isBingIndexingConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error: "Bing IndexNow is not configured",
        },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const singleUrl = typeof body?.url === "string" ? body.url.trim() : "";
    const multipleUrls = Array.isArray(body?.urls)
      ? body.urls.filter((url) => typeof url === "string").map((url) => url.trim())
      : [];

    if (singleUrl) {
      const result = await publishBingUrlNotification(singleUrl);
      return NextResponse.json({ success: true, mode: "single", result });
    }

    if (multipleUrls.length > 0) {
      const result = await publishBingUrlsNotification(multipleUrls);
      return NextResponse.json({ success: true, mode: "batch", result });
    }

    return NextResponse.json(
      {
        success: false,
        error: "Provide either url or urls in the request body",
      },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Bing submission failed",
      },
      { status: 500 }
    );
  }
}
