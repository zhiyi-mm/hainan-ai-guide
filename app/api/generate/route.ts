import { NextResponse } from "next/server";
import { generateHainanContent } from "@/lib/ai";
import { DeepSeekApiError } from "@/lib/deepseek";
import type { GenerateMode, TravelPlan } from "@/types/ai";

type RequestBody = {
  mode?: GenerateMode;
  userInput?: string;
  existingPlan?: TravelPlan | null;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RequestBody;
    const userInput = body.userInput?.trim() ?? "";

    const result = await generateHainanContent({
      mode: body.mode ?? "plan",
      userInput,
      existingPlan: body.existingPlan ?? null
    });

    return NextResponse.json({ result });
  } catch (error) {
    console.error("Generate API error:", error);
    const isDeepSeekError = error instanceof DeepSeekApiError;

    return NextResponse.json(
      {
        error: isDeepSeekError
          ? "DeepSeek API 调用失败，请检查 API Key、额度、网络或返回格式。"
          : "AI 内容生成失败，请稍后重试。",
        message: error instanceof Error ? error.message : String(error),
        details: isDeepSeekError ? error.details : null
      },
      { status: 500 }
    );
  }
}
