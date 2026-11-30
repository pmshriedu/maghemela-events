import { costMonitor } from "@/lib/monitoring";
import { getAppSettings } from "@/lib/app-settings";

export interface STTResult {
  text: string;
  language: "en" | "hi";
  status: "success" | "error";
  error?: string;
}

export class SarvamSTTService {
  private endpoint = "https://api.sarvam.ai/speech-to-text";

  async transcribeAudio(
    audioBuffer: Buffer,
    filename: string = "audio.wav",
    hintLanguage?: "en" | "hi"
  ): Promise<STTResult> {
    const settings = getAppSettings();
    const apiKey =
      settings.sarvamApiKey ||
      process.env.SARVAM_API_KEY ||
      "sk_t5iye60h_NycFndvYQAQGNHhfJuwYXQcG";

    if (!apiKey) {
      return {
        text: "",
        language: hintLanguage || "en",
        status: "error",
        error: "API key is not configured on the server",
      };
    }

    try {
      const formData = new FormData();
      const uint8 = new Uint8Array(audioBuffer);
      const blob = new Blob([uint8], { type: "audio/wav" });
      formData.append("file", blob, filename);
      formData.append("model", "saaras:v4");

      if (hintLanguage) {
        const langMap: Record<string, string> = {
          en: "en-IN",
          hi: "hi-IN",
        };
        if (langMap[hintLanguage]) {
          formData.append("language_code", langMap[hintLanguage]);
        }
      }

      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "api-subscription-key": apiKey,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        costMonitor.recordError("Sarvam STT", `HTTP ${response.status}: ${errorText}`);
        return {
          text: "",
          language: hintLanguage || "en",
          status: "error",
          error: `STT failed: ${response.status}`,
        };
      }

      const data = await response.json();
      const rawText = data.transcript || "";
      const rawLang = data.language_code || "";

      let mappedLang: "en" | "hi" = hintLanguage || "en";
      if (rawLang.startsWith("hi") || /[\u0900-\u097F]/.test(rawText)) {
        mappedLang = "hi";
      } else {
        mappedLang = "en";
      }

      costMonitor.recordSTT(4); // approx 4s audio recording

      return {
        text: rawText.trim(),
        language: mappedLang,
        status: "success",
      };
    } catch (err: any) {
      costMonitor.recordError("Sarvam STT", err.message || "Network exception");
      return {
        text: "",
        language: hintLanguage || "en",
        status: "error",
        error: err.message || "Audio transcription failed",
      };
    }
  }
}

export const sarvamSTT = new SarvamSTTService();

