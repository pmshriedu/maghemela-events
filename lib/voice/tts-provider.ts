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

  /**
   * Opens a real-time WebSocket TTS session using Sarvam Bulbul v4-flash (Sanchita voice).
   * Emits standalone MP3 clips per flushed sentence in ~400-600ms for ChatGPT-Live-like playback.
   */
  createStreamingSession(
    language: "en" | "hi",
    onClip: (clip: { audioBase64: string; format: "audio/mpeg" | "audio/wav"; speaker: string; index: number }) => void
  ): SarvamStreamingTTSSession {
    return new SarvamStreamingTTSSession(language, onClip, this);
  }
}

export class SarvamStreamingTTSSession {
  private ws: WebSocket | null = null;
  private isOpen = false;
  private isFailed = false;
  private isEnded = false;
  private sentenceQueue: string[] = [];
  private inFlightFlush = false;
  private activeBufs: Buffer[] = [];
  private clipIndex = 0;
  private resolveDone: (() => void) | null = null;
  private openPromise: Promise<void>;
  private restFallbackChain: Promise<void> = Promise.resolve();
  private speaker: string;

  constructor(
    private language: "en" | "hi",
    private onClip: (clip: { audioBase64: string; format: "audio/mpeg" | "audio/wav"; speaker: string; index: number }) => void,
    private ttsService: TTSProviderService
  ) {
    this.speaker = language === "hi" ? "sanchita_hi_assistant" : "sanchita_en_companion";
    this.openPromise = this.connect();
  }

  private connect(): Promise<void> {
    return new Promise((resolve) => {
      const settings = getAppSettings();
      const apiKey =
        settings.sarvamApiKey ||
        process.env.SARVAM_API_KEY ||
        "sk_t5iye60h_NycFndvYQAQGNHhfJuwYXQcG";

      if (!apiKey || typeof WebSocket === "undefined") {
        this.isFailed = true;
        resolve();
        return;
      }

      const timeout = setTimeout(() => {
        if (!this.isOpen) {
          this.isFailed = true;
          try {
            this.ws?.close();
          } catch {}
          resolve();
        }
      }, 2500);

      try {
        const ws = new WebSocket(
          "wss://api.sarvam.ai/text-to-speech/ws?model=bulbul:v4-flash&send_completion_event=true",
          [`api-subscription-key.${apiKey}`]
        );
        this.ws = ws;

        ws.onopen = () => {
          clearTimeout(timeout);
          this.isOpen = true;
          ws.send(
            JSON.stringify({
              type: "config",
              data: {
                target_language_code: this.language === "hi" ? "hi-IN" : "en-IN",
                speaker: this.speaker,
                output_audio_codec: "mp3",
                enable_preprocessing: true,
                min_buffer_size: 30,
              },
            })
          );
          resolve();
          this.drainNext();
        };

        ws.onmessage = (ev) => {
          try {
            const msg = JSON.parse(String(ev.data));
            if (msg.type === "audio" && msg.data?.audio) {
              this.activeBufs.push(Buffer.from(msg.data.audio, "base64"));
            } else if (msg.type === "event" && msg.data?.event_type === "final") {
              if (this.activeBufs.length > 0) {
                const fullBuf = Buffer.concat(this.activeBufs);
                this.activeBufs = [];
                if (fullBuf.length > 0) {
                  this.onClip({
                    audioBase64: fullBuf.toString("base64"),
                    format: "audio/mpeg",
                    speaker: this.speaker,
                    index: this.clipIndex++,
                  });
                }
              }
              this.inFlightFlush = false;
              this.drainNext();
              this.checkIfFinished();
            } else if (msg.type === "error") {
              costMonitor.recordError("Sarvam WS TTS", JSON.stringify(msg.data || msg));
              this.activeBufs = [];
              this.inFlightFlush = false;
              this.drainNext();
              this.checkIfFinished();
            }
          } catch {
            // ignore parse errors
          }
        };

        ws.onerror = () => {
          clearTimeout(timeout);
          if (!this.isOpen) {
            this.isFailed = true;
            resolve();
          } else {
            this.inFlightFlush = false;
            this.checkIfFinished(true);
          }
        };

        ws.onclose = () => {
          clearTimeout(timeout);
          this.inFlightFlush = false;
          this.checkIfFinished(true);
        };
      } catch {
        clearTimeout(timeout);
        this.isFailed = true;
        resolve();
      }
    });
  }

  private drainNext() {
    if (this.inFlightFlush || this.sentenceQueue.length === 0) return;
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    const nextText = this.sentenceQueue.shift();
    if (!nextText) return;

    this.inFlightFlush = true;
    costMonitor.recordTTS(nextText.length);
    this.ws.send(JSON.stringify({ type: "text", data: { text: nextText } }));
    this.ws.send(JSON.stringify({ type: "flush" }));
  }

  async pushSentence(rawSentence: string) {
    const clean = rawSentence
      .replace(/[*#_`]/g, "")
      .replace(/\(\/[^)]*\)/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 480);

    if (!clean || this.isEnded) return;

    await this.openPromise;

    if (this.isFailed || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      // Fallback per-sentence to Sanchita REST synthesis
      this.restFallbackChain = this.restFallbackChain.then(async () => {
        const res = await this.ttsService.synthesizeSpeech(clean, this.language);
        if (res?.audioBase64) {
          this.onClip({
            audioBase64: res.audioBase64,
            format: "audio/wav",
            speaker: this.speaker,
            index: this.clipIndex++,
          });
        }
      });
      return;
    }

    this.sentenceQueue.push(clean);
    this.drainNext();
  }

  private checkIfFinished(force = false) {
    if (!this.resolveDone) return;
    if (force || (this.isEnded && !this.inFlightFlush && this.sentenceQueue.length === 0)) {
      const r = this.resolveDone;
      this.resolveDone = null;
      r();
    }
  }

  async finishAndClose() {
    this.isEnded = true;
    await this.openPromise;
    this.drainNext();
    await this.restFallbackChain;

    if (!this.isFailed && this.ws && (this.inFlightFlush || this.sentenceQueue.length > 0)) {
      await new Promise<void>((resolve) => {
        this.resolveDone = resolve;
        // Safety timeout so SSE stream never hangs indefinitely
        setTimeout(() => this.checkIfFinished(true), 6000);
      });
    }

    this.close();
  }

  close() {
    this.isEnded = true;
    this.sentenceQueue = [];
    this.inFlightFlush = false;
    try {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.close();
      }
    } catch {}
    this.checkIfFinished(true);
  }
}

export const ttsProvider = new TTSProviderService();
