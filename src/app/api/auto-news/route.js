import { NextResponse } from "next/server";
import { runAutoPublishWithRetry } from "@/lib/auto-news-service";

export const revalidate = 600;
export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const result = await runAutoPublishWithRetry({ retries: 3, debug: true });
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
