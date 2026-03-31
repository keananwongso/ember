import { NextResponse } from "next/server";

import { getFeedForProfile } from "@/lib/data";
import { getViewerContext } from "@/lib/supabase-server";

export async function GET(request: Request) {
  const viewer = await getViewerContext();

  if (!viewer) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const requestUrl = new URL(request.url);
  const limit = Number(requestUrl.searchParams.get("limit") ?? "9");
  const offset = Number(requestUrl.searchParams.get("offset") ?? "0");

  try {
    const feed = await getFeedForProfile(viewer.profile, {
      limit: Number.isFinite(limit) ? limit : 9,
      offset: Number.isFinite(offset) ? offset : 0,
    });

    return NextResponse.json(feed);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load feed." },
      { status: 500 },
    );
  }
}
