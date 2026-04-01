import { createHash } from "node:crypto";

import { generateAiResponse } from "@/lib/claude";

const MODERATION_MODEL = "claude-haiku-4-5-20251001";

const MODERATION_SYSTEM_PROMPT = `
You are a content moderator for a student self-discovery app. Review the following text.
Respond with only a JSON object: {"safe": true} or {"safe": false, "reason": "brief reason"}.
Flag if the content: contains hate speech, harassment, threats, sexual content, self-harm instructions, or is designed to identify or stalk a specific person.
Do not flag: vulnerability, sadness, frustration, honest self-reflection, or strong emotions.
`.trim();

const CRISIS_KEYWORDS = [
  "suicide",
  "suicidal",
  "kill myself",
  "end my life",
  "don't want to be here",
  "cant go on",
  "can't go on",
  "self-harm",
  "hurt myself",
  "cutting",
  "not worth living",
  "want to disappear",
  "better off without me",
] as const;

const MODERATION_BLOCK_PATTERNS = [
  /kill yourself/i,
  /kys\b/i,
  /slur/i,
  /rape\b/i,
  /stalk/i,
  /find where you live/i,
  /i know where you live/i,
  /nude/i,
  /send pics/i,
] as const;

export const MODERATION_BLOCK_MESSAGE =
  "That one felt a bit sharp. This is a space for honesty, not harm. Want to try again?";

export class UserFacingError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "UserFacingError";
    this.statusCode = statusCode;
  }
}

export type CrisisResource = {
  name: string;
  number?: string;
  text?: string;
};

export type AiResponsePayload =
  | {
      response: string;
      crisis: false;
      resources: [];
    }
  | {
      response: string;
      crisis: true;
      resources: CrisisResource[];
      answerHash: string;
    };

function normalizeText(value: string) {
  return value.toLowerCase().replace(/’/g, "'").trim();
}

function extractJsonObject(raw: string) {
  const match = raw.match(/\{[\s\S]*\}/);
  return match?.[0] ?? null;
}

function fallbackModeration(body: string) {
  const trimmed = body.trim();

  if (MODERATION_BLOCK_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return {
      safe: false,
      reason: "Looks like harassment, sexual content, or an attempt to target someone.",
    } as const;
  }

  return { safe: true } as const;
}

export function hashAnswerBody(body: string) {
  return createHash("sha256").update(body.trim()).digest("hex");
}

export function getCrisisPayload(answerBody: string): AiResponsePayload | null {
  const normalized = normalizeText(answerBody);
  const isCrisis = CRISIS_KEYWORDS.some((keyword) => normalized.includes(keyword));

  if (!isCrisis) {
    return null;
  }

  return {
    response:
      "It sounds like you might be carrying something really heavy right now. You don't have to carry it alone.",
    crisis: true,
    resources: [
      { name: "Crisis Services Canada", number: "1-833-456-4566" },
      { name: "UBC Counselling", number: "604-822-3811" },
      { name: "Crisis Text Line", text: "Text HOME to 686868" },
    ],
    answerHash: hashAnswerBody(answerBody),
  };
}

export async function moderateContent(body: string) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return fallbackModeration(body);
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODERATION_MODEL,
        max_tokens: 120,
        system: MODERATION_SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: [{ type: "text", text: body }],
          },
        ],
      }),
    });

    if (!response.ok) {
      return fallbackModeration(body);
    }

    const payload = (await response.json()) as {
      content?: Array<{ type: string; text?: string }>;
    };
    const text = payload.content
      ?.filter((item) => item.type === "text" && item.text)
      .map((item) => item.text?.trim())
      .filter(Boolean)
      .join("\n")
      .trim();

    if (!text) {
      return fallbackModeration(body);
    }

    const rawJson = extractJsonObject(text);

    if (!rawJson) {
      return fallbackModeration(body);
    }

    const parsed = JSON.parse(rawJson) as { safe?: boolean; reason?: string };

    if (typeof parsed.safe === "boolean") {
      return parsed.safe
        ? ({ safe: true } as const)
        : ({
            safe: false,
            reason: parsed.reason?.trim() || "Flagged by moderation.",
          } as const);
    }
  } catch {
    return fallbackModeration(body);
  }

  return fallbackModeration(body);
}

export async function getAiResponsePayload({
  answerBody,
  questionBody,
}: {
  answerBody: string;
  questionBody: string;
}): Promise<AiResponsePayload> {
  const crisisPayload = getCrisisPayload(answerBody);

  if (crisisPayload) {
    return crisisPayload;
  }

  return {
    response: await generateAiResponse({
      answerBody,
      questionBody,
    }),
    crisis: false,
    resources: [],
  };
}
