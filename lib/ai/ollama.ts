export interface OllamaOptions {
  temperature?: number;
  num_predict?: number;
  timeoutMs?: number;
}

export class OllamaClient {
  private baseUrl: string;
  private model: string;

  constructor() {
    this.baseUrl = (process.env.OLLAMA_URL || "https://ai.jotish.tech").replace(/\/$/, "");
    this.model = process.env.OLLAMA_MODEL || "qwen3:1.7b";
  }

  async generate(
    prompt: string,
    systemPrompt?: string,
    options: OllamaOptions = {}
  ): Promise<string> {
    const timeout = options.timeoutMs || 25000;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    const fullPrompt = systemPrompt
      ? `${systemPrompt}\n\nUser Question:\n${prompt}`
      : prompt;

    try {
      const res = await fetch(`${this.baseUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: this.model,
          prompt: fullPrompt,
          stream: false,
          options: {
            temperature: options.temperature ?? 0.2,
            num_predict: options.num_predict ?? 350,
          },
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`Ollama HTTP ${res.status}: ${res.statusText}`);
      }

      const data = await res.json();
      let text = (data.response || "").trim();

      // Clean out any leftover internal think blocks if returned in text
      text = text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

      return text;
    } catch (err: any) {
      if (err.name === "AbortError") {
        throw new Error(`Ollama request timed out after ${timeout}ms`);
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  async extractIntent(
    userMessage: string,
    historyContext?: string
  ): Promise<{
    intent: string;
    params: Record<string, any>;
  }> {
    const systemPrompt = `You are an intent classification agent for the Maghey Sankranti Mela 2027 event festival in Jorethang 2027, Sikkim.
Identify the user's intent from the following allowed list:
- get_upcoming_events (user asks for upcoming events, what is next)
- search_events (user asks about specific performers, bands, singers e.g. Purna Rai, Laurey, Shaan, 1974 AD, War Tonight, Girish, football)
- get_event_details (user asks for details on a specific event)
- get_event_schedule (user asks about dates, 14-22 Jan, daily timetable)
- get_event_categories (user asks about types/categories of activities)
- get_venue_details (user asks about grounds, stage, stadium, river confluence, food court)
- search_venues (user searches for a specific pavilion or area)
- get_event_announcements (user asks for latest news, alerts or announcements)
- get_directions_information (user asks how to reach, directions, road from Siliguri/Kathmandu/Gangtok)
- general_faq (greeting or general festival inquiries)

Reply strictly in valid JSON format ONLY, without markdown or extra explanation:
{"intent": "get_upcoming_events", "params": {"query": "..."}}`;

    const prompt = `${historyContext ? `Previous Context:\n${historyContext}\n` : ""}User Input: "${userMessage}"`;

    try {
      const raw = await this.generate(prompt, systemPrompt, {
        temperature: 0.1,
        num_predict: 180,
        timeoutMs: 12000,
      });

      // Try parsing JSON from raw response
      const jsonMatch = raw.match(/\{[\s\S]*?\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.intent) {
          return {
            intent: parsed.intent,
            params: parsed.params || {},
          };
        }
      }
    } catch (e) {
      // Fall through to deterministic router
    }

    return { intent: "get_upcoming_events", params: {} };
  }
}

export const ollamaClient = new OllamaClient();

