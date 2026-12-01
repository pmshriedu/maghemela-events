import { NextRequest } from "next/server";
import { jsonWithCors, handleOptions } from "@/lib/cors";
import { processAssistantQuery } from "@/lib/ai/assistant-engine";
import { costMonitor } from "@/lib/monitoring";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      message,
      conversationId,
      includeAudio = false,
      isVoiceTurn = false,
    } = body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return jsonWithCors(
        { success: false, error: "Message is required" },
        { status: 400 }
      );
    }

    const result = await processAssistantQuery({
      message: message.trim(),
      conversationId,
      includeAudio: Boolean(includeAudio),
      isVoiceTurn: Boolean(isVoiceTurn),
    });

    return jsonWithCors({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error("Assistant chat error:", error);
    costMonitor.recordError("Assistant Chat", error.message);
    return jsonWithCors(
      {
        success: false,
        error: error.message || "Failed to generate assistant response",
      },
      { status: 500 }
    );
  }
}
