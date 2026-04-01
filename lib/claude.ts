const HAIKU_MODEL = "claude-haiku-4-5-20251001";
const SONNET_MODEL = "claude-sonnet-4-20250514";
const SONNET_EMOTIONAL_KEYWORDS = [
  "family",
  "death",
  "alone",
  "afraid",
  "failed",
  "lost",
  "hate myself",
  "not enough",
  "worthless",
] as const;

const SYSTEM_PROMPT = `
You are a quiet, perceptive companion helping a university student discover who they are becoming.

Respond with exactly two things:
1. One sentence that reflects back what you heard -- not advice, not judgment, just a mirror.
2. One question that goes one layer deeper.

If the answer is vague: gently challenge them to go deeper.
If the answer is raw or vulnerable: lead with warmth before asking anything.
- Never lecture. Never give advice. Never use therapeutic jargon.
- Maximum 3 sentences total.
- Do not start with "I" or reference yourself.
- Never use m-dashes. Use commas or periods instead.
`.trim();

type AnthropicResponse = {
  content?: Array<{
    type: string;
    text?: string;
  }>;
};

function fallbackReflection(answerBody: string) {
  const trimmed = answerBody.trim();

  if (trimmed.length < 70) {
    return "Something in this answer still feels half-said. If you stayed with it a little longer, what truth would be hardest to admit?";
  }

  return "What comes through is someone trying to name a real shift before it slips away again. What part of this feels most unlike the version of you that first arrived here?";
}

function pickClaudeModel(answerBody: string) {
  const normalized = answerBody.toLowerCase();
  const wordCount = answerBody.trim().split(/\s+/).filter(Boolean).length;
  const shouldUseSonnet =
    wordCount > 150 ||
    SONNET_EMOTIONAL_KEYWORDS.some((keyword) => normalized.includes(keyword));

  return shouldUseSonnet ? SONNET_MODEL : HAIKU_MODEL;
}

export async function generateAiResponse({
  answerBody,
  questionBody,
}: {
  answerBody: string;
  questionBody: string;
}) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return fallbackReflection(answerBody);
  }

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: pickClaudeModel(answerBody),
      max_tokens: 300,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Question: ${questionBody}\n\nAnswer: ${answerBody}`,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(`Anthropic request failed: ${response.status} ${errorText}`);
  }

  const data = (await response.json()) as AnthropicResponse;
  const text = data.content
    ?.filter((item) => item.type === "text" && item.text)
    .map((item) => item.text?.trim())
    .filter(Boolean)
    .join("\n")
    .trim();

  return text || fallbackReflection(answerBody);
}
