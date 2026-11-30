import { costMonitor } from "@/lib/monitoring";
import { getAppSettings } from "@/lib/app-settings";

export interface TTSResult {
  audioBase64: string;
  format: "audio/wav";
  provider: "sarvam";
  speaker: string;
  language: "en" | "hi";
}

// In-memory LRU audio cache for identical spoken responses
const audioCache = new Map<string, TTSResult>();
const MAX_CACHE_SIZE = 150;

export function clearTTSCache() {
  audioCache.clear();
}

/**
 * Split text into natural sentence-level chunks each <= 450 chars
 * to comply strictly with Sarvam Bulbul's 500-char per item constraint.
 */
function chunkTextForSarvam(text: string, maxLen = 450): string[] {
  const cleaned = text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // markdown links -> text
    .replace(/[*#_`]/g, "")
    .replace(/[•\-]/g, " ")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  // Split on sentence boundaries (period, exclamation, question mark, purna viram, newline)
  const sentenceRegex = /[^.!?।\n]+[.!?।\n]+|[^.!?।\n]+$/g;
  const sentences = cleaned.match(sentenceRegex) || [cleaned];

  const chunks: string[] = [];
  let current = "";

  for (const s of sentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;

    if ((current + " " + trimmed).trim().length <= maxLen) {
      current = current ? `${current} ${trimmed}` : trimmed;
    } else {
      if (current) chunks.push(current);
      if (trimmed.length > maxLen) {
        // Fallback: split long sentences by words
        const words = trimmed.split(" ");
        let sub = "";
        for (const w of words) {
          if ((sub + " " + w).trim().length <= maxLen) {
            sub = sub ? `${sub} ${w}` : w;
          } else {
            if (sub) chunks.push(sub);
            sub = w.length > maxLen ? w.slice(0, maxLen) : w;
          }
        }
        current = sub;
      } else {
        current = trimmed;
      }
    }
  }

  if (current) chunks.push(current);

  // Sarvam concatenates inputs into a single audio. Allow up to 6 chunks (~2700 chars)
  return chunks.slice(0, 6);
}

/**
 * Concatenates multiple base64-encoded WAV files into a single valid WAV stream
 * by preserving the audio format header and combining raw PCM data.
 */
function concatWavBase64(base64WavList: string[]): string {
  if (base64WavList.length === 0) return "";
  if (base64WavList.length === 1) return base64WavList[0];

  const buffers = base64WavList.map((b64) => Buffer.from(b64, "base64"));
  const first = buffers[0];
  if (first.length < 44 || first.toString("ascii", 0, 4) !== "RIFF") {
    return base64WavList[0];
  }

  // Find data chunk in first buffer
  let dataOffset = 36;
  while (
    dataOffset < first.length - 8 &&
    first.toString("ascii", dataOffset, dataOffset + 4) !== "data"
  ) {
    dataOffset++;
  }
  if (first.toString("ascii", dataOffset, dataOffset + 4) !== "data") {
    return base64WavList[0];
  }
  const headerLen = dataOffset + 8;
  const header = Buffer.from(first.subarray(0, headerLen));

  const pcmList: Buffer[] = [];
  let totalPcmLen = 0;

  for (const buf of buffers) {
    let offset = 36;
    while (
      offset < buf.length - 8 &&
      buf.toString("ascii", offset, offset + 4) !== "data"
    ) {
      offset++;
    }
    if (buf.toString("ascii", offset, offset + 4) === "data") {
      const pcmData = buf.subarray(offset + 8);
      pcmList.push(pcmData);
      totalPcmLen += pcmData.length;
    }
  }

  const totalFileSize = headerLen + totalPcmLen;
  header.writeUInt32LE(totalFileSize - 8, 4);
  header.writeUInt32LE(totalPcmLen, dataOffset + 4);

  const combined = Buffer.concat([header, ...pcmList]);
  return combined.toString("base64");
}

export class TTSProviderService {
  /**
   * Synthesize speech using Sarvam Bulbul exclusively with the Sanchita voice model.
   * Hindi: sanchita_hi_assistant
   * English: sanchita_en_companion
   * Zero in-built text-to-speech fallback.
   */
  async synthesizeSpeech(
    text: string,
    language: "en" | "hi" = "en",
    _overrideSpeaker?: string
  ): Promise<TTSResult | null> {
    const cleanText = text.replace(/[*#_`]/g, "").trim().slice(0, 2000);
    if (!cleanText) return null;

    const settings = getAppSettings();
    const apiKey =
      settings.sarvamApiKey ||
      process.env.SARVAM_API_KEY ||
      "sk_t5iye60h_NycFndvYQAQGNHhfJuwYXQcG";

    if (!apiKey) {
      console.warn("Sarvam API key not configured, skipping voice synthesis");
      return null;
    }

    // Strictly Sarvam Sanchita voice for all speech
    const speaker = language === "hi" ? "sanchita_hi_assistant" : "sanchita_en_companion";

    const cacheKey = `${speaker}:${language}:${cleanText}`;
    if (audioCache.has(cacheKey)) {
      return audioCache.get(cacheKey)!;
    }

    const result = await this.callSarvamBulbul(cleanText, language, speaker, apiKey);

    if (result) {
      if (audioCache.size >= MAX_CACHE_SIZE) {
        const firstKey = audioCache.keys().next().value;
        if (firstKey) audioCache.delete(firstKey);
      }
      audioCache.set(cacheKey, result);
    }

    return result;
  }

  private async callSarvamBulbul(
    text: string,
    language: "en" | "hi",
    speaker: string,
    apiKey: string
  ): Promise<TTSResult | null> {
    try {
      const targetLang = language === "hi" ? "hi-IN" : "en-IN";
      const chunks = chunkTextForSarvam(text, 450);
      if (chunks.length === 0) return null;

      // Group chunks into batches of at most 3 items per Sarvam validation constraints
      const batches: string[][] = [];
      for (let i = 0; i < chunks.length; i += 3) {
        batches.push(chunks.slice(i, i + 3));
      }

      const audioBase64List: string[] = [];

      for (const batch of batches) {
        const res = await fetch("https://api.sarvam.ai/text-to-speech", {
          method: "POST",
          headers: {
            "api-subscription-key": apiKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: batch,
            target_language_code: targetLang,
            speaker: speaker,
            model: "bulbul:v4-flash",
            enable_preprocessing: true,
          }),
        });

        if (!res.ok) {
          const errText = await res.text();
          costMonitor.recordError("Sarvam TTS", `HTTP ${res.status}: ${errText}`);
          return null;
        }

        const data = await res.json();
        if (data.audios && data.audios.length > 0 && data.audios[0]) {
          audioBase64List.push(data.audios[0]);
        }
      }

      if (audioBase64List.length > 0) {
        costMonitor.recordTTS(text.length);
        const finalAudio = concatWavBase64(audioBase64List);
        return {
          audioBase64: finalAudio,
          format: "audio/wav",
          provider: "sarvam",
          speaker,
          language,
        };
      }
    } catch (e: any) {
      costMonitor.recordError("Sarvam TTS", e.message);
    }
    return null;
  }
}

export const ttsProvider = new TTSProviderService();
