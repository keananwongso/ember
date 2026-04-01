import { NextResponse } from "next/server";

import { createThreadMessageForProfile } from "@/lib/data";
import { UserFacingError } from "@/lib/safety";
import { getViewerContext } from "@/lib/supabase-server";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const viewer = await getViewerContext();

  if (!viewer) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const payload = (await request.json()) as { body?: string };

  if (!payload.body?.trim()) {
    return NextResponse.json({ error: "body is required." }, { status: 400 });
  }

  try {
    const message = await createThreadMessageForProfile({
      profile: viewer.profile,
      threadId: id,
      body: payload.body,
    });

    return NextResponse.json({ message });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to send message." },
      { status: error instanceof UserFacingError ? error.statusCode : 500 },
    );
  }
}
