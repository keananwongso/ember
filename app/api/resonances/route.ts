import { NextResponse } from "next/server";

import { toggleResonanceForProfile } from "@/lib/data";
import { getViewerContext } from "@/lib/supabase-server";

async function readPayload(request: Request) {
  return (await request.json()) as { answerId?: string };
}

export async function POST(request: Request) {
  const viewer = await getViewerContext();

  if (!viewer) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const payload = await readPayload(request);

  if (!payload.answerId) {
    return NextResponse.json({ error: "answerId is required." }, { status: 400 });
  }

  try {
    const result = await toggleResonanceForProfile({
      profile: viewer.profile,
      answerId: payload.answerId,
      resonate: true,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to resonate." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const viewer = await getViewerContext();

  if (!viewer) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const payload = await readPayload(request);

  if (!payload.answerId) {
    return NextResponse.json({ error: "answerId is required." }, { status: 400 });
  }

  try {
    const result = await toggleResonanceForProfile({
      profile: viewer.profile,
      answerId: payload.answerId,
      resonate: false,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to remove resonance." },
      { status: 500 },
    );
  }
}
