import { NextResponse } from "next/server";
import { getPushPublicKey, isPushEnabled } from "@/lib/push-notifications";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isPushEnabled()) {
    return NextResponse.json({ error: "Push notifications are not configured" }, { status: 503 });
  }

  return NextResponse.json({ publicKey: getPushPublicKey() });
}
