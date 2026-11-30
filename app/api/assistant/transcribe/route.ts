import { NextRequest } from "next/server";
import { jsonWithCors, handleOptions } from "@/lib/cors";
import { sarvamSTT } from "@/lib/voice/sarvam-stt";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";

    let buffer: Buffer | null = null;
    let filename = "speech.wav";
    let hintLanguage: "en" | "hi" | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = (formData.get("file") || formData.get("audio")) as Blob | null;
      const lang = (formData.get("language") || formData.get("language_code")) as string | null;
      if (lang) {
        if (lang.startsWith("hi")) hintLanguage = "hi";
        else hintLanguage = "en";
      }

      if (!file) {
        return jsonWithCors(
          { status: "error", error: "No audio file provided in form-data" },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
    } else if (contentType.includes("application/json")) {
      const body = await request.json();
      const { audioBase64, language } = body;
      if (!audioBase64) {
        return jsonWithCors(
          { status: "error", error: "audioBase64 is required" },
          { status: 400 }
        );
      }
      buffer = Buffer.from(audioBase64, "base64");
      hintLanguage = language === "hi" ? "hi" : "en";
    } else {
      return jsonWithCors(
        { status: "error", error: "Unsupported Content-Type" },
        { status: 415 }
      );
    }

    if (!buffer || buffer.length === 0) {
      return jsonWithCors(
        { status: "error", error: "Empty audio payload" },
        { status: 400 }
      );
    }

    // Call Sarvam Saaras v4 STT
    const result = await sarvamSTT.transcribeAudio(buffer, filename, hintLanguage);

    return jsonWithCors({
      ...result,
      transcript: result.text,
      data: { transcript: result.text },
    });
  } catch (error: any) {
    console.error("Transcribe error:", error);
    return jsonWithCors(
      {
        text: "",
        language: "en",
        status: "error",
        error: error.message || "Failed to transcribe audio",
      },
      { status: 500 }
    );
  }
}

