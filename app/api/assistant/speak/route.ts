import { NextRequest } from "next/server";
import { jsonWithCors, handleOptions } from "@/lib/cors";
import { ttsProvider } from "@/lib/voice/tts-provider";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, language = "en" } = body;

    if (!text || typeof text !== "string" || !text.trim()) {
      return jsonWithCors(
        { error: "Text is required for speech synthesis" },
        { status: 400 }
      );
    }

    const lang = language === "hi" ? "hi" : "en";
    const ttsResult = await ttsProvider.synthesizeSpeech(text, lang);

    if (!ttsResult) {
      return jsonWithCors(
        { error: "TTS provider unavailable or voice synthesis failed" },
        { status: 503 }
      );
    }

    return jsonWithCors({
      success: true,
      data: ttsResult,
    });
  } catch (error: any) {
    console.error("Speak error:", error);
    return jsonWithCors(
      { error: error.message || "Failed to synthesize speech" },
      { status: 500 }
    );
  }
}

