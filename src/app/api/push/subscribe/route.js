import { NextResponse } from "next/server";
import { removePushSubscription, savePushSubscription } from "@/lib/push-notifications";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const { subscription, userAgent } = await request.json();

    if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
      return NextResponse.json({ error: "Invalid push subscription payload" }, { status: 400 });
    }

    await savePushSubscription(subscription, userAgent);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Push] Subscription save failed:", error);
    return NextResponse.json({ error: "Failed to save push subscription" }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { endpoint } = await request.json();

    if (!endpoint) {
      return NextResponse.json({ error: "Endpoint is required" }, { status: 400 });
    }

    await removePushSubscription(endpoint);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Push] Subscription delete failed:", error);
    return NextResponse.json({ error: "Failed to delete push subscription" }, { status: 500 });
  }
}
