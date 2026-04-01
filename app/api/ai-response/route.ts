import { NextResponse } from "next/server";

import { getAiResponsePayload } from "@/lib/safety";
import { createServiceRoleClient, hasServiceRoleEnv } from "@/lib/supabase-server";

export async function POST(request: Request) {
  const payload = (await request.json()) as {
    answerBody?: string;
    questionBody?: string;
  };

  if (!payload.answerBody?.trim() || !payload.questionBody?.trim()) {
    return NextResponse.json(
      { error: "Both answerBody and questionBody are required." },
      { status: 400 },
    );
  }

  try {
    const aiPayload = await getAiResponsePayload({
      answerBody: payload.answerBody.trim(),
      questionBody: payload.questionBody.trim(),
    });

    if (aiPayload.crisis && hasServiceRoleEnv()) {
      await createServiceRoleClient().from("crisis_logs").insert({
        answer_hash: aiPayload.answerHash,
      });
    }

    return NextResponse.json({
      response: aiPayload.response,
      crisis: aiPayload.crisis,
      resources: aiPayload.resources,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to generate an AI response.",
      },
      { status: 500 },
    );
  }
}
