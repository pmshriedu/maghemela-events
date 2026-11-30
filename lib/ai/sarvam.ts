import { getAppSettings } from "@/lib/app-settings";

export interface SarvamChatOptions {
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

export class SarvamClient {
  private endpoint = "https://api.sarvam.ai/v1/chat/completions";
  private model = "sarvam-105b-conversations";

  async generate(
    userPrompt: string,
    systemPrompt: string,
    options: SarvamChatOptions = {}
  ): Promise<string> {
    const timeout = options.timeoutMs || 10000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    const settings = getAppSettings();
    const apiKey =
      settings.sarvamApiKey ||
      process.env.SARVAM_API_KEY ||
      "sk_t5iye60h_NycFndvYQAQGNHhfJuwYXQcG";

    try {
      const res = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": apiKey,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: options.temperature ?? 0.2,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        throw new Error(`Sarvam HTTP ${res.status}: ${res.statusText} - ${errText}`);
      }

      const data = await res.json();
      const choice = data?.choices?.[0]?.message?.content;
      if (!choice || typeof choice !== "string") {
        throw new Error("Sarvam returned empty response");
      }

      // Clean out any stray reasoning tags or formatting markers
      let cleaned = choice.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
      return cleaned;
    } catch (err: any) {
      if (err.name === "AbortError") {
        throw new Error(`Sarvam request timed out after ${timeout}ms`);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }
}

export const sarvamClient = new SarvamClient();
