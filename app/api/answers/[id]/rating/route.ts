import { NextResponse } from "next/server";

import { rateAnswerResponseForProfile } from "@/lib/data";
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
  const payload = (await request.json()) as { rating?: number };

  if (payload.rating !== 1 && payload.rating !== -1) {
    return NextResponse.json({ error: "rating must be 1 or -1." }, { status: 400 });
  }

  try {
    const result = await rateAnswerResponseForProfile({
      profile: viewer.profile,
      answerId: id,
      rating: payload.rating,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to rate this response." },
      { status: error instanceof UserFacingError ? error.statusCode : 500 },
    );
  }
}
