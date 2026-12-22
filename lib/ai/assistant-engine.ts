import {
  matchDeterministicIntent,
  detectLanguageStyle,
  APP_NAVIGATION_RESPONSES,
  DetectedStyle,
} from "@/lib/ai/intent-router";
import { sarvamClient } from "@/lib/ai/sarvam";
import { AITools, NormalizedEvent } from "@/lib/ai/tools";
import { conversationStore } from "@/lib/ai/context";
import { costMonitor } from "@/lib/monitoring";
import { ttsProvider } from "@/lib/voice/tts-provider";

export interface AssistantAction {
  type: string;
  route?: string;
  venueId?: string;
  label: string;
}

export interface ProcessAssistantParams {
  message: string;
  conversationId?: string;
  sttLangHint?: "en" | "hi";
  includeAudio?: boolean;
  isVoiceTurn?: boolean;
}

export interface ProcessAssistantResult {
  conversationId: string;
  message: string;
  speechText: string;
  language: "en" | "hi";
  style: DetectedStyle;
  intent: string;
  relatedEvents: NormalizedEvent[];
  actions: AssistantAction[];
  showMap: boolean;
  venueId?: string;
  origin?: string;
  audioBase64?: string;
  format?: "audio/wav" | "audio/mpeg";
  speaker?: string;
}

export type AssistantStreamEvent =
  | {
      type: "metadata";
      conversationId: string;
      language: "en" | "hi";
      style: DetectedStyle;
      intent: string;
      relatedEvents: NormalizedEvent[];
      actions: AssistantAction[];
      showMap: boolean;
      venueId?: string;
    }
  | { type: "text_delta"; delta: string }
  | {
      type: "audio_chunk";
      audioBase64: string;
      format: "audio/mpeg" | "audio/wav";
      speaker: string;
      index: number;
    }
  | {
      type: "done";
      conversationId: string;
      message: string;
      speechText: string;
      language: "en" | "hi";
    };

interface PreparedTurn {
  conversationId: string;
  activeLang: "en" | "hi";
  style: DetectedStyle;
  intentName: string;
  origin?: string;
  directReply?: string;
  speechText?: string;
  systemPrompt?: string;
  toolResultText?: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  relatedEvents: NormalizedEvent[];
  actions: AssistantAction[];
  showMap: boolean;
  venueId?: string;
  eventId?: string;
}

function queryClean(q: string): string {
  return q.replace(/[*#"`<>]/g, "").trim();
}

export function toSpokenText(rawText: string): string {
  return rawText
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\(\/[^)]*\)/g, "")
    .replace(/(^|\s)\/[a-z0-9/_-]+/gi, " ")
    .replace(/[*#_`]/g, "")
    .replace(/[•\-]/g, " ")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function splitIntoSpeechSentences(text: string): string[] {
  const clean = toSpokenText(text);
  if (!clean) return [];
  const matches = clean.match(/[^.!?।]+[.!?।]+|[^.!?।]+$/g) || [clean];
  return matches.map((s) => s.trim()).filter(Boolean);
}

async function prepareAssistantTurn(
  params: ProcessAssistantParams
): Promise<PreparedTurn> {
  const { message, conversationId: inputConvId, sttLangHint, isVoiceTurn = false } = params;

  const detected = detectLanguageStyle(message, sttLangHint);
  const conversation = conversationStore.getOrCreate(inputConvId, detected.ttsLang);
  const history = conversation.messages.slice(-6).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const matchedIntent = matchDeterministicIntent(message);
  const intentName = matchedIntent?.intent || "general_inquiry";
  const intentParams = matchedIntent?.params || {};

  // Persistent per-conversation language lock (honors "hindi me baat karo" / "talk in english")
  if (intentName === "switch_language" && (intentParams.targetLang === "hi" || intentParams.targetLang === "en")) {
    conversationStore.setLockedLanguage(conversation.id, intentParams.targetLang);
  }

  let activeLang: "en" | "hi" = detected.ttsLang;
  let style: DetectedStyle = detected.style;

  if (conversation.lockedLanguage) {
    if (detected.style === "hi") {
      // User wrote Hindi Devanagari directly — follow Hindi naturally
      activeLang = "hi";
      style = "hi";
    } else {
      activeLang = conversation.lockedLanguage;
      style = activeLang === "hi" ? "hi" : "en";
    }
  }

  const makeTurn = (partial: Partial<PreparedTurn>): PreparedTurn => ({
    conversationId: conversation.id,
    activeLang,
    style,
    intentName,
    origin: intentParams.origin,
    history,
    relatedEvents: [],
    actions: [],
    showMap: false,
    ...partial,
  });

  // 0.5 Language Switching & Language Capabilities
  if (intentName === "language_capabilities") {
    const reply =
      activeLang === "hi"
        ? "जी हाँ! मैं **हिंदी (Hindi)**, **अंग्रेज़ी (English)** और **हिंग्लिश (Hinglish)** तीनों में बात कर सकती हूँ। आप जिस भाषा में चाहें पूछें, या मुझे बस बोल दें 'हिंदी में बात करो' या 'Talk in English'!"
        : "Yes! I can talk smoothly in **English**, **Hindi (हिंदी)**, and **Hinglish** (plus understand common local Nepali festival terms). Just speak naturally or tell me *\"Talk in Hindi\"* / *\"English please\"* anytime!";
    return makeTurn({ directReply: reply, speechText: toSpokenText(reply) });
  }

  if (intentName === "switch_language") {
    const prevAssistant = [...conversation.messages]
      .reverse()
      .find((m) => m.role === "assistant");

    if (intentParams.repeatPrevious && prevAssistant?.content) {
      const langPromptSwitch =
        activeLang === "hi"
          ? "Translate/restate the Verified Previous Answer cleanly into warm, natural conversational Hindi (हिंदी). Keep all facts, numbers, dates, and names strictly identical — add zero new facts."
          : "Translate/restate the Verified Previous Answer cleanly into warm, natural conversational English. Keep all facts, numbers, dates, and names strictly identical — add zero new facts.";

      const switchPrompt = `You are Maghe AI for Maghey Sankranti Mela in Jorethang.
${langPromptSwitch}

Verified Previous Answer:
${prevAssistant.content}`;

      const fallbackSwitch =
        activeLang === "hi"
          ? "जी बिल्कुल, अब से हम हिंदी में बात करेंगे! बताइए, मेले के किस कार्यक्रम या जानकारी के बारे में पूछना चाहेंगे?"
          : "Sure thing, I've switched to English! How can I help you with Maghey Sankranti Mela?";

      return makeTurn({
        systemPrompt: switchPrompt,
        toolResultText: fallbackSwitch,
        relatedEvents: prevAssistant.relatedEvents || [],
      });
    }

    const reply =
      activeLang === "hi"
        ? "जी बिल्कुल! अब से हम हिंदी में ही बात करेंगे। बताइए, माघे संक्रांति मेले के कॉन्सर्ट्स, स्टेज लोकेशन, रास्ते या होमस्टे के बारे में क्या जानना चाहेंगे?"
        : "Sure! I've switched to **English** now. What would you like to know about Maghey Sankranti Mela in Jorethang?";
    return makeTurn({ directReply: reply, speechText: toSpokenText(reply) });
  }

  // 1. Fast Polite Small Talk & Call Controls
  if (intentName === "voice_call_help") {
    const reply =
      activeLang === "hi"
        ? "**लाइव वॉइस कॉल अब सक्रिय है!** आप चैट बॉक्स में नीचे हरे रंग के **Live Call** बटन (या होम पेज पर **Talk Live with Maghe AI**) पर टैप करके संचिता से हिंदी, अंग्रेजी या हिंग्लिश में सीधे बातचीत कर सकते हैं।"
        : "**Live Voice Call is active now!** Just tap the green **Live Call** button at the bottom of this chat window (or **Talk Live with Maghe AI** on the Home page) to speak hands-free with Sanchita in English, Hindi, or Hinglish.";
    return makeTurn({ directReply: reply, speechText: toSpokenText(reply) });
  }

  if (intentName === "call_control_wait") {
    const reply =
      activeLang === "hi"
        ? "जी बिल्कुल, आराम से! मैं यहीं हूँ — जब आप तैयार हों तब बोलिए।"
        : "Sure, take your time! I'm right here whenever you're ready.";
    return makeTurn({ directReply: reply, speechText: reply });
  }

  if (intentName === "call_control_stop") {
    const reply =
      activeLang === "hi"
        ? "जी ठीक है, मैं यहीं रुक गई हूँ। जब भी कुछ पूछना हो, बेझिझक बताइएगा।"
        : "Got it, pausing right here! Let me know whenever you want to ask something else.";
    return makeTurn({ directReply: reply, speechText: reply });
  }

  if (intentName === "call_control_repeat") {
    const prevAssistant = [...conversation.messages]
      .reverse()
      .find((m) => m.role === "assistant");
    if (prevAssistant?.content) {
      const reply =
        activeLang === "hi"
          ? `बिल्कुल, मैं फिर से बताती हूँ: ${prevAssistant.content}`
          : `Sure, here is that again: ${prevAssistant.content}`;
      return makeTurn({
        directReply: reply,
        speechText: toSpokenText(reply),
        relatedEvents: prevAssistant.relatedEvents || [],
      });
    }
    const fallbackRepeat =
      activeLang === "hi"
        ? "जी बोलिए, मैं सुन रही हूँ — आप मेले के कॉन्सर्ट, इवेंट्स या रास्तों के बारे में क्या जानना चाहेंगे?"
        : "I'm listening! What would you like to know about Maghey Sankranti Mela?";
    return makeTurn({ directReply: fallbackRepeat, speechText: fallbackRepeat });
  }

  if (intentName === "small_talk_thanks") {
    const reply =
      activeLang === "hi"
        ? "आपका बहुत-बहुत स्वागत है! मेले के किसी भी कार्यक्रम, स्टेज या रास्ते के बारे में कभी भी पूछें।"
        : "You're very welcome! Let me know anytime if you need help with concerts, schedules, or directions.";
    return makeTurn({ directReply: reply, speechText: reply });
  }

  if (intentName === "small_talk_bye") {
    const reply =
      activeLang === "hi"
        ? "अलविदा! जोरथांग माघे संक्रांति मेले का आनंद लें। फिर बात करेंगे!"
        : "Goodbye! Have a wonderful time at Maghey Sankranti Mela in Jorethang.";
    return makeTurn({ directReply: reply, speechText: reply });
  }

  if (intentName === "conversational_chitchat") {
    const qLower = message.toLowerCase();
    const isAttentionOrFiller =
      /^(listen|suno|sunno|sunie|excuse me|sorry|maaf kijiye|hmm+|uh+|um+|ah+|oh+|oye|arey|सुनो|सुनिए|हम्म+|माफ़ कीजिए)/i.test(
        qLower.trim()
      );

    if (isAttentionOrFiller) {
      const reply =
        activeLang === "hi"
          ? "जी बोलिए, मैं सुन रही हूँ! बताइए, मेले के बारे में क्या जानना चाहेंगे?"
          : "Yes, I'm listening! Go ahead — what would you like to know?";
      return makeTurn({ directReply: reply, speechText: reply });
    }

    const isAudioCheck =
      qLower.includes("hear me") ||
      qLower.includes("are you there") ||
      qLower.includes("you there") ||
      qLower.includes("listening") ||
      qLower.includes("awaz") ||
      qLower.includes("aawaz") ||
      qLower.includes("sun rahi") ||
      qLower.includes("sun rahe") ||
      qLower.includes("आवाज");

    if (isAudioCheck) {
      const reply =
        activeLang === "hi"
          ? "हाँ जी, आपकी आवाज़ बिल्कुल साफ़ आ रही है! बताइए, माघे संक्रांति मेले के बारे में क्या जानना चाहेंगे?"
          : "Yes, I hear you loud and clear! What would you like to know about Maghey Sankranti Mela today?";
      return makeTurn({ directReply: reply, speechText: reply });
    }

    const isCompliment =
      /\b(awesome|great|amazing|wonderful|fantastic|loved it|helpful|good job|well done|badhiya|mast|shabash|nice bot|cool)\b/i.test(
        qLower
      ) || qLower.includes("बहुत अच्छा") || qLower.includes("शाबाश");

    if (isCompliment) {
      const reply =
        activeLang === "hi"
          ? "बहुत-बहुत धन्यवाद! मेले से जुड़ी कोई भी मदद चाहिए — जैसे कॉन्सर्ट्स, रास्ता या होमस्टे — तो बेझिझक पूछें।"
          : "Thank you so much! I'm always happy to help. Let me know if you need anything about concerts, directions, food, or stays!";
      return makeTurn({ directReply: reply, speechText: reply });
    }

    const isBotCuriosity =
      qLower.includes("are you human") ||
      qLower.includes("are you a human") ||
      qLower.includes("human or ai") ||
      qLower.includes("are you a bot") ||
      qLower.includes("are you chatbot") ||
      qLower.includes("are you a chatbot") ||
      qLower.includes("are you ai") ||
      qLower.includes("are you a robot") ||
      qLower.includes("are you real") ||
      qLower.includes("insaan") ||
      qLower.includes("इंसान");

    if (isBotCuriosity) {
      const reply =
        activeLang === "hi"
          ? "मैं माघे एआई हूँ — जोरथांग माघे संक्रांति मेले की आपकी स्मार्ट डिजिटल गाइड! मुझसे मेले के कॉन्सर्ट्स, स्टेज मैप, रास्ते और होमस्टे के बारे में कोई भी सवाल पूछ सकते हैं।"
          : "I'm Maghe AI, your smart digital concierge for Maghey Sankranti Mela! I'm here 24/7 to help you with concerts, stage maps, directions, food, and local stays.";
      return makeTurn({ directReply: reply, speechText: reply });
    }

    const isUnsureOrGuide =
      qLower.includes("don't know") ||
      qLower.includes("dont know") ||
      qLower.includes("not sure") ||
      qLower.includes("confused") ||
      qLower.includes("guide me") ||
      qLower.includes("कुछ बताओ") ||
      qLower.includes("क्या पूछूं");

    if (isUnsureOrGuide) {
      const reply =
        activeLang === "hi"
          ? "कोई बात नहीं! आप मुझसे पूछ सकते हैं: 'पास्ट इवेंट्स कितने हैं?', 'अपनी लोकेशन से जोरथांग कैसे पहुँचें?', 'फूड कोर्ट में क्या मिलेगा?' या 'कहाँ ठहर सकते हैं?'"
          : "No worries at all! You can try asking me: *\"How do I reach Jorethang?\"*, *\"How many past concerts happened?\"*, *\"What food is at the mela?\"*, or *\"Where can I stay?\"*";
      return makeTurn({ directReply: reply, speechText: toSpokenText(reply) });
    }

    const langPrompt =
      style === "hi"
        ? "Speak naturally and warmly in everyday conversational Hindi (हिंदी)."
        : style === "hinglish"
        ? "The user spoke in Hinglish. Reply warmly in natural everyday conversational Hindi (Devanagari script with familiar English words like concert, stage, map, homestay) so it sounds friendly and human when spoken aloud."
        : "Reply in warm, friendly, natural spoken English like a cheerful festival host talking live.";

    const chitchatPrompt = `You are Maghe AI (Sanchita), a warm, friendly human-like voice companion for Maghey Sankranti Mela in Jorethang, Sikkim.
${langPrompt}
RULES:
- Respond naturally to what the user just said in 1 to 2 short, friendly sentences (under 35 words).
- Match their energy — if they ask how you are, answer cheerfully and gently offer help with festival concerts, stages, directions, or stays.
- Never invent or guess any event schedules, artists, times, or prices.
- Do NOT use emojis or robotic bullet points.`;

    const fallbackText =
      activeLang === "hi"
        ? "मैं बिल्कुल ठीक हूँ, धन्यवाद! बताइए, मेले के कॉन्सर्ट, स्टेज लोकेशन या होमस्टे में आपकी क्या मदद करूँ?"
        : "I'm doing great, thank you for asking! How can I help you explore Maghey Sankranti Mela today?";

    return makeTurn({
      systemPrompt: chitchatPrompt,
      toolResultText: fallbackText,
      actions: [
        { type: "navigate", route: "/events", label: activeLang === "hi" ? "कार्यक्रम देखें" : "Explore Events" },
        { type: "navigate", route: "/map", label: activeLang === "hi" ? "नक्शा खोलें" : "Open Map" },
      ],
    });
  }

  // 2. Instant Map & Plot-on-Map Intent
  if (intentName === "app_map") {
    const targetVenueId = intentParams.venueId || conversation.lastVenueId || "venue-main-stage";
    const venueObj = AITools.getVenueDetails(targetVenueId);
    const venueName = venueObj ? venueObj.name : "Jorethang Festival Ground";

    const reply =
      activeLang === "hi"
        ? `मैंने नीचे इंटरैक्टिव मैप पर **${venueName}** दिखा दिया है। पूरा नक्शा या लाइव रास्ता देखने के लिए 'Plot on Map' पर टैप करें।`
        : `Here is **${venueName}** plotted on the festival map below. Tap 'Plot on Map' to open it on the full map with live road directions.`;
    const speech =
      activeLang === "hi"
        ? `मैंने नीचे मैप पर ${venueName} दिखा दिया है। पूरा नक्शा या रास्ता देखने के लिए नीचे दिए बटन पर टैप करें।`
        : `I've plotted ${venueName} on the map below. You can tap Plot on Map for live road directions.`;

    return makeTurn({
      directReply: reply,
      speechText: speech,
      showMap: true,
      venueId: targetVenueId,
      actions: [
        {
          type: "view_venue",
          venueId: targetVenueId,
          route: `/map?venue=${targetVenueId}`,
          label: activeLang === "hi" ? "नक्शे पर देखें (Plot on Map)" : "Plot on Map",
        },
        {
          type: "navigate",
          route: "/map",
          label: activeLang === "hi" ? "पूरा नक्शा खोलें" : "Open Full Map",
        },
      ],
    });
  }

  // 3. User GPS Location & Distance Intent
  if (intentName === "user_location_distance") {
    const reply =
      activeLang === "hi"
        ? "आप नीचे दिए गए मैप पर 'Locate Me' दबाकर अपनी लाइव लोकेशन और मेले के मुख्य मंच तक का सड़क मार्ग देख सकते हैं।"
        : "You can tap 'Locate Me' on the map below to see your location and real road directions to Jorethang Nayabazar.";
    return makeTurn({
      directReply: reply,
      speechText: reply,
      showMap: true,
      venueId: "venue-main-stage",
      actions: [
        {
          type: "view_venue",
          venueId: "venue-main-stage",
          route: "/map?venue=venue-main-stage",
          label: activeLang === "hi" ? "लाइव मैप खोलें" : "Open Live Map",
        },
      ],
    });
  }

  // 4. Website Navigation Guide
  if (intentName === "app_navigation_guide") {
    const navConfig = APP_NAVIGATION_RESPONSES.app_navigation_guide;
    const reply = navConfig.messages[activeLang] || navConfig.messages.en;
    const speech =
      activeLang === "hi"
        ? "इस वेबसाइट पर ऊपर कोई मेन्यू नहीं है, बल्कि स्क्रीन के नीचे एक फ्लोटिंग नेविगेशन डॉक है। वहां से आप होम, इवेंट्स, मैप, होमस्टे, गैलरी, ब्लॉग, न्यूज़ और कॉन्टैक्ट पेज पर जा सकते हैं। नीचे बाईं ओर थीम सॉन्ग प्लेयर है और दाईं ओर मैं यानी माघे एआई हूँ।"
        : "There's no top menu bar on this website — everything is in the floating navigation dock at the bottom of your screen! From there you can jump to Home, Events, Map, About, Homestays, Gallery, Blog, News, and Contact. You'll also find the theme song player at the bottom left, and me right here at the bottom right.";

    return makeTurn({
      directReply: reply,
      speechText: speech,
      actions: [
        { type: "navigate", route: "/events", label: activeLang === "hi" ? "कार्यक्रम देखें" : "Browse Events" },
        { type: "navigate", route: "/map", label: activeLang === "hi" ? "मेला नक्शा खोलें" : "Explore Map" },
        { type: "navigate", route: "/homestays", label: activeLang === "hi" ? "होमस्टे देखें" : "View Homestays" },
      ],
    });
  }

  // 5. Today's Events
  if (intentName === "today_events") {
    const todayEvents = await AITools.getTodayEvents();
    const todayFormatted = new Date().toLocaleDateString(activeLang === "hi" ? "hi-IN" : "en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    let relatedEvents: NormalizedEvent[];
    let reply = "";
    let speech = "";

    if (todayEvents.length > 0) {
      relatedEvents = todayEvents;
      const top = todayEvents[0];
      if (activeLang === "hi") {
        reply =
          `**आज (${todayFormatted}) के कार्यक्रम**\n\n` +
          todayEvents.map((e) => `• **${e.title}** — ${e.time} (${e.venueName})`).join("\n");
        speech = `आज ${todayFormatted} को ${top.title} समेत ${todayEvents.length} कार्यक्रम हैं, जो ${top.time} पर ${top.venueName} में शुरू होंगे।`;
      } else {
        reply =
          `**Events Happening Today (${todayFormatted})**\n\n` +
          todayEvents.map((e) => `• **${e.title}** — ${e.time} at ${e.venueName}`).join("\n");
        speech = `Today on ${todayFormatted}, we have ${todayEvents.length} scheduled events including ${top.title} at ${top.venueName} around ${top.time}.`;
      }
    } else {
      const highlights = await AITools.getUpcomingEvents(4);
      relatedEvents = highlights.slice(0, 3);
      if (activeLang === "hi") {
        reply =
          `आज (${todayFormatted}) के लिए कोई विशेष कार्यक्रम निर्धारित नहीं है। मुख्य मेला कॉन्सर्ट और गतिविधियां तय तिथियों पर आयोजित होती हैं — नीचे कुछ प्रमुख कार्यक्रम देख सकते हैं।`;
        speech = `आज ${todayFormatted} को कोई निर्धारित इवेंट नहीं है। आप नीचे दिए गए प्रमुख मेला कार्यक्रमों और कॉन्सर्ट्स की जानकारी देख सकते हैं।`;
      } else {
        reply =
          `There aren't any scheduled events for today (${todayFormatted}), as festival programs run on specific festival dates. I've pulled up the confirmed headliner highlights below for you to explore.`;
        speech = `There are no events scheduled for today, ${todayFormatted}. I've shared our confirmed festival highlights below so you can browse the lineup.`;
      }
    }

    return makeTurn({
      directReply: reply,
      speechText: speech,
      relatedEvents,
      actions: [
        { type: "navigate", route: "/events", label: activeLang === "hi" ? "सभी कार्यक्रम देखें" : "Browse All Events" },
        { type: "navigate", route: "/map", label: activeLang === "hi" ? "मेला नक्शा खोलें" : "Festival Map" },
      ],
    });
  }

  // 6. Past Events (Strictly date < start of today, counted & detailed honestly)
  if (intentName === "past_events") {
    const inventory = await AITools.getEventInventory();
    const pastEvents = inventory.pastEvents;
    const relatedEvents = pastEvents.slice(0, 4);
    let reply = "";
    let speech = "";

    if (pastEvents.length > 0) {
      const totalCount = pastEvents.length;
      const formatShort = (iso: string, lang: "en" | "hi") =>
        new Date(iso).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });

      const firstDate = formatShort(pastEvents[0].date, activeLang);
      const lastDate = formatShort(pastEvents[pastEvents.length - 1].date, activeLang);
      const topNames = pastEvents
        .slice(0, 3)
        .map((e) => e.title.split("–")[0].split("-")[0].trim())
        .join(", ");

      if (activeLang === "hi") {
        reply =
          `**बीते महोत्सव के कार्यक्रम (कुल ${totalCount} पास्ट इवेंट्स)**\n` +
          `तारीख: **${firstDate} से ${lastDate}**\n\n` +
          pastEvents
            .slice(0, 5)
            .map((e) => `• **${e.title.split("–")[0].split("-")[0].trim()}** — ${formatShort(e.date, "hi")} (${e.venueName})`)
            .join("\n");
        speech = `हमारे रिकॉर्ड में कुल ${totalCount} बीते कार्यक्रम दर्ज हैं, जो ${firstDate} से ${lastDate} के बीच आयोजित हुए थे, जिनमें ${topNames} शामिल हैं। मैंने नीचे उनके कार्ड और विवरण दिए हैं।`;
      } else {
        reply =
          `**Past Festival Events (${totalCount} Recorded)**\n` +
          `Dates: **${firstDate} – ${lastDate}**\n\n` +
          pastEvents
            .slice(0, 5)
            .map((e) => `• **${e.title.split("–")[0].split("-")[0].trim()}** — ${formatShort(e.date, "en")} at ${e.venueName}`)
            .join("\n");
        speech = `We have ${totalCount} past festival events recorded from ${firstDate} to ${lastDate}, featuring ${topNames}, and more. I've shared the top event cards below so you can view details or check the stages on the map!`;
      }
    } else {
      if (activeLang === "hi") {
        reply = "अभी हमारे रिकॉर्ड में आज से पहले का कोई बीता हुआ कार्यक्रम दर्ज नहीं है। आप नीचे सभी सक्रिय और मौसमी कार्यक्रम देख सकते हैं।";
        speech = "अभी हमारे रिकॉर्ड में कोई बीता हुआ कार्यक्रम दर्ज नहीं है।";
      } else {
        reply = "There are no past events recorded before today in our festival schedule yet. Feel free to browse our confirmed activities and concerts below!";
        speech = "We don't have any past events recorded before today in our festival schedule yet.";
      }
    }

    return makeTurn({
      directReply: reply,
      speechText: speech,
      relatedEvents,
      actions: [
        { type: "navigate", route: "/events", label: activeLang === "hi" ? "सभी कार्यक्रम देखें" : "Browse All Events" },
        { type: "navigate", route: "/gallery", label: activeLang === "hi" ? "फोटो गैलरी खोलें" : "Open Gallery" },
      ],
    });
  }

  // 6.5 Live Event Counts / Inventory
  if (intentName === "event_counts") {
    const inv = await AITools.getEventInventory();
    const pastCount = inv.pastEvents.length;
    const upcomingCount = inv.upcomingDbEvents.length;
    const activityCount = inv.activities.length;
    const totalCount = inv.allDbEvents.length + activityCount;
    const related = (upcomingCount > 0 ? inv.upcomingDbEvents : inv.pastEvents.length > 0 ? inv.pastEvents : inv.activities).slice(0, 4);

    const reply =
      activeLang === "hi"
        ? `**मेला कार्यक्रमों का पूरा विवरण (कुल ${totalCount} कार्यक्रम)**\n\n• **बीते (Past) कॉन्सर्ट्स व इवेंट्स:** ${pastCount}\n• **आगामी दिनांकित इवेंट्स:** ${upcomingCount}\n• **वार्षिक मेला गतिविधियां (15–21 जनवरी):** ${activityCount}\n\nआप नीचे प्रमुख कार्यक्रम देख सकते हैं या सभी इवेंट्स ब्राउज़ कर सकते हैं।`
        : `**Maghey Mela Event Summary (${totalCount} Total Programs)**\n\n• **Past Events (concluded):** ${pastCount}\n• **Upcoming Dated Concerts:** ${upcomingCount}\n• **Seasonal Mela Activities (15–21 Jan):** ${activityCount}\n\nExplore highlights below or browse the full Events schedule!`;

    const speech =
      activeLang === "hi"
        ? `मेले में कुल ${totalCount} कार्यक्रम सूचीबद्ध हैं: ${pastCount} बीते हुए कॉन्सर्ट्स, ${upcomingCount} आगामी दिनांकित कार्यक्रम, और ${activityCount} वार्षिक मेला गतिविधियां।`
        : `We currently have ${totalCount} programs in our festival schedule: ${pastCount} past events, ${upcomingCount} upcoming dated events, and ${activityCount} seasonal festival activities like Sandhya Aarati and the Gold Cup.`;

    return makeTurn({
      directReply: reply,
      speechText: speech,
      relatedEvents: related,
      actions: [
        { type: "navigate", route: "/events", label: activeLang === "hi" ? "सभी कार्यक्रम देखें" : "Browse All Events" },
        { type: "navigate", route: "/map", label: activeLang === "hi" ? "मेला नक्शा खोलें" : "Open Map" },
      ],
    });
  }

  // 7. Homestays & Hotels
  if (intentName === "app_homestays") {
    const matches = await AITools.searchHomestays(message, 5, true);
    const hotelsList = matches.filter((m) => m.type === "hotel");
    const displayList = (matches.length > 0 ? matches : []).slice(0, 5);

    const formatLine = (h: (typeof displayList)[number], hi: boolean) => {
      const contactPart = h.contactName ? `${h.contactName} (${h.contact})` : h.contact;
      return hi
        ? `• **${h.name}** (${h.address}, ${h.rooms}) — संपर्क: **${contactPart}**`
        : `• **${h.name}** (${h.address}, ${h.rooms}) — Contact: **${contactPart}**`;
    };

    let reply = "";
    let speech = "";
    if (activeLang === "hi") {
      reply =
        `**जोरथांग और आस-पास के होटल व होमस्टे**\n\n` +
        displayList.map((h) => formatLine(h, true)).join("\n") +
        (hotelsList.length === 0
          ? `\n• **प्रमुख होटल:** Dzongri Hotel (3rd Lane), Hotel Pushpanjali, Anaya Regency, Simala Retreat (Baiguney)`
          : "") +
        `\n\nताज़ा कमरों की उपलब्धता के लिए सीधे दिए गए नंबर पर कॉल करें, मेला हेल्पलाइन **+91 6296 796 429** पर संपर्क करें या सभी 35+ विकल्प देखने के लिए होमस्टे व होटल पेज खोलें।`;
      speech = `ठहरने के लिए जोरथांग और आस-पास ${displayList.map((h) => h.name).slice(0, 3).join(", ")} जैसे होटल व होमस्टे उपलब्ध हैं। आप दिए गए संपर्क नंबर या हेल्पलाइन पर कॉल करके बुकिंग की जानकारी ले सकते हैं।`;
    } else {
      reply =
        `**Recommended Hotels & Homestays in & around Jorethang**\n\n` +
        displayList.map((h) => formatLine(h, false)).join("\n") +
        (hotelsList.length === 0
          ? `\n• **Popular Jorethang Hotels:** Dzongri Hotel, Hotel Pushpanjali, Anaya Regency, Simala Retreat (Baiguney)`
          : "") +
        `\n\nTap **Explore Stays** below to view all hotels & homestays with full details, or call hosts directly / reach our Festival Helpline at **+91 6296 796 429**.`;
      speech = `In and around Jorethang, stay options include ${displayList.map((h) => h.name).slice(0, 3).join(", ")}. Tap Explore Stays to view all listed hotels and homestays with direct phone contacts.`;
    }
    return makeTurn({
      directReply: reply,
      speechText: speech,
      actions: [
        { type: "navigate", route: "/homestays", label: activeLang === "hi" ? "सभी होटल व होमस्टे देखें" : "Explore All Stays" },
        { type: "navigate", route: "/map", label: activeLang === "hi" ? "मेला नक्शा खोलें" : "View Map" },
      ],
    });
  }

  // 8. Blogs & News
  if (intentName === "app_blogs") {
    const qClean = message.replace(/^(tell me about|what is|search|show me|blog on|blogs on|blog|blogs|ब्लॉग|के बारे में)\s+/gi, "").trim();
    const blogs = await AITools.searchBlogs(qClean || "", 3);
    let reply = "";
    let speech = "";
    if (blogs.length > 0) {
      if (activeLang === "hi") {
        reply = `**मेला ब्लॉग्स और सांस्कृतिक लेख**\n\n` + blogs.map((b) => `• **${b.title}**\n  ${b.excerpt}`).join("\n\n");
        speech = `हमारे ब्लॉग सेक्शन में "${blogs[0].title}" समेत सिक्किम की संस्कृति और परंपराओं पर लेख उपलब्ध हैं।`;
      } else {
        reply = `**Festival Blogs & Cultural Stories**\n\n` + blogs.map((b) => `• **${b.title}**\n  ${b.excerpt}`).join("\n\n");
        speech = `We have festival stories like ${blogs[0].title} on the Blogs page. Tap below to read them.`;
      }
    } else {
      const baseMsg = APP_NAVIGATION_RESPONSES.app_blogs;
      reply = baseMsg.messages[activeLang] || baseMsg.messages.en;
      speech = reply;
    }
    return makeTurn({
      directReply: reply,
      speechText: speech,
      actions: [{ type: "navigate", route: "/blogs", label: activeLang === "hi" ? "ब्लॉग पेज खोलें" : "Read Festival Blogs" }],
    });
  }

  if (intentName === "app_news") {
    const qClean = message.replace(/^(tell me about|what is|search|show me|news about|news on|news|announcement|समाचार|सूचना|खबर)\s+/gi, "").trim();
    const newsList = await AITools.searchNews(qClean || "", 3);
    let reply = "";
    let speech = "";
    if (newsList.length > 0) {
      if (activeLang === "hi") {
        reply = `**ताज़ा समाचार और आधिकारिक सूचनाएं**\n\n` + newsList.map((n) => `• **${n.title}**\n  ${n.content.substring(0, 140)}...`).join("\n\n");
        speech = `ताज़ा सूचनाओं में "${newsList[0].title}" शामिल है। पूरी जानकारी के लिए समाचार पेज खोलें।`;
      } else {
        reply = `**Official News & Announcements**\n\n` + newsList.map((n) => `• **${n.title}**\n  ${n.content.substring(0, 140)}...`).join("\n\n");
        speech = `The latest announcement is ${newsList[0].title}. Tap below to view all committee updates on the News page.`;
      }
    } else {
      const baseMsg = APP_NAVIGATION_RESPONSES.app_news;
      reply = baseMsg.messages[activeLang] || baseMsg.messages.en;
      speech = reply;
    }
    return makeTurn({
      directReply: reply,
      speechText: speech,
      actions: [{ type: "navigate", route: "/news", label: activeLang === "hi" ? "ताज़ा समाचार देखें" : "Latest News & Notices" }],
    });
  }

  // 9. Remaining In-App Pages
  if (intentName.startsWith("app_") && APP_NAVIGATION_RESPONSES[intentName]) {
    const navConfig = APP_NAVIGATION_RESPONSES[intentName];
    const reply = navConfig.messages[activeLang] || navConfig.messages.en;
    return makeTurn({
      directReply: reply,
      speechText: toSpokenText(reply),
      actions: [
        {
          type: "navigate",
          route: navConfig.route,
          label: navConfig.labels[activeLang] || navConfig.labels.en,
        },
      ],
    });
  }

  // 10. Identity FAQ & Warm Greetings
  if (intentName === "identity_faq") {
    const qLower = message.toLowerCase();
    const isIdentityQuestion =
      qLower.includes("who are") ||
      qLower.includes("your name") ||
      qLower.includes("who made") ||
      qLower.includes("what can you") ||
      qLower.includes("about yourself") ||
      qLower.includes("kaun") ||
      qLower.includes("naam") ||
      qLower.includes("kya kar sakte") ||
      qLower.includes("कौन") ||
      qLower.includes("नाम");

    if (!isIdentityQuestion) {
      const greetingReply =
        activeLang === "hi"
          ? "नमस्ते! मैं माघे एआई हूँ, जोरथांग माघे संक्रांति मेले की आपकी गाइड। बताइए, आज मैं आपकी क्या मदद कर सकती हूँ? आप कॉन्सर्ट, स्टेज लोकेशन, रास्ते या होमस्टे के बारे में पूछ सकते हैं।"
          : "Hello! Namaste! I'm Maghe AI, your festival guide for Maghey Sankranti Mela in Jorethang. How can I help you today? Feel free to ask about concerts, stages, directions, or homestays!";
      return makeTurn({
        directReply: greetingReply,
        speechText: greetingReply,
        actions: [
          { type: "navigate", route: "/events", label: activeLang === "hi" ? "कार्यक्रम देखें" : "Explore Events" },
          { type: "navigate", route: "/map", label: activeLang === "hi" ? "नक्शा खोलें" : "Open Map" },
          { type: "navigate", route: "/homestays", label: activeLang === "hi" ? "होमस्टे देखें" : "View Homestays" },
        ],
      });
    }

    const reply =
      activeLang === "hi"
        ? "नमस्ते! मैं माघे एआई हूँ, जोरथांग माघे संक्रांति मेले का आपका वॉयस और डिजिटल गाइड।\n\nआप मुझसे पूछ सकते हैं:\n• कॉन्सर्ट्स और कलाकारों की टाइमिंग (शान, 1974 एडी, पूर्णा राय)\n• त्रिवेणी संगम आरती, सरस मेला और फूड कोर्ट\n• स्टेज की लोकेशन, रास्ता और होमस्टे\n\nआप हिंदी, अंग्रेजी या हिंग्लिश में कुछ भी पूछ सकते हैं!"
        : "Namaste! I'm Maghe AI, your festival guide for Maghey Sankranti Mela in Jorethang, Sikkim.\n\nYou can ask me in English, Hindi, or Hinglish about:\n• Concerts & artist lineups (Shaan, 1974 AD, Purna Rai, and more)\n• Triveni Ghat Aarti, SARAS Mela, Football Gold Cup & Food Court\n• Interactive stage map, directions, and local homestays";
    const speech =
      activeLang === "hi"
        ? "नमस्ते! मैं माघे एआई हूँ, जोरथांग माघे संक्रांति मेले का आपका वॉयस असिस्टेंट। आप मुझसे हिंदी, अंग्रेजी या हिंग्लिश में कॉन्सर्ट, स्टेज लोकेशन, रास्ते या होमस्टे के बारे में पूछ सकते हैं।"
        : "Namaste! I'm Maghe AI, your live voice guide for Maghey Sankranti Mela in Jorethang. You can talk to me in English, Hindi, or Hinglish about concerts, stage locations, directions, or homestays!";

    return makeTurn({
      directReply: reply,
      speechText: speech,
      actions: [
        { type: "navigate", route: "/events", label: activeLang === "hi" ? "कार्यक्रम देखें" : "Explore Events" },
        { type: "navigate", route: "/map", label: activeLang === "hi" ? "नक्शा खोलें" : "Open Map" },
        { type: "navigate", route: "/homestays", label: activeLang === "hi" ? "होमस्टे देखें" : "View Homestays" },
      ],
    });
  }

  // 11. Festival Tool Lookups & Strict Cross-CMS Verification
  let relatedEvents: NormalizedEvent[] = [];
  let showMap = false;
  let toolResultText = "";
  let directReply = "";
  let directSpeech = "";
  let referencedEventId: string | undefined;
  let referencedVenueId: string | undefined;
  const fallbackActions: AssistantAction[] = [];

  const formatEventDate = (iso: string, lang: "en" | "hi") =>
    new Date(iso).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  switch (intentName) {
    case "get_upcoming_events": {
      const inv = await AITools.getEventInventory();
      const events = await AITools.getUpcomingEvents(4);
      relatedEvents = events;
      toolResultText =
        `Confirmed Maghey Sankranti Mela Highlights:\n` +
        events.map((e) => `• ${e.title} (${new Date(e.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${e.time} at ${e.venueName})`).join("\n");
      if (events[0]) {
        referencedEventId = events[0].id;
        referencedVenueId = events[0].venueId;
      }

      if (inv.upcomingDbEvents.length > 0) {
        const names = events.slice(0, 3).map((e) => e.title.split("–")[0].split("-")[0].trim()).join(", ");
        if (activeLang === "hi") {
          directReply = `माघे संक्रांति मेले में **${names}** समेत कई आगामी कार्यक्रम और कॉन्सर्ट्स हैं। आप नीचे दिए कार्ड्स से सभी की टाइमिंग और मैप देख सकते हैं।`;
          directSpeech = `माघे संक्रांति मेले में ${names} समेत कई आगामी कार्यक्रम आयोजित हो रहे हैं। मैंने नीचे उनके कार्ड दे दिए हैं।`;
        } else {
          directReply = `Our upcoming festival lineup features **${names}** and more! You can tap any event card below for timings, details, or to plot it on the map.`;
          directSpeech = `Our upcoming lineup features ${names}, and more! You can check out the event cards below for timings and stage locations.`;
        }
      } else if (events.length > 0) {
        const names = events.slice(0, 3).map((e) => e.title.split("–")[0].split("-")[0].trim()).join(", ");
        const pastNoteEn = inv.pastEvents.length > 0 ? ` (Our ${inv.pastEvents.length} past concerts from Jan 2026 have already concluded.)` : "";
        const pastNoteHi = inv.pastEvents.length > 0 ? ` (जनवरी 2026 के ${inv.pastEvents.length} कॉन्सर्ट पूरे हो चुके हैं।)` : "";
        if (activeLang === "hi") {
          directReply = `आगामी मौसमी मेला गतिविधियों (15–21 जनवरी) में **${names}** और अन्य प्रमुख आकर्षण शामिल हैं।${pastNoteHi} आप बीते कॉन्सर्ट या नीचे दिए गए कार्ड देख सकते हैं।`;
          directSpeech = `आगामी मेले की मुख्य गतिविधियों में ${names} शामिल हैं।${pastNoteHi} नीचे उनके विवरण देख सकते हैं।`;
        } else {
          directReply = `Upcoming seasonal festival activities (15–21 January) feature **${names}** and more!${pastNoteEn} Tap any card below for details or ask me about past concerts too.`;
          directSpeech = `For upcoming seasonal festival activities, we have ${names}, and more running 15 to 21 January.${pastNoteEn} Check out the cards below!`;
        }
      } else {
        toolResultText = "NO_DATA_FOUND";
      }
      break;
    }

    case "search_events": {
      const queryTerm = intentParams.query || message;
      const events = await AITools.searchEvents({ query: queryTerm });

      if (events.length > 0) {
        const evt = events[0];
        relatedEvents = [evt];
        referencedEventId = evt.id;
        referencedVenueId = evt.venueId;
        const dateLabel = formatEventDate(evt.date, activeLang);
        const shortTitle = evt.title.split("–")[0].split("-")[0].trim();
        const statusTag = evt.isPast ? "Past Event (Already Concluded)" : "Upcoming / Scheduled Event";
        toolResultText = `Event Match (${statusTag}): "${evt.title}"\nDate: ${dateLabel}\nTime: ${evt.time}\nVenue: ${evt.venueName}\nDetails: ${evt.description}`;

        if (evt.isPast) {
          if (activeLang === "hi") {
            directReply = `**${evt.title}** एक **बीता हुआ कार्यक्रम (Past Event)** है, जो **${dateLabel}** को **${evt.time}** पर **${evt.venueName}** में आयोजित हुआ था। आप नीचे दिए गए कार्ड से पूरी जानकारी और स्टेज की लोकेशन देख सकते हैं।`;
            directSpeech = `${shortTitle} एक बीता हुआ कार्यक्रम है, जो ${dateLabel} को ${evt.time} पर ${evt.venueName} में आयोजित हुआ था। आप नीचे विवरण या मैप देख सकते हैं।`;
          } else {
            directReply = `**${evt.title}** was a **past event** held on **${dateLabel}** from **${evt.time}** at **${evt.venueName}**. Feel free to view full details or plot its stage on the map below!`;
            directSpeech = `${shortTitle} was a past event that took place on ${dateLabel} from ${evt.time} at ${evt.venueName}. You can tap View Details or Plot on Map right below.`;
          }
        } else if (activeLang === "hi") {
          directReply = `**${evt.title}** **${dateLabel}** को **${evt.time}** पर **${evt.venueName}** में आयोजित होगा। आप नीचे दिए गए कार्ड से पूरी जानकारी और रास्ता देख सकते हैं।`;
          directSpeech = `${shortTitle}, ${dateLabel} को ${evt.time} पर ${evt.venueName} में होगा। आप नीचे दिए बटन से पूरा विवरण या मैप देख सकते हैं।`;
        } else {
          directReply = `**${evt.title}** is scheduled for **${dateLabel}** from **${evt.time}** at **${evt.venueName}**. Feel free to view full details or plot the stage on the map below!`;
          directSpeech = `${shortTitle} is happening on ${dateLabel} from ${evt.time} at ${evt.venueName}. You can tap View Details or Plot on Map right below.`;
        }
      } else {
        const [blogs, news, homestays] = await Promise.all([
          AITools.searchBlogs(queryTerm, 1),
          AITools.searchNews(queryTerm, 1),
          Promise.resolve(AITools.searchHomestays(queryTerm, 1, false)),
        ]);

        if (blogs.length > 0) {
          toolResultText = `Found Festival Blog Article matching "${queryClean(queryTerm)}": "${blogs[0].title}". ${blogs[0].excerpt}`;
          fallbackActions.push({ type: "navigate", route: "/blogs", label: activeLang === "hi" ? "ब्लॉग पढ़ें" : "Read Blog" });
        } else if (news.length > 0) {
          toolResultText = `Found Official Notice matching "${queryClean(queryTerm)}": "${news[0].title}". ${news[0].content}`;
          fallbackActions.push({ type: "navigate", route: "/news", label: activeLang === "hi" ? "सूचना देखें" : "View Notice" });
        } else if (homestays.length > 0) {
          toolResultText = `Found Accommodation matching "${queryClean(queryTerm)}": ${homestays[0].name} in ${homestays[0].address}. Contact: ${homestays[0].contact}.`;
          fallbackActions.push({ type: "navigate", route: "/homestays", label: activeLang === "hi" ? "होमस्टे देखें" : "View Homestays" });
        } else {
          relatedEvents = [];
          toolResultText = "NO_DATA_FOUND";
        }
      }
      break;
    }

    case "get_event_schedule": {
      const inv = await AITools.getEventInventory();
      const events = [...inv.upcomingDbEvents, ...inv.activities, ...inv.pastEvents];
      relatedEvents = events.slice(0, 4);
      if (events.length > 0) {
        toolResultText =
          `Official Maghey Sankranti Mela Dates: 15th January – 21st January (7 days; daily events 6 AM – 10 PM; CM Gold Cup 5–21 Jan).\nSeasonal & Scheduled Highlights:\n` +
          events
            .slice(0, 6)
            .map(
              (e) =>
                `${e.isPast ? "[Past 2026 Event] " : ""}${new Date(e.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}: ${e.title} (${e.time}) at ${e.venueName}`
            )
            .join("\n");
        referencedEventId = events[0].id;
        referencedVenueId = events[0].venueId;
      } else {
        toolResultText = "NO_DATA_FOUND";
      }
      break;
    }

    case "get_venue_details":
    case "search_venues": {
      const venueId = intentParams.venueId || conversation.lastVenueId || "venue-main-stage";
      const venue = AITools.getVenueDetails(venueId);
      if (venue) {
        referencedVenueId = venue.id;
        showMap = true;
        toolResultText = `Venue Information: ${venue.name} located at ${venue.address}, ${venue.city}, ${venue.state}. ${venue.description} Parking: ${venue.parkingInfo}. Amenities: ${venue.amenities.join(", ")}.`;
        if (activeLang === "hi") {
          directReply = `**${venue.name}** जोरथांग के **${venue.address}** में स्थित है। पार्किंग सुविधा: ${venue.parkingInfo}। आप नीचे दिए मैप पर इसका सटीक रास्ता देख सकते हैं।`;
          directSpeech = `${venue.name}, जोरथांग के ${venue.address} में स्थित है। मैंने नीचे मैप पर इसकी लोकेशन दिखा दी है।`;
        } else {
          directReply = `**${venue.name}** is located at **${venue.address}, Jorethang** (${venue.parkingInfo}). I've plotted it on the map below so you can get directions right away.`;
          directSpeech = `${venue.name} is at ${venue.address} in Jorethang. I've plotted it on the map below for directions.`;
        }
      } else {
        toolResultText = "NO_DATA_FOUND";
      }
      break;
    }

    case "get_directions_information": {
      const origin = intentParams.origin || "UNSPECIFIED";
      const venueId = intentParams.venueId || conversation.lastVenueId || "venue-main-stage";
      referencedVenueId = venueId;
      showMap = true;

      if (origin === "USER_LOCATION" || origin === "UNSPECIFIED") {
        toolResultText =
          "How to reach Jorethang Nayabazar (South Sikkim 737121): Use Live GPS Locate Me on /map for turn-by-turn road directions from user location. By Air: Pakyong Airport (90 km, 2.5-3 hrs) or Bagdogra IXB (125 km, 3.5-4 hrs). By Train: Siliguri Station (88 km, 2.5-3 hrs) or NJP (115 km, 3-4 hrs). By Road (taxis/shared jeeps via NH10 & Melli): Namchi (20 km / 40m), Darjeeling (30 km / 1.5h), Kalimpong (35 km / 1.5h), Siliguri (83 km / 2.5-3h), Gangtok (85 km / 3h).";

        if (activeLang === "hi") {
          directReply =
            origin === "USER_LOCATION"
              ? `**आपकी लाइव लोकेशन से जोरथांग मेले का रास्ता**\n\nनीचे **मेला नक्शा (Festival Map)** खोलें और **"Locate Me"** पर टैप करें — आपको अपनी मौजूदा लोकेशन से सीधे मेला ग्राउंड तक की लाइव सड़क दूरी और रूट दिख जाएगा!\n\n**प्रमुख एयरपोर्ट, ट्रेन व रोड विकल्प:**\n• **एयरपोर्ट:** पाक्योंग (90 किमी, ~2.5–3 घंटे) व बागडोगरा (125 किमी, ~3.5–4 घंटे)\n• **रेलवे स्टेशन:** सिलीगुड़ी (88 किमी) व एनजेपी / NJP (115 किमी)\n• **रोड व टैक्सी:** नामची (20 किमी), दार्जिलिंग (30 किमी), कालिम्पोंग (35 किमी), सिलीगुड़ी (83 किमी) व गंगटोक (85 किमी, NH10)`
              : `**जोरथांग नयाबाजार (माघे संक्रांति मेला) कैसे पहुँचें**\n\nअपनी लोकेशन से सीधा लाइव सड़क मार्ग देखने के लिए नीचे **मेला नक्शा (Map)** खोलें और **"Locate Me"** दबाएं!\n\n• **हवाई मार्ग:** पाक्योंग एयरपोर्ट (90 किमी, ~2.5–3 घंटे) या बागडोगरा (125 किमी, ~3.5–4 घंटे)\n• **ट्रेन मार्ग:** सिलीगुड़ी जंक्शन (88 किमी) या NJP स्टेशन (115 किमी)\n• **सड़क मार्ग (टैक्सी/शेयर्ड जीप):** नामची (20 किमी), दार्जिलिंग (30 किमी), कालिम्पोंग (35 किमी), सिलीगुड़ी (83 किमी) व गंगटोक (85 किमी)`;
          directSpeech =
            origin === "USER_LOCATION"
              ? `आप अपनी लाइव लोकेशन से सीधा रास्ता देखने के लिए नीचे दिए गए मेला मैप को खोलकर लोकेट मी बटन दबा सकते हैं। इसके अलावा सबसे नज़दीकी एयरपोर्ट पाक्योंग और बागडोगरा हैं, और नज़दीकी रेलवे स्टेशन सिलीगुड़ी व एनजेपी हैं जहाँ से मेली रोड होकर जोरथांग के लिए टैक्सी और बसें मिलती हैं।`
              : `जोरथांग माघे मेला पहुँचने के लिए आप नीचे मैप पर लोकेट मी से अपनी लोकेशन का सीधा रास्ता देख सकते हैं। सबसे नज़दीकी एयरपोर्ट पाक्योंग और बागडोगरा हैं, और ट्रेन के लिए एनजेपी या सिलीगुड़ी स्टेशन से टैक्सी उपलब्ध हैं।`;
        } else {
          directReply =
            origin === "USER_LOCATION"
              ? `**Directions from Your Location to Jorethang Mela**\n\nTap **Plot on Map** below (or open the full **Festival Map**) and tap **"Locate Me"** to automatically calculate live road directions, distance, and travel time from your current GPS location!\n\n**Nearest Transit Hubs (Air, Rail & Road):**\n• **By Air:** Pakyong Airport PYG (90 km, ~2.5–3 hrs) & Bagdogra IXB (125 km, ~3.5–4 hrs)\n• **By Train:** Siliguri Station (88 km, ~2.5–3 hrs) & NJP Junction (115 km, ~3–4 hrs)\n• **By Road (Taxis & Shared Jeeps via NH10/Melli):** Namchi (20 km), Darjeeling (30 km), Kalimpong (35 km), Siliguri (83 km), Gangtok (85 km)`
              : `**How to Reach Jorethang Nayabazar (South Sikkim 737121)**\n\nOpen the interactive **Festival Map** below and tap **"Locate Me"** to see exact live road directions from your current location!\n\n• **By Air:** Pakyong Airport PYG (90 km, ~2.5–3 hrs) or Bagdogra Airport IXB (125 km, ~3.5–4 hrs)\n• **By Train:** Siliguri Junction (88 km, ~2.5–3 hrs) or New Jalpaiguri / NJP (115 km, ~3–4 hrs)\n• **By Road:** Connected via NH10 & Melli with regular taxis and shared jeeps from Namchi (20 km), Darjeeling (30 km), Kalimpong (35 km), Siliguri (83 km), and Gangtok (85 km).`;
          directSpeech =
            origin === "USER_LOCATION"
              ? `To get live turn-by-turn road directions from your current location to Jorethang, tap Plot on Map below and press Locate Me on the map. You can also reach Jorethang by flying into Pakyong or Bagdogra Airport, taking a train to Siliguri or NJP, or taking a taxi via NH10 and Melli!`
              : `To reach Jorethang Nayabazar for Maghey Mela, open the Festival Map below and tap Locate Me for live road directions from where you are. The nearest airports are Pakyong and Bagdogra, and the nearest train stations are Siliguri and NJP, with regular taxis via NH10 and Melli.`;
        }
      } else {
        const directions = AITools.getDirectionsInformation(origin, venueId);
        const stepLines = directions.steps
          .map((s: { instruction: string; distanceKm: number }) => `• ${s.instruction} (${s.distanceKm} km)`)
          .join("\n");
        toolResultText = `Directions from ${directions.origin} to ${directions.destination}: Total distance ${directions.distanceKm} km (~${directions.estimatedDurationMin} minutes drive).\n${stepLines}`;
        if (activeLang === "hi") {
          directReply = `**${directions.origin} से ${directions.destination} का रास्ता**\nदूरी: **~${directions.distanceKm} किमी** (लगभग **${directions.estimatedDurationMin} मिनट**)\n\n${stepLines}\n\nलाइव रूट देखने के लिए नीचे दिए मैप या **Plot on Map** का उपयोग करें!`;
          directSpeech = `${directions.origin} से ${directions.destination} की दूरी करीब ${directions.distanceKm} किलोमीटर है और गाड़ी से लगभग ${directions.estimatedDurationMin} मिनट लगते हैं। मैंने नीचे लाइव मैप दिखा दिया है।`;
        } else {
          directReply = `**From ${directions.origin} to ${directions.destination}**\nDistance: **~${directions.distanceKm} km** (~**${directions.estimatedDurationMin} mins** by road)\n\n${stepLines}\n\nCheck the live map below or tap **Plot on Map** for GPS road routing!`;
          directSpeech = `From ${directions.origin} to ${directions.destination}, it's about ${directions.distanceKm} kilometers, roughly a ${directions.estimatedDurationMin} minute drive. I've plotted the destination on the map below for live road directions!`;
        }
      }
      break;
    }

    case "festival_entry_tickets": {
      if (activeLang === "hi") {
        directReply = `**प्रवेश और टिकट जानकारी**\n\nमाघे संक्रांति मेले के सभी **9 आधिकारिक स्थलों** (मेन कल्चरल स्टेज, कॉन्सर्ट्स, त्रिवेणी संगम आरती, फुटबॉल गोल्ड कप, सरस मेला, बंगेय बाजार और फूड कोर्ट) में प्रवेश पूरी तरह **निःशुल्क (Free)** है! मुख्य स्टेज पर VIP सीटिंग ज़ोन भी उपलब्ध है।`;
        directSpeech = `माघे संक्रांति मेले के सभी कार्यक्रमों, कॉन्सर्ट्स और प्रदर्शनी मैदानों में प्रवेश पूरी तरह निःशुल्क है।`;
      } else {
        directReply = `**Festival Entry & Tickets**\n\nEntry to **all 9 official Maghey Sankranti Mela venues**—including Main Stage concerts, Triveni Ghat Aarti, CM's Gold Cup Football, SARAS Mela, Bangey Bazar, and the Food Court—is completely **Free**! VIP seating sections are also designated at the Main Cultural Stage.`;
        directSpeech = `Entry to all 9 official Maghey Sankranti Mela venues, concerts, exhibitions, and football matches is completely free!`;
      }
      break;
    }

    case "festival_facilities": {
      referencedVenueId = "venue-main-stage";
      showMap = true;
      if (activeLang === "hi") {
        directReply = `**मेला परिसर की प्रमुख सुविधाएँ व हेल्पलाइन**\n\n• **पार्किंग:** नयाबाजार मल्टी-लेवल व ग्राउंड पार्किंग (500m), रिवरसाइड बे B (300m), स्टेडियम ईस्ट गेट व बाजार गेट पार्किंग (200m)\n• **बैंक व भुगतान:** बंगेय बाजार में ATM बूथ और सभी प्रमुख स्टॉल्स पर UPI/कार्ड डिजिटल पेमेंट\n• **सुरक्षा व चिकित्सा:** फर्स्ट एड व मेडिकल बे, त्रिवेणी घाट पर लाइफगार्ड्स, वॉशरूम्स व पेयजल कूलर\n• **आपातकालीन नंबर:** मेला हेल्पलाइन व इमरजेंसी **+91 6296 796 429** | पुलिस **100** | एम्बुलेंस **108**`;
        directSpeech = `मेला परिसर में नयाबाजार व रिवरसाइड पार्किंग, बंगेय बाजार में एटीएम और यूपीआई पेमेंट, फर्स्ट एड मेडिकल बे, शौचालय, पीने के पानी और घाटों पर लाइफगार्ड्स की पूरी व्यवस्था है। आपातकाल में मेला हेल्पलाइन या 100 और 108 पर कॉल कर सकते हैं।`;
      } else {
        directReply = `**Visitor Facilities, Parking & Helplines**\n\n• **Parking:** Nayabazar Multi-level & Ground Parking (500m), Riverside Bay B (300m), Stadium East Gate, and Bazar Gate Parking (200m)\n• **ATMs & Payments:** ATM booths at Bangey Bazar plus UPI/Card support across major pavilions\n• **Medical & Safety:** First Aid desks, Medical Bay, Lifeguards at Triveni Ghat, Restrooms, and Water Coolers\n• **Helplines:** Festival Helpline & Emergency **+91 6296 796 429** · Tourist **1363** · Police **100** · Ambulance **108**`;
        directSpeech = `The festival grounds have dedicated Nayabazar and riverside parking, ATMs at Bangey Bazar, UPI payments, First Aid bays, restrooms, water stations, and lifeguards at Triveni Ghat. For emergencies, call the festival helpline at +91 6296 796 429, Tourist 1363, Police 100, or Ambulance 108.`;
      }
      break;
    }

    case "festival_tips_weather_permits": {
      if (activeLang === "hi") {
        directReply = `**मौसम, परमिट और यात्रा टिप्स**\n\n• **जनवरी मौसम:** जोरथांग में जनवरी का मौसम सुहावना और हल्का ठंडा (**10–20°C**) रहता है — हल्के ऊनी कपड़े (वूलन्स) और आरामदायक जूते साथ रखें।\n• **परमिट नियम:** **भारतीय नागरिकों** के लिए किसी विशेष परमिट की आवश्यकता नहीं है। **विदेशी नागरिकों (Foreign Nationals)** के लिए **Protected Area Permit (PAP)** आवश्यक है।\n• **ठहरने व कैंपिंग टिप्स:** मेले के दौरान होटल/होमस्टे **2–3 सप्ताह पहले** बुक करना बेहतर है; नदी किनारे कैंपिंग की सुविधा भी उपलब्ध है।`;
        directSpeech = `जनवरी में जोरथांग का मौसम 10 से 20 डिग्री सेल्सियस के बीच सुहावना रहता है, इसलिए हल्के गरम कपड़े और आरामदायक जूते रखें। भारतीय नागरिकों को जोरथांग के लिए किसी परमिट की जरूरत नहीं है, जबकि विदेशी यात्रियों के लिए प्रोटेक्टेड एरिया परमिट आवश्यक है।`;
      } else {
        directReply = `**Weather, Travel Permits & Packing Tips**\n\n• **January Weather:** Pleasant and crisp (**10–20°C**) — carry light woolens/jackets for evenings and comfortable walking shoes.\n• **Permits:** **Indian nationals** need **no special permit** to visit Jorethang. **Foreign nationals** require a **Protected Area Permit (PAP)**.\n• **Stay & Camping:** Book hotels or homestays **2–3 weeks in advance**; riverside adventure camping is also available at the grounds.`;
        directSpeech = `January weather in Jorethang is pleasant around 10 to 20 degrees Celsius, so pack light woolens and comfortable walking shoes. Indian nationals do not need any permit for Jorethang, while foreign nationals require a Protected Area Permit.`;
      }
      fallbackActions.push({ type: "navigate", route: "/homestays", label: activeLang === "hi" ? "होमस्टे देखें" : "View Stays" });
      break;
    }

    case "festival_organizers_significance": {
      referencedVenueId = "venue-river-confluence";
      showMap = true;
      if (activeLang === "hi") {
        directReply = `**आयोजक, सांस्कृतिक महत्व और त्रिवेणी संगम**\n\n• **आयोजन समिति:** **माघे संक्रांति मेला सेलिब्रेशन कमिटी, जोरथांग नयाबाजार** (संरक्षक: सिक्किम के माननीय मुख्यमंत्री **श्री प्रेम सिंह तमांग**)\n• **इतिहास व महत्व:** यह महोत्सव **1955** में मकर संक्रांति के पावन कृषि मेले के रूप में शुरू हुआ था (~**71–72 वर्षों की विरासत**)। यह **रंगीत और रम्माम/रंगम नदियों** के पवित्र त्रिवेणी संगम पर स्नान, संध्या आरती, फसल उत्सव और सिक्किम की सांस्कृतिक एकता का प्रतीक है।`;
        directSpeech = `माघे संक्रांति मेले का आयोजन जोरथांग नयाबाजार की सेलिब्रेशन कमिटी द्वारा सिक्किम के मुख्यमंत्री श्री प्रेम सिंह तमांग के संरक्षण में किया जाता है। 1955 में शुरू हुआ यह महोत्सव रंगीत और रम्माम नदियों के पवित्र त्रिवेणी संगम पर मकर संक्रांति, आस्था और सिक्किमी संस्कृति का उत्सव है।`;
      } else {
        directReply = `**Organizers, Sacred Rivers & Cultural Significance**\n\n• **Organizing Committee:** **Maghey Sankranti Mela Celebration Committee, Jorethang Nayabazar** (Patron: Hon'ble CM of Sikkim **Shri Prem Singh Tamang**)\n• **Origin & Meaning:** Rooted since **1955** (~**71–72 years of heritage**), it celebrates **Makar Sankranti**, harvest gratitude, and Himalayan unity—centered around the sacred **Triveni confluence of River Rangeet and River Rammam/Rangam** with holy dips and evening Sandhya Aarati.`;
        directSpeech = `Maghey Sankranti Mela is organized by the Celebration Committee in Jorethang Nayabazar under the patronage of Sikkim Chief Minister Shri Prem Singh Tamang. Started in 1955, it celebrates Makar Sankranti and Himalayan heritage at the sacred confluence of the Rangeet and Rammam rivers.`;
      }
      fallbackActions.push({ type: "navigate", route: "/about", label: activeLang === "hi" ? "विरासत पढ़ें" : "Festival Heritage" });
      break;
    }

    case "festival_dates_timings": {
      if (activeLang === "hi") {
        directReply = `**मेला तिथियाँ और दैनिक समय (15–21 जनवरी)**\n\n• **मुख्य महोत्सव अवधि:** प्रतिवर्ष **15 जनवरी से 21 जनवरी** (7 दिवसीय उत्सव; फुटबॉल गोल्ड कप 5–21 जनवरी तक)\n• **दैनिक समय:** मुख्य गतिविधियां सुबह **6:00 AM से रात 10:00 PM** तक\n• **प्रमुख समय:** संध्या आरती **5:00–6:00 PM** · मेन स्टेज कॉन्सर्ट्स **6:00–10:00 PM** · फूड व मार्केट ज़ोन (24/7)`;
        directSpeech = `माघे संक्रांति मेला 15 जनवरी से 21 जनवरी तक 7 दिनों के लिए आयोजित होता है। मुख्य कार्यक्रम सुबह 6 बजे से रात 10 बजे तक चलते हैं, संध्या आरती शाम 5 से 6 बजे और कॉन्सर्ट्स शाम 6 से 10 बजे तक होते हैं।`;
      } else {
        directReply = `**Official Festival Dates & Daily Hours**\n\n• **Festival Dates:** **15th January – 21st January** (7 days; CM's Gold Cup Football runs **5–21 Jan**)\n• **Daily Hours:** **6:00 AM – 10:00 PM**\n• **Key Timings:** Sandhya Aarati (**5:00–6:00 PM**) · Main Stage Concerts (**6:00–10:00 PM**) · Heritage, SARAS, Bangey Bazar & Food Court open daily (select stalls 24/7)`;
        directSpeech = `Maghey Sankranti Mela runs for seven days from January 15th to 21st, with daily events from 6 AM to 10 PM, Sandhya Aarati from 5 to 6 PM, and headliner concerts from 6 to 10 PM.`;
      }
      fallbackActions.push({ type: "navigate", route: "/events", label: activeLang === "hi" ? "कार्यक्रम देखें" : "Explore Events" });
      break;
    }

    case "festival_food": {
      referencedVenueId = "venue-food-court";
      showMap = true;
      if (activeLang === "hi") {
        directReply = `**हिमालयन फूड व व्यंजन कोर्ट (Central Concourse)**\n\nमेले के फूड कोर्ट (24/7 खुले) में आप पारंपरिक सिक्किमी और हिमालयी व्यंजनों का स्वाद ले सकते हैं:\n• **सेल रोटी (Sel Roti)**, **किनेमा (Kinema)**, **गुंद्रुक (Gundruk)** व **फगशापा (Phagshapa)**\n• **मोमोज़ (Momos)**, **थुकपा (Thukpa)**, ऑर्गेनिक हर्बल चाय और आधुनिक स्ट्रीट फूड!`;
        directSpeech = `सेंट्रल कॉन्कोर्स स्थित हिमालयन फूड कोर्ट में आप सेल रोटी, किनेमा, गुंद्रुक, फगशापा, मोमोज़, थुकपा और ऑर्गेनिक हर्बल चाय का आनंद ले सकते हैं। मैंने मैप पर फूड कोर्ट दिखा दिया है।`;
      } else {
        directReply = `**Himalayan Food & Cuisine Court (Central Concourse)**\n\nOpen **24/7** during the festival, serving authentic Sikkimese and Himalayan favorites:\n• **Sel Roti, Kinema, Gundruk & Phagshapa**\n• **Momos, Thukpa, organic herbal teas**, and modern food stalls\nTap **Plot on Map** below to navigate straight to the Food Court!`;
        directSpeech = `At the Himalayan Food Court in the Central Concourse, you can enjoy traditional Sikkimese dishes like Sel Roti, Kinema, Gundruk, Phagshapa, Momos, Thukpa, and organic herbal teas. I've plotted it on the map below!`;
      }
      break;
    }

    case "festival_shopping": {
      referencedVenueId = "venue-saras-mela";
      showMap = true;
      if (activeLang === "hi") {
        directReply = `**शॉपिंग, हस्तशिल्प व स्थानीय बाज़ार**\n\n• **सरस मेला (SARAS Mela Pavilion):** महिला स्वयं सहायता समूहों (SHGs) द्वारा पारंपरिक हैंडलूम कपड़े, प्राकृतिक कॉस्मेटिक्स व हस्तशिल्प उत्पाद\n• **बंगेय बाजार 2.0:** स्थानीय युवाओं के ऑर्गेनिक पैकेज्ड उत्पाद, ऑर्गेनिक चाय और इनोवेशन स्टॉल्स\n• **भुगतान:** UPI/कार्ड व नजदीकी ATM सुविधा उपलब्ध है।`;
        directSpeech = `मेले में आप सरस मेला पवेलियन से पारंपरिक हैंडलूम व हस्तशिल्प, और बंगेय बाजार 2.0 से ऑर्गेनिक उत्पाद व सिक्किम की खास चाय खरीद सकते हैं। वहां यूपीआई और एटीएम सुविधा भी उपलब्ध है।`;
      } else {
        directReply = `**Shopping, Handicrafts & Local Markets**\n\n• **SARAS Mela Pavilion:** Handloom textiles, natural cosmetics, and indigenous crafts by Self Help Groups (SHGs)\n• **Bangey Bazar 2.0:** Organic packaged goods, artisanal Sikkim teas, and local youth startups\n• **Payments:** Card/UPI accepted across stalls, with ATM booths at Bangey Bazar.`;
        directSpeech = `For shopping, visit the SARAS Mela Pavilion for SHG handlooms and handicrafts, or Bangey Bazar 2.0 for organic goods and artisanal Sikkim teas. UPI, card payments, and ATMs are available right on site!`;
      }
      break;
    }

    case "app_reviews": {
      if (activeLang === "hi") {
        directReply = `**विज़िटर रिव्यू और फीडबैक**\n\nआप होम पेज के **Visitor Reviews** सेक्शन में अन्य यात्रियों के अनुभव पढ़ सकते हैं और अपना रिव्यू भी साझा कर सकते हैं। किसी भी सुझाव के लिए **संपर्क (Contact)** पेज का उपयोग करें।`;
        directSpeech = `आप होम पेज के विज़िटर रिव्यू सेक्शन में लोगों के अनुभव पढ़ सकते हैं और अपना फीडबैक भी दे सकते हैं।`;
      } else {
        directReply = `**Visitor Reviews & Feedback**\n\nYou can read authentic experiences from festival visitors and share your own review directly in the **Visitor Reviews** section on the Home page, or send suggestions via the **Contact** page!`;
        directSpeech = `You can check out visitor experiences and leave your own review in the Visitor Reviews section on the Home page, or reach out anytime via our Contact page.`;
      }
      fallbackActions.push(
        { type: "navigate", route: "/", label: activeLang === "hi" ? "होम पेज खोलें" : "Go to Home" },
        { type: "navigate", route: "/contact", label: activeLang === "hi" ? "संपर्क पेज" : "Contact Page" }
      );
      break;
    }

    case "festival_highlights_activities": {
      referencedVenueId = "venue-main-stage";
      showMap = true;
      if (activeLang === "hi") {
        directReply = `**माघे संक्रांति मेले के मुख्य आकर्षण व गतिविधियाँ (परिवार के लिए सुरक्षित व निःशुल्क)**\n\n• **आध्यात्मिक:** त्रिवेणी संगम पर मकर संक्रांति स्नान व शाम **5:00–6:00 PM** की **संध्या आरती**\n• **मनोरंजन व खेल:** मेन स्टेज कॉन्सर्ट्स (शान, 1974 एडी, पूर्णा राय व अन्य) और **11वाँ CM गोल्ड कप फुटबॉल टूर्नामेंट**\n• **संस्कृति, शॉपिंग व स्वाद:** हेरिटेज पवेलियन, **सरस मेला**, **बंगेय बाजार 2.0**, हिमालयन फूड कोर्ट व रंगीत रिवर राफ्टिंग ज़ोन`;
        directSpeech = `माघे संक्रांति मेला परिवार और बच्चों के लिए बेहद सुरक्षित और शानदार है। यहाँ त्रिवेणी संगम संध्या आरती, गोल्ड कप फुटबॉल, हेरिटेज पवेलियन, सरस मेला, बंगेय बाजार और हिमालयन फूड कोर्ट जैसे प्रमुख आकर्षण हैं।`;
      } else {
        directReply = `**Top Attractions & Family-Friendly Highlights (Free Entry)**\n\n• **Spiritual:** Makar Sankranti Holy Dip & evening **Sandhya Aarati** (**5:00–6:00 PM**) at Sacred River Confluence (Lifeguards on duty)\n• **Sports & Music:** **11th All India CM's Gold Cup Football**, Golden Music & Dance Competition, and star concerts\n• **Culture, Food & Stalls:** Traditional Heritage Pavilion, **SARAS Mela**, **Bangey Bazar 2.0**, 24/7 **Himalayan Food Court**, and Rangeet Adventure Zone`;
        directSpeech = `Maghey Sankranti Mela is safe and family-friendly, with lifeguards at Triveni Ghat, First Aid stations, and free entry everywhere! Highlights include Sandhya Aarati, CM Gold Cup Football, Traditional Heritage Pavilion, SARAS Mela, Bangey Bazar, and the Himalayan Food Court.`;
      }
      fallbackActions.push({ type: "navigate", route: "/events", label: activeLang === "hi" ? "सभी कार्यक्रम देखें" : "Explore Events" });
      break;
    }

    case "festival_social_links": {
      if (activeLang === "hi") {
        directReply = `**आधिकारिक वेबसाइट व सोशल मीडिया**\n\n• **आधिकारिक वेबसाइट:** www.magheymela.com\n• **YouTube:** @magheymelajorethang\n• **Instagram & Facebook:** Maghey Sankranti Mela Jorethang Nayabazar\n• **ईमेल:** contact@magheymela.in`;
        directSpeech = `हमारी आधिकारिक वेबसाइट www.magheymela.com है और आप YouTube पर @magheymelajorethang व Instagram या Facebook पर Maghey Sankranti Mela Jorethang Nayabazar को फॉलो कर सकते हैं।`;
      } else {
        directReply = `**Official Website & Social Channels**\n\n• **Website:** www.magheymela.com\n• **YouTube:** @magheymelajorethang\n• **Instagram & Facebook:** Maghey Sankranti Mela Jorethang Nayabazar\n• **Email:** contact@magheymela.in`;
        directSpeech = `Our official website is magheymela.com, and you can follow official updates on YouTube at @magheymelajorethang as well as Instagram and Facebook under Maghey Sankranti Mela Jorethang Nayabazar.`;
      }
      fallbackActions.push({ type: "navigate", route: "/contact", label: activeLang === "hi" ? "संपर्क पेज खोलें" : "Open Contact Page" });
      break;
    }

    case "get_event_categories": {
      const categories = AITools.getEventCategories();
      toolResultText = `Festival Categories at Maghey Sankranti Mela: ${categories.join(", ")}.`;
      break;
    }

    default: {
      // Check contextual multi-turn follow-up against last discussed event/venue first
      const qLower = message.toLowerCase();
      const isContextualFollowUp =
        /\b(it|that|this|there|details|more|timing|time|where|when|venue|parking|address)\b/i.test(qLower) ||
        /\b(kab|kahan|kitne baje|kya time|kahan hai|aur batao|uska|uski|iske)\b/i.test(qLower) ||
        qLower.includes("कब") ||
        qLower.includes("कहाँ") ||
        qLower.includes("कहां") ||
        qLower.includes("और बताओ") ||
        qLower.includes("जानकारी");

      const cmsResults = await AITools.searchAllCMS(message);
      if (cmsResults.events.length > 0) {
        const evt = cmsResults.events[0];
        relatedEvents = [evt];
        referencedEventId = evt.id;
        referencedVenueId = evt.venueId;
        const tag = evt.isPast ? "Past Event" : "Scheduled Event";
        toolResultText = `Event Details (${tag}) for "${evt.title}": Date ${formatEventDate(evt.date, activeLang)}, ${evt.time} at ${evt.venueName}. ${evt.description}`;
      } else if (cmsResults.blogs.length > 0) {
        toolResultText = `Festival Blog Article: "${cmsResults.blogs[0].title}". ${cmsResults.blogs[0].excerpt}`;
        fallbackActions.push({ type: "navigate", route: "/blogs", label: activeLang === "hi" ? "ब्लॉग पढ़ें" : "Read Blog" });
      } else if (cmsResults.news.length > 0) {
        toolResultText = `Official Notice: "${cmsResults.news[0].title}". ${cmsResults.news[0].content}`;
        fallbackActions.push({ type: "navigate", route: "/news", label: activeLang === "hi" ? "सूचना देखें" : "View Notice" });
      } else if (cmsResults.venues.length > 0) {
        referencedVenueId = cmsResults.venues[0].id;
        showMap = true;
        toolResultText = `Venue: ${cmsResults.venues[0].name} at ${cmsResults.venues[0].address}, Jorethang. Parking: ${cmsResults.venues[0].parkingInfo}. ${cmsResults.venues[0].description}`;
      } else if (cmsResults.homestays.length > 0) {
        toolResultText = `Accommodation: ${cmsResults.homestays[0].name} in ${cmsResults.homestays[0].address}. Contact: ${cmsResults.homestays[0].contact}.`;
        fallbackActions.push({ type: "navigate", route: "/homestays", label: activeLang === "hi" ? "होमस्टे देखें" : "View Homestays" });
      } else if (isContextualFollowUp && conversation.lastEventId) {
        const prevEvt = await AITools.getEventDetails(conversation.lastEventId);
        if (prevEvt) {
          relatedEvents = [prevEvt];
          referencedEventId = prevEvt.id;
          referencedVenueId = prevEvt.venueId;
          const tag = prevEvt.isPast ? "Past Event" : "Scheduled Event";
          toolResultText = `Follow-up Event Context (${tag}): "${prevEvt.title}" on ${formatEventDate(prevEvt.date, activeLang)} (${prevEvt.time}) at ${prevEvt.venueName}. ${prevEvt.description}`;
        } else {
          toolResultText = "NO_DATA_FOUND";
        }
      } else if (isContextualFollowUp && conversation.lastVenueId) {
        const prevVenue = AITools.getVenueDetails(conversation.lastVenueId);
        if (prevVenue) {
          referencedVenueId = prevVenue.id;
          showMap = true;
          toolResultText = `Follow-up Venue Context: ${prevVenue.name} at ${prevVenue.address}, Jorethang. Parking: ${prevVenue.parkingInfo}. Amenities: ${prevVenue.amenities.join(", ")}. ${prevVenue.description}`;
        } else {
          toolResultText = "NO_DATA_FOUND";
        }
      } else {
        relatedEvents = [];
        showMap = false;
        referencedVenueId = undefined;
        referencedEventId = undefined;
        toolResultText = "NO_DATA_FOUND";
      }
    }
  }

  // 12. Strict Zero-Hallucination Guard when nothing matched
  if (toolResultText === "NO_DATA_FOUND" || toolResultText.startsWith("NO_DATA_FOUND")) {
    const cleaned = queryClean(intentParams.query || message);
    const reply =
      activeLang === "hi"
        ? `माफ़ कीजिए, **${cleaned}** से जुड़ी कोई जानकारी अभी हमारे माघे संक्रांति मेले के कार्यक्रम या गाइड में नहीं है।\n\nमैं जोरथांग मेले के कन्फर्म कॉन्सर्ट (जैसे शान, 1974 एडी, पूर्णा राय), स्टेज की लोकेशन, रास्ते और होमस्टे में आपकी पूरी मदद कर सकती हूँ — बताइए क्या जानना चाहेंगे?`
        : `Hmm, I couldn't find anything about **${cleaned}** in our Maghey Sankranti Mela schedule or festival guide.\n\nI'm here to help with everything happening at the festival — feel free to ask me about concerts (like Shaan, 1974 AD, or Purna Rai), stage locations, road directions, or local homestays!`;
    const speech =
      activeLang === "hi"
        ? `माफ़ कीजिए, ${cleaned} के बारे में मेरे पास मेले की कोई जानकारी नहीं है। आप मुझसे जोरथांग मेले के कॉन्सर्ट, स्टेज लोकेशन, रास्ते या होमस्टे के बारे में पूछ सकते हैं!`
        : `Hmm, I don't have anything on ${cleaned} in our Maghey Mela guide. Feel free to ask me about confirmed concerts, stage locations, directions, or homestays in Jorethang!`;

    return makeTurn({
      directReply: reply,
      speechText: speech,
      relatedEvents: [],
      showMap: false,
      actions: [
        { type: "navigate", route: "/events", label: activeLang === "hi" ? "सभी कार्यक्रम देखें" : "Browse All Events" },
        { type: "navigate", route: "/map", label: activeLang === "hi" ? "नक्शा खोलें" : "Open Map" },
      ],
    });
  }

  // Build contextual actions
  showMap =
    showMap ||
    intentName === "get_directions_information" ||
    intentName === "get_venue_details" ||
    intentName === "search_venues" ||
    Boolean(referencedVenueId);
  const finalVenueId = referencedVenueId || (showMap ? "venue-main-stage" : undefined);

  const actions = [...fallbackActions];
  if (referencedEventId) {
    actions.push({
      type: "navigate",
      route: `/events/${referencedEventId}`,
      label: activeLang === "hi" ? "कार्यक्रम विवरण देखें" : "View Event Details",
    });
  }
  if (finalVenueId) {
    actions.push({
      type: "view_venue",
      venueId: finalVenueId,
      route: `/map?venue=${finalVenueId}`,
      label: activeLang === "hi" ? "नक्शे पर देखें (Plot on Map)" : "Plot on Map",
    });
  }
  if (actions.length === 0) {
    actions.push(
      { type: "navigate", route: "/events", label: activeLang === "hi" ? "कार्यक्रम देखें" : "Explore Events" },
      { type: "navigate", route: "/map", label: activeLang === "hi" ? "नक्शा खोलें" : "Open Map" }
    );
  }

  if (directReply) {
    return makeTurn({
      directReply,
      speechText: directSpeech || toSpokenText(directReply),
      relatedEvents,
      actions,
      showMap,
      venueId: finalVenueId,
      eventId: referencedEventId,
    });
  }

  const langPrompt =
    style === "hi"
      ? "Speak and reply in natural, warm, friendly conversational Hindi (हिंदी). Keep it concise and human-like."
      : style === "hinglish"
      ? "The user wrote in Hinglish (Hindi + English mix). Reply in natural, friendly, conversational everyday Hindi (Devanagari script with natural English words like concert, stage, map, homestay) so it sounds warm and natural when spoken aloud."
      : "Reply in warm, natural, friendly conversational English like a helpful human festival concierge talking on a call.";

  const systemPrompt = `You are Maghe AI, a friendly, real conversational voice concierge for Maghey Sankranti Mela in Jorethang, Sikkim.
${langPrompt}
STRICT RULES:
- Respond naturally in 1 to 3 concise, flowing conversational sentences — like a real helpful human speaking, NOT robotic bullet templates ("Artist / Event:", "Date & Time:", "Event Overview:")!
- Use ONLY the Verified Facts provided below. Never invent facts, prices, dates, or events. If something is not in the facts, say you don't have it.
- Do NOT use ANY emojis. Do NOT start with "Welcome to Maghey Sankranti Mela".
- Do NOT tell users there is a top navigation bar; navigation is strictly in the floating bottom dock.
- Keep your reply crisp (${isVoiceTurn ? "under 45 words" : "under 75 words"}) so it reads cleanly and speaks quickly.

Verified Facts:
${toolResultText}`;

  return makeTurn({
    systemPrompt,
    toolResultText,
    relatedEvents,
    actions,
    showMap,
    venueId: finalVenueId,
    eventId: referencedEventId,
  });
}

function saveTurnToStore(turn: PreparedTurn, userMessage: string, reply: string) {
  conversationStore.addMessage(turn.conversationId, {
    role: "user",
    content: userMessage,
  });
  conversationStore.addMessage(turn.conversationId, {
    role: "assistant",
    content: reply,
    intent: turn.intentName,
    relatedEvents: turn.relatedEvents,
    eventId: turn.eventId,
    venueId: turn.venueId,
  });
}

export async function processAssistantQuery(
  params: ProcessAssistantParams
): Promise<ProcessAssistantResult> {
  const startTime = Date.now();
  const turn = await prepareAssistantTurn(params);

  let assistantReply = turn.directReply || "";
  if (!assistantReply && turn.systemPrompt) {
    try {
      assistantReply = await sarvamClient.generate(`User asked: "${params.message}"`, turn.systemPrompt, {
        temperature: 0.25,
        maxTokens: params.isVoiceTurn ? 140 : 190,
        timeoutMs: 6000,
        history: turn.history,
      });
      costMonitor.recordLLM(140, 90);
    } catch (err: any) {
      console.warn("Sarvam LLM timed out/failed, using factual phrasing:", err.message);
      assistantReply = (turn.toolResultText || "").replace(/Event Match:\s*/i, "").replace(/\n+/g, ". ").trim();
    }
  }

  const speechText = turn.speechText || toSpokenText(assistantReply);
  saveTurnToStore(turn, params.message, assistantReply);

  let audioBase64: string | undefined;
  let format: "audio/wav" | "audio/mpeg" | undefined;
  let speaker: string | undefined;

  if (params.includeAudio && speechText) {
    const tts = await ttsProvider.synthesizeSpeech(speechText, turn.activeLang);
    if (tts?.audioBase64) {
      audioBase64 = tts.audioBase64;
      format = tts.format;
      speaker = tts.speaker;
    }
  }

  costMonitor.recordRequest(Date.now() - startTime);

  return {
    conversationId: turn.conversationId,
    message: assistantReply,
    speechText,
    language: turn.activeLang,
    style: turn.style,
    intent: turn.intentName,
    relatedEvents: turn.relatedEvents,
    actions: turn.actions,
    showMap: turn.showMap,
    venueId: turn.venueId,
    origin: turn.origin,
    audioBase64,
    format,
    speaker,
  };
}

/**
 * ChatGPT-Live style streaming pipeline:
 * Emits metadata immediately, streams LLM tokens, and pipes completed sentences
 * straight into Sarvam WebSocket TTS (bulbul:v4-flash Sanchita) for ~450ms first-audio latency.
 */
export async function processAssistantStream(
  params: ProcessAssistantParams,
  emit: (event: AssistantStreamEvent) => void,
  signal?: AbortSignal
): Promise<void> {
  const startTime = Date.now();
  const wantAudio = params.includeAudio !== false;
  const turn = await prepareAssistantTurn({ ...params, isVoiceTurn: params.isVoiceTurn ?? wantAudio });

  emit({
    type: "metadata",
    conversationId: turn.conversationId,
    language: turn.activeLang,
    style: turn.style,
    intent: turn.intentName,
    relatedEvents: turn.relatedEvents,
    actions: turn.actions,
    showMap: turn.showMap,
    venueId: turn.venueId,
  });

  const ttsSession = wantAudio
    ? ttsProvider.createStreamingSession(turn.activeLang, (clip) => {
        if (!signal?.aborted) {
          emit({
            type: "audio_chunk",
            ...clip,
          });
        }
      })
    : null;

  let fullReply = "";
  let fullSpeech = "";

  try {
    if (turn.directReply) {
      fullReply = turn.directReply;
      fullSpeech = turn.speechText || toSpokenText(fullReply);
      emit({ type: "text_delta", delta: fullReply });

      if (ttsSession) {
        const sentences = splitIntoSpeechSentences(fullSpeech);
        for (const s of sentences) {
          if (signal?.aborted) break;
          await ttsSession.pushSentence(s);
        }
      }
    } else if (turn.systemPrompt) {
      let sentenceBuf = "";
      try {
        for await (const delta of sarvamClient.generateStream(
          `User asked: "${params.message}"`,
          turn.systemPrompt,
          {
            temperature: 0.25,
            maxTokens: wantAudio ? 150 : 210,
            timeoutMs: 7000,
            history: turn.history,
            signal,
          }
        )) {
          if (signal?.aborted) break;
          fullReply += delta;
          emit({ type: "text_delta", delta });

          if (ttsSession) {
            sentenceBuf += delta;
            // Flush each sentence immediately into Sarvam WebSocket TTS
            const boundaryMatch = sentenceBuf.match(/^(.*?[.!?।\n])(\s+|$)([\s\S]*)$/);
            if (boundaryMatch && boundaryMatch[1].trim().length >= 16) {
              const readySentence = toSpokenText(boundaryMatch[1]);
              sentenceBuf = boundaryMatch[3] || "";
              if (readySentence) {
                await ttsSession.pushSentence(readySentence);
              }
            }
          }
        }
        costMonitor.recordLLM(140, 90);
      } catch (err: any) {
        if (!fullReply && !signal?.aborted) {
          console.warn("Stream LLM fallback to factual text:", err.message);
          fullReply = (turn.toolResultText || "").replace(/Event Match:\s*/i, "").replace(/\n+/g, ". ").trim();
          emit({ type: "text_delta", delta: fullReply });
          sentenceBuf = fullReply;
        }
      }

      if (ttsSession) {
        const trailing = toSpokenText(sentenceBuf);
        if (trailing && !signal?.aborted) {
          await ttsSession.pushSentence(trailing);
        }
      }
      fullSpeech = toSpokenText(fullReply);
    }

    if (!signal?.aborted) {
      if (ttsSession) {
        await ttsSession.finishAndClose();
      }
      saveTurnToStore(turn, params.message, fullReply);
      costMonitor.recordRequest(Date.now() - startTime);

      emit({
        type: "done",
        conversationId: turn.conversationId,
        message: fullReply,
        speechText: fullSpeech,
        language: turn.activeLang,
      });
    } else {
      ttsSession?.close();
    }
  } catch (err) {
    ttsSession?.close();
    throw err;
  }
}
