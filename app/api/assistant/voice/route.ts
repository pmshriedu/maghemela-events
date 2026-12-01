import { NextRequest } from "next/server";
import { jsonWithCors, handleOptions } from "@/lib/cors";
import { sarvamSTT } from "@/lib/voice/sarvam-stt";
import { processAssistantQuery } from "@/lib/ai/assistant-engine";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let buffer: Buffer | null = null;
    let filename = "voice.wav";
    let mimeType = "audio/wav";
    let hintLanguage: "en" | "hi" | undefined;
    let conversationId: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = (formData.get("file") || formData.get("audio")) as File | Blob | null;
      const lang = formData.get("language") as string | null;
      conversationId = (formData.get("conversationId") as string) || undefined;

      if (lang && lang !== "auto") {
        if (lang === "hi") hintLanguage = "hi";
        else if (lang === "en") hintLanguage = "en";
      }

      if (file) {
        if (file.type) mimeType = file.type;
        if ("name" in file && typeof file.name === "string" && file.name) {
          filename = file.name;
        } else if (mimeType.includes("mp4")) {
          filename = "voice.mp4";
        } else if (mimeType.includes("webm")) {
          filename = "voice.webm";
        } else if (mimeType.includes("ogg")) {
          filename = "voice.ogg";
        }
        const arrayBuf = await file.arrayBuffer();
        buffer = Buffer.from(arrayBuf);
      }
    } else if (contentType.includes("application/json")) {
      const body = await request.json();
      if (body.audioBase64) {
        buffer = Buffer.from(body.audioBase64, "base64");
      }
      if (body.language === "hi") hintLanguage = "hi";
      else if (body.language === "en") hintLanguage = "en";
      conversationId = body.conversationId;
    }

    if (!buffer || buffer.length === 0) {
      return jsonWithCors(
        { error: "Audio data is required" },
        { status: 400 }
      );
    }

    // 1. STT via Sarvam Saaras v4 exclusively (auto-detects EN / HI / Hinglish when hint omitted)
    const sttResult = await sarvamSTT.transcribeAudio(buffer, filename, hintLanguage, mimeType);
    if (sttResult.status === "error" || !sttResult.text) {
      return jsonWithCors(
        {
          success: false,
          error: sttResult.error || "Could not transcribe audio with Sarvam",
          transcript: "",
        },
        { status: 422 }
      );
    }

    const transcript = sttResult.text;

    // 2. Unified Assistant Brain + Inline Sarvam Sanchita TTS synthesis in 1 single round-trip
    const result = await processAssistantQuery({
      message: transcript,
      conversationId,
      sttLangHint: sttResult.language,
      includeAudio: true,
      isVoiceTurn: true,
    });

    return jsonWithCors({
      success: true,
      data: {
        ...result,
        transcript,
        replyText: result.message,
        audioFormat: result.format || "audio/wav",
        speaker: result.speaker || (result.language === "hi" ? "sanchita_hi_assistant" : "sanchita_en_companion"),
      },
    });
  } catch (error: any) {
    console.error("Unified voice processing error:", error);
    return jsonWithCors(
      { success: false, error: error.message || "Voice processing failed" },
      { status: 500 }
    );
  }
}
