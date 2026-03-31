import { NextResponse } from "next/server";

import { generateAiResponse } from "@/lib/claude";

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
    const response = await generateAiResponse({
      answerBody: payload.answerBody.trim(),
      questionBody: payload.questionBody.trim(),
    });

    return NextResponse.json({ response });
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
