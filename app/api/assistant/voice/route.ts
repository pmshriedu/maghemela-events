import { NextRequest } from "next/server";
import { jsonWithCors, handleOptions } from "@/lib/cors";
import { sarvamSTT } from "@/lib/voice/sarvam-stt";
import { ttsProvider } from "@/lib/voice/tts-provider";
import { matchDeterministicIntent } from "@/lib/ai/intent-router";
import { sarvamClient } from "@/lib/ai/sarvam";
import { AITools } from "@/lib/ai/tools";
import { conversationStore } from "@/lib/ai/context";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let buffer: Buffer | null = null;
    let hintLanguage: "en" | "hi" | undefined;
    let conversationId: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = (formData.get("file") || formData.get("audio")) as Blob | null;
      const lang = formData.get("language") as string | null;
      conversationId = (formData.get("conversationId") as string) || undefined;

      if (lang) {
        hintLanguage = lang === "hi" ? "hi" : "en";
      }
      if (file) {
        const arrayBuf = await file.arrayBuffer();
        buffer = Buffer.from(arrayBuf);
      }
    } else if (contentType.includes("application/json")) {
      const body = await request.json();
      if (body.audioBase64) {
        buffer = Buffer.from(body.audioBase64, "base64");
      }
      hintLanguage = body.language === "hi" ? "hi" : "en";
      conversationId = body.conversationId;
    }

    if (!buffer || buffer.length === 0) {
      return jsonWithCors(
        { error: "Audio data is required" },
        { status: 400 }
      );
    }

    // 1. STT via Sarvam Saaras v4 exclusively
    const sttResult = await sarvamSTT.transcribeAudio(buffer, "voice.wav", hintLanguage);
    if (sttResult.status === "error" || !sttResult.text) {
      return jsonWithCors({
        success: false,
        error: sttResult.error || "Could not transcribe audio with Sarvam",
        transcript: "",
      }, { status: 422 });
    }

    const transcript = sttResult.text;
    const detectedLang = sttResult.language || hintLanguage || "en";

    // 2. Chat Intent & Tool Execution
    const conversation = conversationStore.getOrCreate(conversationId, detectedLang);
    let matchedIntent = matchDeterministicIntent(transcript);
    let intentName = matchedIntent?.intent;
    let intentParams = matchedIntent?.params || {};

    if (!intentName) {
      intentName = "general_inquiry";
    }

    let toolResultText = "";
    let relatedEvents: any[] = [];
    let referencedEventId: string | undefined;
    let referencedVenueId: string | undefined;

    if (intentName === "identity_faq") {
      toolResultText = detectedLang === "hi"
        ? "नमस्ते! मैं माघे एआई हूँ, जोरथांग माघे संक्रांति मेले का आपका वॉयस असिस्टेंट।"
        : "I am Maghe AI, your personal voice assistant for Maghey Sankranti Mela in Jorethang, Sikkim.";
    } else if (intentName === "today_events") {
      const todayEvents = await AITools.getTodayEvents();
      if (todayEvents.length > 0) {
        relatedEvents = todayEvents;
        toolResultText = `Today's events: ${todayEvents.map((e) => `${e.title} at ${e.time} (${e.venueName})`).join("; ")}`;
      } else {
        const recent = await AITools.getUpcomingEvents(3);
        relatedEvents = recent;
        toolResultText = detectedLang === "hi"
          ? "आज कोई कार्यक्रम निर्धारित नहीं है। मुख्य कार्यक्रम तय तिथियों पर आयोजित होंगे।"
          : "There are no events scheduled for today. Festival concerts take place on scheduled festival dates.";
      }
    } else if (intentName === "past_events") {
      const past = await AITools.getPastEvents(3);
      relatedEvents = past;
      toolResultText = `Past concerts and highlights: ${past.map((e) => `${e.title} on ${new Date(e.date).toLocaleDateString()}`).join("; ")}`;
    } else if (intentName === "app_homestays") {
      const stays = AITools.searchHomestays(transcript, 2);
      toolResultText = `Homestays: ${stays.map((s) => `${s.name} in ${s.address}, Contact ${s.contact}`).join("; ")}`;
    } else if (intentName === "search_events") {
      const q = intentParams.query || transcript;
      relatedEvents = await AITools.searchEvents({ query: q });
      if (relatedEvents.length > 0) {
        toolResultText = `Event: ${relatedEvents[0].title} on ${new Date(relatedEvents[0].date).toLocaleDateString()}, ${relatedEvents[0].time} at ${relatedEvents[0].venueName}.`;
        referencedEventId = relatedEvents[0].id;
        referencedVenueId = relatedEvents[0].venueId;
      } else {
        toolResultText = detectedLang === "hi"
          ? `हमारे रिकॉर्ड में इस खोज से संबंधित कोई कार्यक्रम नहीं मिला।`
          : `No events found matching your query.`;
      }
    } else if (intentName === "get_directions_information") {
      const directions = AITools.getDirectionsInformation(intentParams.origin || "Siliguri");
      toolResultText = `Distance from ${directions.origin} to Jorethang is ${directions.distanceKm} km, approximately ${directions.estimatedDurationMin} minutes drive.`;
    } else if (intentName === "get_venue_details") {
      const venue = AITools.getVenueDetails(intentParams.venueId || "venue-main-stage");
      toolResultText = venue ? `${venue.name} is at ${venue.address}, Jorethang. Amenities include ${venue.amenities.slice(0, 3).join(", ")}.` : "Venue located in Jorethang Nayabazar.";
      if (venue) referencedVenueId = venue.id;
    } else {
      relatedEvents = await AITools.getUpcomingEvents(3);
      toolResultText = `Upcoming events: ${relatedEvents.map((e) => `${e.title} at ${e.venueName}`).join("; ")}`;
    }

    // 3. Spoken Answer Synthesis (Strictly 1-2 natural sentences, no emojis, Sarvam only)
    const systemPrompt = `You are Maghe AI voice assistant for Maghey Sankranti Mela in Jorethang, Sikkim.
Provide a natural, conversational spoken answer (1-2 clear sentences maximum) in ${detectedLang === "hi" ? "Hindi (हिंदी)" : "English"}.
Do NOT use ANY emojis.
Do not prepend repetitive greetings like "Welcome to Maghey Sankranti Mela".
Use only the facts provided:
${toolResultText}`;

    let replyText = "";
    // Primary & Exclusive: Sarvam AI Indic LLM
    try {
      replyText = await sarvamClient.generate(transcript, systemPrompt, {
        temperature: 0.2,
        timeoutMs: 7000,
      });
    } catch (e: any) {
      console.warn("Sarvam chat timed out or error in voice endpoint, using factual synthesis:", e.message);
      if (intentName === "identity_faq") {
        replyText = detectedLang === "hi"
          ? "मैं माघे एआई हूँ, जोरथांग माघे संक्रांति मेले का आपका वॉयस असिस्टेंट। आप मुझसे कुछ भी पूछ सकते हैं!"
          : "I am Maghe AI, your personal voice assistant for Maghey Sankranti Mela in Jorethang, Sikkim.";
      } else {
        replyText = toolResultText.split(";")[0].replace(/[*#]/g, "").trim();
      }
    }

    // Strip any emojis from spoken reply
    replyText = replyText
      .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E0}-\u{1F1FF}\u{1FA70}-\u{1FAFF}]/gu, "")
      .replace(/[*#]/g, "")
      .trim();

    // 4. TTS audio generation via Sarvam Bulbul Sanchita voice exclusively
    const ttsResult = await ttsProvider.synthesizeSpeech(replyText, detectedLang);

    // 5. Store turn in memory
    conversationStore.addMessage(conversation.id, { role: "user", content: transcript });
    conversationStore.addMessage(conversation.id, {
      role: "assistant",
      content: replyText,
      intent: intentName,
      relatedEvents,
      eventId: referencedEventId,
      venueId: referencedVenueId,
    });

    return jsonWithCors({
      success: true,
      data: {
        conversationId: conversation.id,
        transcript,
        language: detectedLang,
        replyText,
        audioBase64: ttsResult?.audioBase64 || null,
        audioFormat: ttsResult?.format || "audio/wav",
        speaker: ttsResult?.speaker || (detectedLang === "hi" ? "sanchita_hi_assistant" : "sanchita_en_companion"),
        intent: intentName,
        relatedEvents,
      },
    });
  } catch (error: any) {
    console.error("Unified voice processing error:", error);
    return jsonWithCors(
      { success: false, error: error.message || "Voice processing failed" },
      { status: 500 }
    );
  }
}
