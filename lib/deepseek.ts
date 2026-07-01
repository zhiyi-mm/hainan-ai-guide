import type { GenerateMode, TravelPlan } from "@/types/ai";

const DEEPSEEK_BASE_URL = "https://api.deepseek.com/v1";
const DEEPSEEK_CHAT_COMPLETIONS_URL = `${DEEPSEEK_BASE_URL}/chat/completions`;

type DeepSeekGenerateInput = {
  mode: GenerateMode;
  userInput: string;
  existingPlan?: TravelPlan | null;
};

type DeepSeekChatResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

export class DeepSeekApiError extends Error {
  status?: number;
  details?: unknown;

  constructor(message: string, options?: { status?: number; details?: unknown }) {
    super(message);
    this.name = "DeepSeekApiError";
    this.status = options?.status;
    this.details = options?.details;
  }
}

export async function generateWithDeepSeek(
  apiKey: string,
  input: DeepSeekGenerateInput
): Promise<TravelPlan> {
  const prompt = buildPrompt(input);

  const response = await fetch(DEEPSEEK_CHAT_COMPLETIONS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content:
            "You are Hainan AI Global Guide, an expert in Hainan tropical tourism, Li and Miao intangible cultural heritage, food culture, and international travel marketing. Return valid JSON only."
        },
        { role: "user", content: prompt }
      ],
      temperature: 0.8,
      response_format: { type: "json_object" }
    })
  });

  const rawBody = await response.text();
  const responseBody = parseMaybeJson(rawBody);

  if (!response.ok) {
    throw new DeepSeekApiError(`DeepSeek API request failed with status ${response.status}.`, {
      status: response.status,
      details: responseBody
    });
  }

  const content = (responseBody as DeepSeekChatResponse)?.choices?.[0]?.message?.content;

  if (typeof content !== "string" || !content.trim()) {
    throw new DeepSeekApiError("DeepSeek response did not include message content.", {
      status: response.status,
      details: responseBody
    });
  }

  try {
    return parseJsonPlan(content);
  } catch (error) {
    throw new DeepSeekApiError("DeepSeek returned content, but it was not valid TravelPlan JSON.", {
      status: response.status,
      details: {
        parseError: error instanceof Error ? error.message : String(error),
        rawContent: content
      }
    });
  }
}

function buildPrompt(input: DeepSeekGenerateInput): string {
  const baseJsonRule = `
Return only JSON with this exact shape:
{
  "title": "string",
  "summary": "string",
  "route": ["Day 1...", "Day 2...", "Day 3..."],
  "attractions": ["string"],
  "food": ["string"],
  "heritage": ["string"],
  "englishCopy": "string",
  "tips": ["string"]
}
`;

  if (input.mode === "english") {
    return `
Please rewrite the following Hainan travel result into polished English international promotional content while preserving practical travel details.
Audience requirement: ${input.userInput}
Existing plan JSON: ${JSON.stringify(input.existingPlan)}
The rewritten result must directly reflect the audience requirement above.
Language rule: output every JSON string value in English only, because the user clicked "Generate English Version".
${baseJsonRule}
`;
  }

  return `
Create a personalized 3-day Hainan travel and cultural communication plan.
Visitor requirement: ${input.userInput}
You must tailor the route, attractions, food, heritage angle, tips, and English copy to the visitor requirement above. Do not return a generic fixed itinerary.
The plan must include tropical island tourism, Li and Miao intangible cultural heritage, Hainan food, and English promotional copy for overseas audiences.
Language rule: detect the language of the visitor requirement and output every JSON string value in that same language. If the visitor requirement is Chinese, output Chinese. If it is Russian, output Russian. Do not switch to English unless the request itself is in English or the user clicked "Generate English Version".
${baseJsonRule}
`;
}

function parseJsonPlan(content: string): TravelPlan {
  // Some models wrap JSON in markdown fences; this keeps parsing beginner-friendly.
  const cleaned = content.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned) as TravelPlan;

  return {
    title: parsed.title,
    summary: parsed.summary,
    route: parsed.route ?? [],
    attractions: parsed.attractions ?? [],
    food: parsed.food ?? [],
    heritage: parsed.heritage ?? [],
    englishCopy: parsed.englishCopy,
    tips: parsed.tips ?? []
  };
}

function parseMaybeJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}
