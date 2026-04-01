import { NextResponse } from "next/server";

import { reportThreadMessageForProfile } from "@/lib/data";
import { UserFacingError } from "@/lib/safety";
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
    const result = await reportThreadMessageForProfile(viewer.profile, id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to report this message." },
      { status: error instanceof UserFacingError ? error.statusCode : 500 },
    );
  }
}
