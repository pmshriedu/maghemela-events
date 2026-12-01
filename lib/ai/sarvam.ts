import { getAppSettings } from "@/lib/app-settings";

export interface SarvamChatOptions {
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  signal?: AbortSignal;
}

export class SarvamClient {
  private endpoint = "https://api.sarvam.ai/v1/chat/completions";
  private model = "sarvam-105b-conversations";

  private getApiKey(): string {
    const settings = getAppSettings();
    return (
      settings.sarvamApiKey ||
      process.env.SARVAM_API_KEY ||
      "sk_t5iye60h_NycFndvYQAQGNHhfJuwYXQcG"
    );
  }

  private buildMessages(
    userPrompt: string,
    systemPrompt: string,
    history?: Array<{ role: "user" | "assistant"; content: string }>
  ) {
    const msgs: Array<{ role: string; content: string }> = [
      { role: "system", content: systemPrompt },
    ];
    if (history && history.length > 0) {
      for (const h of history.slice(-6)) {
        if (h.content && h.content.trim()) {
          msgs.push({ role: h.role, content: h.content.trim().slice(0, 350) });
        }
      }
    }
    msgs.push({ role: "user", content: userPrompt });
    return msgs;
  }

  async generate(
    userPrompt: string,
    systemPrompt: string,
    options: SarvamChatOptions = {}
  ): Promise<string> {
    const timeout = options.timeoutMs || 10000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    const apiKey = this.getApiKey();

    try {
      const res = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": apiKey,
        },
        body: JSON.stringify({
          model: this.model,
          messages: this.buildMessages(userPrompt, systemPrompt, options.history),
          temperature: options.temperature ?? 0.2,
          max_tokens: options.maxTokens ?? 220,
        }),
        signal: options.signal || controller.signal,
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

      return choice.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
    } catch (err: any) {
      if (err.name === "AbortError") {
        throw new Error(`Sarvam request timed out after ${timeout}ms`);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  async *generateStream(
    userPrompt: string,
    systemPrompt: string,
    options: SarvamChatOptions = {}
  ): AsyncGenerator<string, void, unknown> {
    const timeout = options.timeoutMs || 9000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    const apiKey = this.getApiKey();

    if (options.signal) {
      options.signal.addEventListener("abort", () => controller.abort(), { once: true });
    }

    try {
      const res = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": apiKey,
        },
        body: JSON.stringify({
          model: this.model,
          messages: this.buildMessages(userPrompt, systemPrompt, options.history),
          temperature: options.temperature ?? 0.25,
          max_tokens: options.maxTokens ?? 160,
          stream: true,
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const errText = await res.text().catch(() => "");
        throw new Error(`Sarvam Stream HTTP ${res.status}: ${errText}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let sseBuffer = "";
      let insideThink = false;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        sseBuffer += decoder.decode(value, { stream: true });

        const lines = sseBuffer.split("\n");
        sseBuffer = lines.pop() || "";

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;

          try {
            const parsed = JSON.parse(payload);
            const delta: string | undefined = parsed?.choices?.[0]?.delta?.content;
            if (!delta) continue;

            // Filter out <think>...</think> blocks if model emits reasoning tags
            let cleanDelta = delta;
            if (cleanDelta.includes("<think>")) {
              insideThink = true;
              cleanDelta = cleanDelta.split("<think>")[0];
            }
            if (insideThink) {
              if (delta.includes("</think>")) {
                insideThink = false;
                cleanDelta = delta.split("</think>").slice(1).join("");
              } else {
                continue;
              }
            }
            if (cleanDelta) {
              yield cleanDelta;
            }
          } catch {
            // ignore partial SSE JSON lines
          }
        }
      }
    } finally {
      clearTimeout(timer);
    }
  }
}

export const sarvamClient = new SarvamClient();
