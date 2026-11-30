export interface UsageMetrics {
  sttSecondsTotal: number;
  ttsCharactersTotal: number;
  llmInputTokensTotal: number;
  llmOutputTokensTotal: number;
  totalRequests: number;
  providerErrors: number;
  startedAt: string;
}

class CostMonitor {
  private metrics: UsageMetrics = {
    sttSecondsTotal: 0,
    ttsCharactersTotal: 0,
    llmInputTokensTotal: 0,
    llmOutputTokensTotal: 0,
    totalRequests: 0,
    providerErrors: 0,
    startedAt: new Date().toISOString(),
  };

  recordRequest(durationMs: number) {
    this.metrics.totalRequests += 1;
  }

  recordSTT(durationSeconds: number = 3) {
    this.metrics.sttSecondsTotal += Math.max(durationSeconds, 1);
  }

  recordTTS(charCount: number) {
    this.metrics.ttsCharactersTotal += charCount;
  }

  recordLLM(inputTokens: number, outputTokens: number) {
    this.metrics.llmInputTokensTotal += inputTokens;
    this.metrics.llmOutputTokensTotal += outputTokens;
  }

  recordError(provider: string, error: string) {
    this.metrics.providerErrors += 1;
    console.warn(`[CostMonitor Error] Provider: ${provider} | Detail: ${error}`);
  }

  getReport(): UsageMetrics & { estimatedCostINR: number } {
    // Sarvam STT: ~₹0.04/min, TTS: ~₹0.015/1000 chars, Ollama: Self-hosted (₹0)
    const sttCost = (this.metrics.sttSecondsTotal / 60) * 0.04;
    const ttsCost = (this.metrics.ttsCharactersTotal / 1000) * 0.015;
    const estimatedCostINR = Math.round((sttCost + ttsCost) * 100) / 100;

    return {
      ...this.metrics,
      estimatedCostINR,
    };
  }
}

export const costMonitor = new CostMonitor();

