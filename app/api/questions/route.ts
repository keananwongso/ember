import { NextResponse } from "next/server";

import { getQuestionStateForProfile } from "@/lib/data";
import { getViewerContext } from "@/lib/supabase-server";

export async function GET() {
  const viewer = await getViewerContext();

  if (!viewer) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const questionState = await getQuestionStateForProfile(viewer.profile);
    return NextResponse.json(questionState);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load question state." },
      { status: 500 },
    );
  }
}
