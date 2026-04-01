import { NextResponse } from "next/server";

import { getViewerContext } from "@/lib/supabase-server";

export async function POST() {
  const viewer = await getViewerContext();

  if (!viewer) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { error } = await viewer.service
    .from("users")
    .update({
      welcome_seen_at: new Date().toISOString(),
    })
    .eq("id", viewer.profile.id);

  if (error) {
    return NextResponse.json(
      { error: "Unable to finish setup right now." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
