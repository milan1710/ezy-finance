import { NextResponse } from "next/server";
import { getAdSettings, upsertAdSettings } from "@/lib/ad-settings-server";

export async function GET() {
  try {
    const settings = await getAdSettings();

    return NextResponse.json({ success: true, settings }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load ad settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const payload = await request.json();
    const settings = await upsertAdSettings(payload);

    return NextResponse.json({ success: true, settings }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to save ad settings" },
      { status: 500 }
    );
  }
}
