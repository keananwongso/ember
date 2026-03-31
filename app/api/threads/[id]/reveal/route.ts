import { NextResponse } from "next/server";

import { revealThreadForProfile } from "@/lib/data";
import { getViewerContext } from "@/lib/supabase-server";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const viewer = await getViewerContext();

  if (!viewer) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const thread = await revealThreadForProfile(viewer.profile, id);
    return NextResponse.json({ thread });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to reveal identity." },
      { status: 500 },
    );
  }
}
