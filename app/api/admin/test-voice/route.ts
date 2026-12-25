import { NextRequest } from "next/server";
import { jsonWithCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(_request: NextRequest) {
  return jsonWithCors(
    {
      success: false,
      disabled: true,
      error: "Sarvam TTS test is disabled (migrated to ElevenLabs).",
    },
    { status: 410 }
  );

  /*
  try {
    const body = await request.json();
    const {
      text = "नमस्ते! जोरथांग माघे संक्रांति मेला 2027 में आपका स्वागत है।",
      apiKey = process.env.SARVAM_API_KEY || "",
      speaker = "sanchita_hi_assistant",
      model = "bulbul:v4-flash",
      language = "hi-IN",
    } = body;

    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        inputs: [text],
        target_language_code: language,
        speaker: speaker,
        model: model,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return jsonWithCors(
        { success: false, error: `Sarvam API error (${res.status}): ${errText}` },
        { status: 400 }
      );
    }

    const data = await res.json();
    if (data?.audios && data.audios.length > 0) {
      return jsonWithCors({
        success: true,
        audioBase64: data.audios[0],
        format: "audio/wav",
      });
    }

    return jsonWithCors(
      { success: false, error: "No audio generated from Sarvam" },
      { status: 500 }
    );
  } catch (e: any) {
    return jsonWithCors(
      { success: false, error: e.message || "Failed to test voice" },
      { status: 500 }
    );
  }
  */
}
