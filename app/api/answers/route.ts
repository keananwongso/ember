import { NextResponse } from "next/server";

import { createAnswerForProfile } from "@/lib/data";
import { UserFacingError } from "@/lib/safety";
import { getViewerContext } from "@/lib/supabase-server";

export async function POST(request: Request) {
  const viewer = await getViewerContext();

  if (!viewer) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const payload = (await request.json()) as {
    answerBody?: string;
    questionId?: string;
    questionSequence?: number;
    aiResponse?: string;
  };

  if (!payload.answerBody?.trim()) {
    return NextResponse.json({ error: "answerBody is required." }, { status: 400 });
  }

  try {
    const answer = await createAnswerForProfile({
      profile: viewer.profile,
      body: payload.answerBody.trim(),
      questionId: payload.questionId,
      questionSequence: payload.questionSequence,
      aiResponse: payload.aiResponse,
    });

    return NextResponse.json({
      answer,
      crisis: Boolean(answer.crisis),
      resources: answer.crisisResources ?? [],
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to save your answer.";
    const status =
      error instanceof UserFacingError
        ? error.statusCode
        : message.includes("already been answered") || message.includes("No questions remain")
          ? 409
          : 500;

    return NextResponse.json({ error: message }, { status });
  }
}
