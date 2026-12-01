export interface ConversationMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  intent?: string;
  relatedEvents?: any[];
}

export interface ConversationState {
  id: string;
  language: "en" | "ne" | "hi";
  lockedLanguage?: "en" | "hi";
  lastEventId?: string;
  lastVenueId?: string;
  messages: ConversationMessage[];
  updatedAt: number;
}

// In-memory server-side conversation store with TTL cleanup
class ConversationStore {
  private conversations = new Map<string, ConversationState>();
  private readonly MAX_MESSAGES = 8;
  private readonly TTL_MS = 1000 * 60 * 60 * 4; // 4 hours

  getOrCreate(conversationId?: string | null, language: "en" | "ne" | "hi" = "en"): ConversationState {
    const id = conversationId || `conv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const existing = this.conversations.get(id);

    if (existing) {
      existing.language = language;
      existing.updatedAt = Date.now();
      return existing;
    }

    const newState: ConversationState = {
      id,
      language,
      messages: [],
      updatedAt: Date.now(),
    };
    this.conversations.set(id, newState);
    this.cleanupOldSessions();
    return newState;
  }

  addMessage(
    conversationId: string,
    message: Omit<ConversationMessage, "id" | "timestamp"> & {
      eventId?: string;
      venueId?: string;
    }
  ): ConversationState {
    const state = this.getOrCreate(conversationId);
    const newMsg: ConversationMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      role: message.role,
      content: message.content,
      timestamp: new Date().toISOString(),
      intent: message.intent,
      relatedEvents: message.relatedEvents,
    };

    state.messages.push(newMsg);

    if (message.eventId) {
      state.lastEventId = message.eventId;
    }
    if (message.venueId) {
      state.lastVenueId = message.venueId;
    }

    // Keep context window tight (last MAX_MESSAGES items)
    if (state.messages.length > this.MAX_MESSAGES) {
      state.messages = state.messages.slice(-this.MAX_MESSAGES);
    }

    state.updatedAt = Date.now();
    return state;
  }

  formatContextWindow(conversationId: string): string {
    const state = this.conversations.get(conversationId);
    if (!state || state.messages.length === 0) return "";

    let summary = "";
    if (state.lastEventId) {
      summary += `Active event reference ID: ${state.lastEventId}\n`;
    }
    if (state.lastVenueId) {
      summary += `Active venue reference ID: ${state.lastVenueId}\n`;
    }

    const recent = state.messages.slice(-4);
    summary += recent.map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`).join("\n");
    return summary;
  }

  setLockedLanguage(conversationId: string, lang?: "en" | "hi") {
    const state = this.getOrCreate(conversationId);
    state.lockedLanguage = lang;
    if (lang) {
      state.language = lang;
    }
    state.updatedAt = Date.now();
  }

  delete(conversationId: string): boolean {
    return this.conversations.delete(conversationId);
  }

  private cleanupOldSessions() {
    const now = Date.now();
    for (const [id, state] of this.conversations.entries()) {
      if (now - state.updatedAt > this.TTL_MS) {
        this.conversations.delete(id);
      }
    }
  }
}

export const conversationStore = new ConversationStore();

