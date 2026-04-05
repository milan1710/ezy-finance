import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import PushSubscription from "@/models/PushSubscription";
import { isPushEnabled } from "@/lib/push-notifications";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();

    const activeSubscribers = await PushSubscription.countDocuments({});

    return NextResponse.json(
      {
        success: true,
        activeSubscribers,
        pushConfigured: isPushEnabled(),
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to load push stats",
      },
      { status: 500 }
    );
  }
}
