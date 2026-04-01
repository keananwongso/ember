import { NextResponse } from "next/server";

import { createThreadForProfile, getThreadsForProfile } from "@/lib/data";
import { UserFacingError } from "@/lib/safety";
import { getViewerContext } from "@/lib/supabase-server";

export async function GET() {
  const viewer = await getViewerContext();

  if (!viewer) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const threads = await getThreadsForProfile(viewer.profile);
    return NextResponse.json({ threads });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load threads." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const viewer = await getViewerContext();

  if (!viewer) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const payload = (await request.json()) as { answerId?: string };

  if (!payload.answerId) {
    return NextResponse.json({ error: "answerId is required." }, { status: 400 });
  }

  try {
    const threadId = await createThreadForProfile(viewer.profile, payload.answerId);
    return NextResponse.json({ threadId });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to open a thread." },
      { status: error instanceof UserFacingError ? error.statusCode : 500 },
    );
  }
}
