import { NextRequest } from "next/server";
import { jsonWithCors, handleOptions } from "@/lib/cors";
import {
  matchDeterministicIntent,
  detectLanguage,
  APP_NAVIGATION_RESPONSES,
} from "@/lib/ai/intent-router";
import { sarvamClient } from "@/lib/ai/sarvam";
import { ollamaClient } from "@/lib/ai/ollama";
import { AITools, NormalizedEvent } from "@/lib/ai/tools";
import { conversationStore } from "@/lib/ai/context";
import { costMonitor } from "@/lib/monitoring";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  try {
    const body = await request.json();
    const {
      message,
      language = "en",
      conversationId: inputConvId,
    } = body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return jsonWithCors(
        { success: false, error: "Message is required" },
        { status: 400 }
      );
    }

    // 1. Accurate language detection (Strictly English vs Hindi)
    const activeLang: "en" | "hi" = detectLanguage(message, language === "hi" ? "hi" : "en");

    const conversation = conversationStore.getOrCreate(inputConvId, activeLang);

    // 2. Intent Understanding
    const matchedIntent = matchDeterministicIntent(message);
    const intentName = matchedIntent?.intent || "general_inquiry";
    const intentParams = matchedIntent?.params || {};

    // 3. Handle Map inquiries directly with interactive Leaflet map (<5ms)
    if (intentName === "app_map") {
      const targetVenueId = intentParams.venueId || "venue-main-stage";
      const venueObj = AITools.getVenueDetails(targetVenueId);
      const venueName = venueObj ? venueObj.name : "Jorethang Festival Ground";

      let mapReply = "";
      if (activeLang === "hi") {
        mapReply = `आप नीचे दिए गए इंटरैक्टिव मैप पर **${venueName}** का स्थान देख सकते हैं। पूरे नक्शे पर देखने के लिए 'नक्शे पर देखें (Plot on Map)' पर टैप करें या सभी 9 ज़ोन देखने के लिए 'पूरा नक्शा खोलें' चुनें।`;
      } else {
        mapReply = `You can explore **${venueName}** plotted on the interactive festival map below. Tap 'Plot on Map' to open this venue directly on the full map, or tap 'Open Full Map' to explore all 9 festival zones.`;
      }

      conversationStore.addMessage(conversation.id, {
        role: "user",
        content: message,
      });
      conversationStore.addMessage(conversation.id, {
        role: "assistant",
        content: mapReply,
        intent: intentName,
      });

      costMonitor.recordRequest(Date.now() - startTime);

      return jsonWithCors({
        success: true,
        data: {
          conversationId: conversation.id,
          message: mapReply,
          language: activeLang,
          intent: intentName,
          relatedEvents: [],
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
        },
      });
    }

    // 4. Handle User Location, GPS & Distance inquiries directly (<5ms)
    if (intentName === "user_location_distance") {
      let locationReply = "";
      if (activeLang === "hi") {
        locationReply = "आप नीचे दिए गए इंटरैक्टिव मैप पर अपनी लाइव GPS लोकेशन, मेले का रास्ता और सटीक दूरी देख सकते हैं। अपनी स्थिति जानने के लिए मैप पर 'मेरी लोकेशन' पर टैप करें। मुख्य सांस्कृतिक मंच, त्रिवेणी संगम और सभी मैदान जोरथांग नयाबाजार, सिक्किम में स्थित हैं।";
      } else {
        locationReply = "You can view your live GPS location, interactive route, and real-time distance to the festival on the map below. Tap 'My Location' on the map to detect your exact GPS position. All event stages are located at Jorethang Nayabazar, Sikkim.";
      }

      conversationStore.addMessage(conversation.id, {
        role: "user",
        content: message,
      });
      conversationStore.addMessage(conversation.id, {
        role: "assistant",
        content: locationReply,
        intent: intentName,
      });

      costMonitor.recordRequest(Date.now() - startTime);

      return jsonWithCors({
        success: true,
        data: {
          conversationId: conversation.id,
          message: locationReply,
          language: activeLang,
          intent: intentName,
          relatedEvents: [],
          showMap: true,
          venueId: "venue-main-stage",
          actions: [
            {
              type: "view_venue",
              venueId: "venue-main-stage",
              route: "/map?venue=venue-main-stage",
              label: activeLang === "hi" ? "स्थल का नक्शा देखें" : "View Venue Map",
            },
            {
              type: "navigate",
              route: "/map",
              label: activeLang === "hi" ? "पूरा नक्शा खोलें" : "Open Full Map",
            },
          ],
        },
      });
    }

    // 5. Dynamic Check for Today's Events from CMS
    if (intentName === "today_events") {
      const todayEvents = await AITools.getTodayEvents();
      let todayReply = "";
      let relatedEvents: NormalizedEvent[] = [];
      const todayFormatted = new Date().toLocaleDateString(activeLang === "hi" ? "hi-IN" : "en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      if (todayEvents.length > 0) {
        relatedEvents = todayEvents;
        if (activeLang === "hi") {
          todayReply = `**आज (${todayFormatted}) के कार्यक्रम**\n\n` +
            todayEvents.map((e) => `• **${e.title}**: ${e.time} (${e.venueName})\n  ${e.description}`).join("\n\n") +
            `\n\nआप नीचे दिए गए कार्ड्स में इन कार्यक्रमों के विवरण और स्थान देख सकते हैं।`;
        } else {
          todayReply = `**Events Scheduled for Today (${todayFormatted})**\n\n` +
            todayEvents.map((e) => `• **${e.title}**: ${e.time} at ${e.venueName}\n  ${e.description}`).join("\n\n") +
            `\n\nYou can explore details and venue locations for today's performances below.`;
        }
      } else {
        // No events scheduled for today: explain clearly and show confirmed festival events from CMS
        const allCmsEvents = await AITools.getUpcomingEvents(6);
        relatedEvents = allCmsEvents.slice(0, 4);

        if (activeLang === "hi") {
          todayReply = `आज (${todayFormatted}) के लिए कोई आगामी कार्यक्रम निर्धारित नहीं है। मेले की सभी प्रस्तुतियां तय तिथियों पर आयोजित होती हैं। यहाँ हमारे रिकॉर्ड से मुख्य कॉन्सर्ट्स और सांस्कृतिक प्रस्तुतियां दी गई हैं:\n\n` +
            `**महोत्सव के मुख्य कार्यक्रम व कॉन्सर्ट्स**\n` +
            allCmsEvents.map((e) => `• **${e.title.split("–")[0].split("-")[0].trim()}**: ${e.time} (${e.venueName})`).join("\n") +
            `\n\nआप नीचे दिए गए कार्ड्स में इन सभी कार्यक्रमों के विवरण देख सकते हैं या पूरा कार्यक्रम देखने के लिए 'सभी कार्यक्रम' पर टैप करें।`;
        } else {
          todayReply = `There are no scheduled festival events for today (${todayFormatted}). Official festival activities take place on scheduled festival dates. Here are the confirmed headliner concerts and major highlights from our festival records:\n\n` +
            `**Confirmed Festival Highlights & Concerts**\n` +
            allCmsEvents.map((e) => `• **${e.title.split("–")[0].split("-")[0].trim()}**: ${e.time} at ${e.venueName}`).join("\n") +
            `\n\nYou can explore past and scheduled event cards below or tap 'Browse All Events' for the complete calendar.`;
        }
      }

      conversationStore.addMessage(conversation.id, {
        role: "user",
        content: message,
      });
      conversationStore.addMessage(conversation.id, {
        role: "assistant",
        content: todayReply,
        intent: intentName,
        relatedEvents,
      });

      costMonitor.recordRequest(Date.now() - startTime);

      return jsonWithCors({
        success: true,
        data: {
          conversationId: conversation.id,
          message: todayReply,
          language: activeLang,
          intent: intentName,
          relatedEvents,
          showMap: false,
          actions: [
            {
              type: "navigate",
              route: "/events",
              label: activeLang === "hi" ? "सभी कार्यक्रम देखें" : "Browse All Events",
            },
            {
              type: "navigate",
              route: "/map",
              label: activeLang === "hi" ? "मेला नक्शा खोलें" : "Festival Map",
            },
          ],
        },
      });
    }

    // 6. Handle Past Events Inquiry from CMS
    if (intentName === "past_events") {
      const pastEvents = await AITools.getPastEvents(6);
      let pastReply = "";

      if (pastEvents.length > 0) {
        if (activeLang === "hi") {
          pastReply = `**बीते महोत्सव के मुख्य कार्यक्रम व कॉन्सर्ट्स**\n\n` +
            pastEvents.map((e) => `• **${e.title.split("–")[0].split("-")[0].trim()}**\n  तारीख व समय: ${new Date(e.date).toLocaleDateString("hi-IN", { day: "numeric", month: "short" })}, ${e.time}\n  स्थान: ${e.venueName}`).join("\n\n") +
            `\n\nआप नीचे दिए गए कार्ड्स में इन सभी कार्यक्रमों के पोस्टर और विवरण देख सकते हैं। पुरानी यादों के लिए फोटो गैलरी देखें!`;
        } else {
          pastReply = `**Past Festival Headliner Concerts & Events**\n\n` +
            pastEvents.map((e) => `• **${e.title.split("–")[0].split("-")[0].trim()}**\n  Date & Time: ${new Date(e.date).toLocaleDateString("en-US", { day: "numeric", month: "short" })}, ${e.time}\n  Venue: ${e.venueName}`).join("\n\n") +
            `\n\nYou can review all past concert details below or check out photo highlights in the Gallery!`;
        }
      } else {
        if (activeLang === "hi") {
          pastReply = "मेले के सभी कार्यक्रम आगामी महोत्सव की समय-सारणी में सूचीबद्ध हैं। आप नीचे 'सभी कार्यक्रम' पर टैप करके पूरा शेड्यूल देख सकते हैं।";
        } else {
          pastReply = "All events are listed in the upcoming festival schedule. Tap 'Browse All Events' below to view full details.";
        }
      }

      conversationStore.addMessage(conversation.id, {
        role: "user",
        content: message,
      });
      conversationStore.addMessage(conversation.id, {
        role: "assistant",
        content: pastReply,
        intent: intentName,
        relatedEvents: pastEvents.slice(0, 4),
      });

      costMonitor.recordRequest(Date.now() - startTime);

      return jsonWithCors({
        success: true,
        data: {
          conversationId: conversation.id,
          message: pastReply,
          language: activeLang,
          intent: intentName,
          relatedEvents: pastEvents.slice(0, 4),
          showMap: false,
          actions: [
            {
              type: "navigate",
              route: "/events",
              label: activeLang === "hi" ? "सभी कार्यक्रम देखें" : "Browse All Events",
            },
            {
              type: "navigate",
              route: "/gallery",
              label: activeLang === "hi" ? "फोटो गैलरी खोलें" : "Open Gallery",
            },
          ],
        },
      });
    }

    // 7. Handle Homestays & Accommodations Inquiry
    if (intentName === "app_homestays") {
      const homestays = AITools.searchHomestays(message, 3);
      let homestayReply = "";

      if (activeLang === "hi") {
        homestayReply = `**चखुंग और जोरथांग में अनुशंसित होमस्टे व आवास**\n\n` +
          homestays.map((h) => `• **${h.name}** (${h.address})\n  कमरे: ${h.rooms} | संपर्क: **${h.contact}**\n  सुविधाएं: ${h.amenities.slice(0, 3).join(", ")}`).join("\n\n") +
          `\n\nसभी होमस्टे और होटलों की पूरी सूची व बुकिंग विवरण के लिए नीचे 'सभी होमस्टे देखें' पर टैप करें।`;
      } else {
        homestayReply = `**Recommended Homestays & Accommodations in Chakhung & Jorethang**\n\n` +
          homestays.map((h) => `• **${h.name}** (${h.address})\n  Rooms: ${h.rooms} | Contact: **${h.contact}**\n  Amenities: ${h.amenities.slice(0, 3).join(", ")}`).join("\n\n") +
          `\n\nTap 'Explore All Homestays' below to view complete contact numbers, room photos, and amenities.`;
      }

      conversationStore.addMessage(conversation.id, {
        role: "user",
        content: message,
      });
      conversationStore.addMessage(conversation.id, {
        role: "assistant",
        content: homestayReply,
        intent: intentName,
      });

      costMonitor.recordRequest(Date.now() - startTime);

      return jsonWithCors({
        success: true,
        data: {
          conversationId: conversation.id,
          message: homestayReply,
          language: activeLang,
          intent: intentName,
          relatedEvents: [],
          actions: [
            {
              type: "navigate",
              route: "/homestays",
              label: activeLang === "hi" ? "सभी होमस्टे देखें" : "Explore All Homestays",
            },
            {
              type: "navigate",
              route: "/map",
              label: activeLang === "hi" ? "मेला नक्शा खोलें" : "View Map",
            },
          ],
        },
      });
    }

    // 8. Handle Blogs Inquiry (CMS Data)
    if (intentName === "app_blogs") {
      const queryClean = message.replace(/^(tell me about|what is|search|show me|blog on|blogs on|blog|blogs|ब्लॉग|के बारे में)\s+/gi, "").trim();
      const blogs = await AITools.searchBlogs(queryClean || "", 3);
      let blogReply = "";

      if (blogs.length > 0) {
        if (activeLang === "hi") {
          blogReply = `**मेला ब्लॉग्स और सांस्कृतिक लेख**\n\n` +
            blogs.map((b) => `• **${b.title}**\n  ${b.excerpt}`).join("\n\n") +
            `\n\nपूरे लेख पढ़ने के लिए नीचे 'ब्लॉग पेज खोलें' पर टैप करें।`;
        } else {
          blogReply = `**Festival Cultural Blogs & Articles**\n\n` +
            blogs.map((b) => `• **${b.title}**\n  ${b.excerpt}`).join("\n\n") +
            `\n\nTap 'Read Festival Blogs' below to read full articles and stories on Sikkim's heritage.`;
        }
      } else {
        const baseMsg = APP_NAVIGATION_RESPONSES.app_blogs;
        blogReply = baseMsg.messages[activeLang] || baseMsg.messages.en;
      }

      conversationStore.addMessage(conversation.id, {
        role: "user",
        content: message,
      });
      conversationStore.addMessage(conversation.id, {
        role: "assistant",
        content: blogReply,
        intent: intentName,
      });

      costMonitor.recordRequest(Date.now() - startTime);

      return jsonWithCors({
        success: true,
        data: {
          conversationId: conversation.id,
          message: blogReply,
          language: activeLang,
          intent: intentName,
          relatedEvents: [],
          actions: [
            {
              type: "navigate",
              route: "/blogs",
              label: activeLang === "hi" ? "ब्लॉग पेज खोलें" : "Read Festival Blogs",
            },
          ],
        },
      });
    }

    // 9. Handle News Inquiry (CMS Data)
    if (intentName === "app_news") {
      const queryClean = message.replace(/^(tell me about|what is|search|show me|news about|news on|news|announcement|समाचार|सूचना|खबर)\s+/gi, "").trim();
      const newsList = await AITools.searchNews(queryClean || "", 3);
      let newsReply = "";

      if (newsList.length > 0) {
        if (activeLang === "hi") {
          newsReply = `**ताज़ा समाचार और आधिकारिक सूचनाएं**\n\n` +
            newsList.map((n) => `• **${n.title}**\n  ${n.content.substring(0, 160)}...`).join("\n\n") +
            `\n\nसभी सूचनाएं और प्रेस विज्ञप्तियां पढ़ने के लिए नीचे टैप करें।`;
        } else {
          newsReply = `**Official News & Announcements**\n\n` +
            newsList.map((n) => `• **${n.title}**\n  ${n.content.substring(0, 160)}...`).join("\n\n") +
            `\n\nTap below to explore all press releases and safety notices on the News page.`;
        }
      } else {
        const baseMsg = APP_NAVIGATION_RESPONSES.app_news;
        newsReply = baseMsg.messages[activeLang] || baseMsg.messages.en;
      }

      conversationStore.addMessage(conversation.id, {
        role: "user",
        content: message,
      });
      conversationStore.addMessage(conversation.id, {
        role: "assistant",
        content: newsReply,
        intent: intentName,
      });

      costMonitor.recordRequest(Date.now() - startTime);

      return jsonWithCors({
        success: true,
        data: {
          conversationId: conversation.id,
          message: newsReply,
          language: activeLang,
          intent: intentName,
          relatedEvents: [],
          actions: [
            {
              type: "navigate",
              route: "/news",
              label: activeLang === "hi" ? "ताज़ा समाचार देखें" : "Latest News & Notices",
            },
          ],
        },
      });
    }

    // 10. Instant In-App Navigation & App Knowledge handling (<5ms)
    if (intentName.startsWith("app_") && APP_NAVIGATION_RESPONSES[intentName]) {
      const navConfig = APP_NAVIGATION_RESPONSES[intentName];
      const reply = navConfig.messages[activeLang] || navConfig.messages.en;
      const navLabel = navConfig.labels[activeLang] || navConfig.labels.en;

      conversationStore.addMessage(conversation.id, {
        role: "user",
        content: message,
      });
      conversationStore.addMessage(conversation.id, {
        role: "assistant",
        content: reply,
        intent: intentName,
      });

      costMonitor.recordRequest(Date.now() - startTime);

      const navActions = [
        {
          type: "navigate",
          route: navConfig.route,
          label: navLabel,
        },
      ];

      if (intentName === "app_navigation_guide") {
        navActions.push(
          {
            type: "navigate",
            route: "/events",
            label: activeLang === "hi" ? "कार्यक्रम देखें" : "Browse Events",
          },
          {
            type: "navigate",
            route: "/map",
            label: activeLang === "hi" ? "मेला नक्शा खोलें" : "Explore Map",
          },
          {
            type: "navigate",
            route: "/homestays",
            label: activeLang === "hi" ? "होमस्टे देखें" : "View Homestays",
          }
        );
      }

      return jsonWithCors({
        success: true,
        data: {
          conversationId: conversation.id,
          message: reply,
          language: activeLang,
          intent: intentName,
          relatedEvents: [],
          actions: navActions,
        },
      });
    }

    // 11. Handle Identity FAQ quickly
    if (intentName === "identity_faq") {
      let identityReply = "";
      if (activeLang === "hi") {
        identityReply =
          "नमस्ते! मैं माघे एआई हूँ, जोरथांग माघे संक्रांति मेले का आपका आधिकारिक डिजिटल गाइड।\n\nमैं आपकी किस प्रकार सहायता कर सकता हूँ? आप मुझसे पूछ सकते हैं:\n• **मुख्य कॉन्सर्ट्स और कलाकार** (शान, 1974 एडी, पूर्णा राय आदि)\n• **दैनिक कार्यक्रम और आरती** (त्रिवेणी संगम महा संध्या आरती व पवित्र स्नान)\n• **मेला मैदान और नक्शा** (सभी 9 मंचों और स्टॉल्स के लाइव रास्ते)\n• **खानपान और सरस मेला** (पारंपरिक व्यंजन व ग्रामीण हस्तशिल्प)\n• **होमस्टे और होटल** (चखुंग व जोरथांग में रुकने की जगहें)\n• **थीम सॉन्ग** (मेला गीत सुनना व डाउनलोड करना)\n\nकृपया अपना प्रश्न लिखें या माइक दबाकर बोलें!";
      } else {
        identityReply =
          "Hello! I am Maghe AI, your festival concierge for the Maghey Sankranti Mela in Jorethang, Sikkim.\n\nHow can I help you today? You can ask me about:\n• **Headliner Concerts** (Shaan, 1974 AD, Purna Rai, and more)\n• **Daily Schedule & Timings** (Triveni Ghat Aarti & sacred holy dip)\n• **Stages & Interactive Map** (Live navigation to all 9 venues)\n• **Food Court & Stalls** (Local Himalayan cuisine & SARAS Mela)\n• **Homestays & Stays** (Cottages and hotels in Chakhung & Jorethang)\n• **Theme Song** (Listen and download the festival anthem)\n\nFeel free to speak or type your question below!";
      }

      conversationStore.addMessage(conversation.id, {
        role: "user",
        content: message,
      });
      conversationStore.addMessage(conversation.id, {
        role: "assistant",
        content: identityReply,
        intent: intentName,
      });

      costMonitor.recordRequest(Date.now() - startTime);

      return jsonWithCors({
        success: true,
        data: {
          conversationId: conversation.id,
          message: identityReply,
          language: activeLang,
          intent: intentName,
          relatedEvents: [],
          actions: [
            {
              type: "navigate",
              route: "/events",
              label: activeLang === "hi" ? "कार्यक्रम देखें" : "Explore Events",
            },
            {
              type: "navigate",
              route: "/map",
              label: activeLang === "hi" ? "नक्शा खोलें" : "Open Map",
            },
            {
              type: "navigate",
              route: "/homestays",
              label: activeLang === "hi" ? "होमस्टे देखें" : "View Homestays",
            },
          ],
        },
      });
    }

    // 12. Execute Backend Tools for Festival & CMS Data
    let relatedEvents: NormalizedEvent[] = [];
    let toolResultText = "";
    let referencedEventId: string | undefined;
    let referencedVenueId: string | undefined;
    let fallbackActions: Array<{ type: string; route?: string; venueId?: string; label: string }> = [];

    switch (intentName) {
      case "get_upcoming_events": {
        const events = await AITools.getUpcomingEvents(4);
        relatedEvents = events;
        toolResultText = `Official Maghey Sankranti Mela Concert Lineup & Major Highlights:\n` +
          events.map((e) => `• ${e.title} (${e.time} at ${e.venueName})`).join("\n") +
          `\n• 11th All India Chief Minister's Gold Cup Football Tournament (Jorethang Football Stadium)\n` +
          `• Sacred River Confluence Holy Dip & Maha Sandhya Aarati (Triveni Ghat)\n` +
          `• SARAS Mela, Bangey Bazar 2.0, Food & Cuisine Festival, and Floriculture Exhibition`;
        if (events[0]) {
          referencedEventId = events[0].id;
          referencedVenueId = events[0].venueId;
        }
        break;
      }

      case "search_events": {
        const queryTerm = intentParams.query || message;
        const events = await AITools.searchEvents({ query: queryTerm });

        if (events.length > 0) {
          relatedEvents = [events[0]];
          toolResultText = `Event Details for "${events[0].title}":\nDate: ${new Date(events[0].date).toLocaleDateString()}, ${events[0].time} at ${events[0].venueName}.\nDetails: ${events[0].description}`;
          referencedEventId = events[0].id;
          referencedVenueId = events[0].venueId;
        } else {
          // Cross-CMS Fallback: Check Blogs, News, and Homestays before declaring "no data"
          const [blogs, news, homestays] = await Promise.all([
            AITools.searchBlogs(queryTerm, 1),
            AITools.searchNews(queryTerm, 1),
            AITools.searchHomestays(queryTerm, 1),
          ]);

          if (blogs.length > 0) {
            toolResultText = `Found Festival Blog Article matching "${queryTerm}":\nTitle: "${blogs[0].title}"\nExcerpt: ${blogs[0].excerpt}\nAvailable at: /blogs`;
            fallbackActions.push({
              type: "navigate",
              route: "/blogs",
              label: activeLang === "hi" ? "ब्लॉग पढ़ें" : "Read Blog",
            });
          } else if (news.length > 0) {
            toolResultText = `Found Official Announcement matching "${queryTerm}":\nTitle: "${news[0].title}"\nDetails: ${news[0].content}\nAvailable at: /news`;
            fallbackActions.push({
              type: "navigate",
              route: "/news",
              label: activeLang === "hi" ? "समाचार देखें" : "View Notice",
            });
          } else if (homestays.length > 0) {
            toolResultText = `Found Accommodation matching "${queryTerm}":\nName: ${homestays[0].name} (${homestays[0].address})\nRooms: ${homestays[0].rooms}, Contact: ${homestays[0].contact}\nAvailable at: /homestays`;
            fallbackActions.push({
              type: "navigate",
              route: "/homestays",
              label: activeLang === "hi" ? "होमस्टे देखें" : "View Homestays",
            });
          } else {
            relatedEvents = [];
            toolResultText = `NO_DATA_FOUND: No events, announcements, articles, or stays found matching "${queryTerm}".`;
          }
        }
        break;
      }

      case "get_event_schedule": {
        const queryTerm = intentParams.query || message;
        const searched = await AITools.searchEvents({ query: queryTerm });
        if (searched.length > 0) {
          relatedEvents = [searched[0]];
          referencedEventId = searched[0].id;
          referencedVenueId = searched[0].venueId;
          toolResultText = `Schedule for "${searched[0].title}":\nDate: ${new Date(searched[0].date).toLocaleDateString()}, ${searched[0].time} at ${searched[0].venueName}.\nDetails: ${searched[0].description}`;
        } else {
          const events = await AITools.getEventSchedule();
          relatedEvents = [];
          toolResultText = `Official Maghey Sankranti Mela Schedule:\n${events
            .map((e) => `${new Date(e.date).toLocaleDateString()}: ${e.title} (${e.time}) at ${e.venueName}`)
            .join("\n")}`;
        }
        break;
      }

      case "get_venue_details":
      case "search_venues": {
        const venueId = intentParams.venueId || conversation.lastVenueId || "venue-main-stage";
        const venue = AITools.getVenueDetails(venueId);
        if (venue) {
          referencedVenueId = venue.id;
          toolResultText = `Venue Information:\nName: ${venue.name}\nAddress: ${venue.address}, ${venue.city}, ${venue.state}\nCoordinates: ${venue.latitude}, ${venue.longitude}\nDescription: ${venue.description}\nParking: ${venue.parkingInfo}\nAmenities: ${venue.amenities.join(", ")}`;
        } else {
          toolResultText = `Venue details not found for ID: ${venueId}`;
        }
        break;
      }

      case "get_directions_information": {
        const origin = intentParams.origin || "Siliguri";
        const venueId = intentParams.venueId || conversation.lastVenueId || "venue-main-stage";
        const directions = AITools.getDirectionsInformation(origin, venueId);
        toolResultText = `Directions from ${directions.origin} to ${directions.destination}:\nTotal Distance: ${directions.distanceKm} km (~${directions.estimatedDurationMin} minutes drive).\nKey Route Steps:\n${directions.steps.map((s: any, idx: number) => `${idx + 1}. ${s.instruction} (${s.distanceKm} km)`).join("\n")}`;
        break;
      }

      case "get_event_categories": {
        const categories = AITools.getEventCategories();
        toolResultText = `Festival Categories at Maghey Sankranti Mela:\n${categories.join(", ")}`;
        break;
      }

      default: {
        // Dynamic Unified CMS Check: check if user inquiry matches any event, blog, news, or stay
        const cmsResults = await AITools.searchAllCMS(message);
        if (cmsResults.events.length > 0) {
          relatedEvents = [cmsResults.events[0]];
          referencedEventId = cmsResults.events[0].id;
          referencedVenueId = cmsResults.events[0].venueId;
          toolResultText = `Event Details for "${cmsResults.events[0].title}":\nDate: ${new Date(cmsResults.events[0].date).toLocaleDateString()}, ${cmsResults.events[0].time} at ${cmsResults.events[0].venueName}.\nDetails: ${cmsResults.events[0].description}`;
        } else if (cmsResults.blogs.length > 0) {
          toolResultText = `Festival Blog Article: "${cmsResults.blogs[0].title}"\n${cmsResults.blogs[0].excerpt}\nAvailable at: /blogs`;
          fallbackActions.push({
            type: "navigate",
            route: "/blogs",
            label: activeLang === "hi" ? "ब्लॉग पढ़ें" : "Read Blog",
          });
        } else if (cmsResults.news.length > 0) {
          toolResultText = `Official Notice: "${cmsResults.news[0].title}"\n${cmsResults.news[0].content}\nAvailable at: /news`;
          fallbackActions.push({
            type: "navigate",
            route: "/news",
            label: activeLang === "hi" ? "सूचना देखें" : "View Notice",
          });
        } else if (cmsResults.homestays.length > 0) {
          toolResultText = `Accommodation: ${cmsResults.homestays[0].name} in ${cmsResults.homestays[0].address}. Contact: ${cmsResults.homestays[0].contact}.\nAvailable at: /homestays`;
          fallbackActions.push({
            type: "navigate",
            route: "/homestays",
            label: activeLang === "hi" ? "होमस्टे देखें" : "View Homestays",
          });
        } else {
          relatedEvents = [];
          toolResultText = `Maghey Sankranti Mela (Grand Cultural Festival at Jorethang Nayabazar, Sikkim):\n` +
            `• Headliner Concerts: Shaan, Purna Rai & Daju Bhai, War Tonight, 1974 AD, Laurey, CB Gurung, Girish & The Chronicles, Durghesh Thapa, John & The Locals.\n` +
            `• Spiritual Rituals: Sacred River Confluence (Triveni Ghat) Holy Dip & daily Maha Sandhya Aarati (5:00 PM - 6:00 PM).\n` +
            `• Sports: 11th All India Chief Minister's Gold Cup Football Tournament at Jorethang Stadium.\n` +
            `• Cultural & Shopping: SARAS National Rural Artisans Mela, Bangey Bazar 2.0 organic stalls, Agriculture & Floriculture Exhibition, Himalayan Ethnic Food Court.\n` +
            `• Homestays & Stays: Heritage homestays in Chakhung and central Jorethang hotels.`;
        }
      }
    }

    // 13. High Quality Polished Response Synthesizer
    let assistantReply = "";

    // If genuinely NO DATA was found anywhere in CMS
    if (toolResultText.startsWith("NO_DATA_FOUND")) {
      const queryClean = (intentParams.query || message).replace(/[*#]/g, "").trim();
      if (activeLang === "hi") {
        assistantReply =
          `हमारे आधिकारिक मेला डेटाबेस में "**${queryClean}**" से संबंधित कोई कार्यक्रम, समाचार या लेख नहीं मिला।\n\n` +
          `आप मेले से जुड़ी अन्य जानकारी निम्न प्रकार से देख सकते हैं:\n` +
          `• **कार्यक्रम सूची**: सभी मुख्य कॉन्सर्ट्स, खेलकूद और सांस्कृतिक प्रस्तुतियां देखने के लिए /events खोलें\n` +
          `• **इंटरैक्टिव मैप**: सभी 9 मंचों, स्टॉल्स और पार्किंग का नक्शा /map पर देखें\n` +
          `• **ताज़ा समाचार**: आधिकारिक घोषणाएं और सूचनाएं /news पर पढ़ें\n` +
          `• **सांस्कृतिक ब्लॉग्स**: सिक्किम की परंपराओं और इतिहास के लेख /blogs पर पढ़ें\n` +
          `• **होमस्टे व होटल**: ठहरने के लिए आवास सूची /homestays पर देखें`;
      } else {
        assistantReply =
          `No matching events, announcements, or articles were found for "**${queryClean}**" in our official festival database.\n\n` +
          `Here are helpful ways to explore the festival:\n` +
          `• **Festival Schedule**: Browse confirmed headliner concerts, sports, and cultural schedules at /events\n` +
          `• **Interactive Map**: View all 9 festival venues, stages, and parking zones at /map\n` +
          `• **News & Notices**: Check out official committee updates and announcements at /news\n` +
          `• **Cultural Blogs**: Read about Sikkim traditions and heritage at /blogs\n` +
          `• **Homestays & Stays**: Browse authentic local cottages and accommodations at /homestays`;
      }
    } else {
      // Indic Answer Synthesis via Sarvam AI with Ollama fallback
      const langInstructions: Record<"en" | "hi", string> = {
        en: "Respond in warm, natural, human conversational English as a welcoming festival concierge. Be concise, direct, helpful, and never cut off your answer.",
        hi: "कृपया सरल, स्पष्ट, आत्मीय और स्वाभाविक हिंदी में एक अच्छे स्थानीय मार्गदर्शक की तरह उत्तर दें। सीधे पूछे गए प्रश्न का सटीक उत्तर दें।",
      };

      const systemPrompt = `You are Maghe AI, the official festival concierge for Maghey Sankranti Mela in Jorethang, Sikkim.
${langInstructions[activeLang] || langInstructions.en}
PROFESSIONAL FORMATTING RULES:
- Structure your response professionally using clean headers, bold highlights (**Topic**), and organized bullet points (•).
- When describing events or artists, highlight essential details:
  • **Artist / Event**: [Name]
  • **Date & Time**: [Date and Time]
  • **Venue**: [Location / Stage]
  • **Highlights**: [Key details]
- When listing multiple performances, activities, or schedule highlights, use organized bullet points (•).
- STRICT PROHIBITION: Do NOT use ANY emojis, emoticons, or Unicode emoji characters anywhere in your response. Rely entirely on professional typography, headers, bold highlights, and clean bullet points.
- NEVER start with canned greetings, marketing slogans, or lines like "Welcome to Maghey Sankranti Mela".
- NEVER prepend festival overviews or history that the user did not ask for.
- NEVER say you don't have a map or tell users to search external websites for maps; an interactive map is always displayed directly in the app at /map.
- WEBSITE LAYOUT & NAVIGATION RULES:
  • The website navigation is situated in the FLOATING DOCK AT THE BOTTOM of the screen (centered on desktop) and the BOTTOM BAR (on mobile).
  • There is STRICTLY NO TOP NAVIGATION BAR. NEVER tell users to look at the top of the website for navigation or menus.
  • Bottom Floating Dock items: Home (/), Events (/events), Map (/map), About (/about), Homestays (/homestays), Gallery (/gallery), Blog (/blogs), News (/news), Contact (/contact).
  • Bottom-Left floating widget: Festival Theme Song music player.
  • Bottom-Right floating widget: Maghe AI assistant.
  • When explaining how to use the website or navigate, always direct users to the floating dock at the bottom of the screen.
- Remind users they can tap "Plot on Map" to locate stages on the interactive map (/map), or tap "View Event Details" to view full event pages.
- If the user asks about blogs, homestays, news, or webapp pages, mention that they can navigate directly via the attached action buttons.
- If the user says "bye", "goodbye", "धन्यवाद", "thank you", respond simply and warmly in one sentence.
- Respond STRICTLY in ${activeLang === "hi" ? "Hindi (हिंदी)" : "English"}. Do NOT use Nepali.
- Use only the verified festival facts provided. Keep the response concise, clear, and professional.
- Do NOT output XML, raw JSON, or thinking tags.`;

      const userPrompt = `User Question: "${message}"
Verified Festival Facts:
${toolResultText}`;

      // Primary: Sarvam AI Indic LLM (<1.2s response time)
      try {
        assistantReply = await sarvamClient.generate(userPrompt, systemPrompt, {
          temperature: 0.25,
          timeoutMs: 8000,
        });
        costMonitor.recordLLM(150, 120);
      } catch (sarvamErr: any) {
        console.warn("Sarvam chat failed or timed out, trying Ollama fallback:", sarvamErr.message);
        // Secondary: Ollama fallback with tight 4s timeout
        try {
          assistantReply = await ollamaClient.generate(userPrompt, systemPrompt, {
            temperature: 0.3,
            num_predict: 350,
            timeoutMs: 4000,
          });
          costMonitor.recordLLM(200, 150);
        } catch (ollamaErr: any) {
          console.warn("Ollama fallback unavailable, using factual template:", ollamaErr.message);
          // High quality factual synthesis from toolResultText
          assistantReply = toolResultText;
        }
      }
    }

    if (!assistantReply) {
      if (activeLang === "hi") {
        assistantReply = "माघे संक्रांति मेला जोरथांग नयाबाजार, सिक्किम में आयोजित होने वाला ऐतिहासिक सांस्कृतिक मेला है। आप किसी भी कार्यक्रम, कलाकार, होमस्टे या रास्ते के बारे में पूछ सकते हैं।";
      } else {
        assistantReply = "Maghey Sankranti Mela is Sikkim's grand cultural festival taking place in Jorethang Nayabazar. You can ask me about concerts, artists, homestays, or interactive navigation!";
      }
    }

    // Sanitize assistantReply to strictly strip any emoji characters and normalize broken asterisks
    assistantReply = assistantReply
      .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E0}-\u{1F1FF}\u{1FA70}-\u{1FAFF}]/gu, "")
      // Fix broken single leading asterisk before double: *Word** -> **Word**
      .replace(/(^|\n|\s)\*([A-Za-z0-9 &/\-_]+)\*\*/g, "$1**$2**")
      // Fix broken single trailing asterisk: **Word* -> **Word**
      .replace(/\*\*([A-Za-z0-9 &/\-_]+)\*(?!\*)/g, "$1**$2**")
      .trim();

    // 14. Update Conversation Memory
    conversationStore.addMessage(conversation.id, {
      role: "user",
      content: message,
    });

    conversationStore.addMessage(conversation.id, {
      role: "assistant",
      content: assistantReply,
      intent: intentName,
      relatedEvents,
      eventId: referencedEventId,
      venueId: referencedVenueId,
    });

    costMonitor.recordRequest(Date.now() - startTime);

    // 15. Build Action Pills
    const showMap =
      intentName === "get_directions_information" ||
      intentName === "get_venue_details" ||
      intentName === "search_venues" ||
      Boolean(referencedVenueId);
    const finalVenueId = referencedVenueId || (showMap ? "venue-main-stage" : undefined);

    const actions: Array<{ type: string; route?: string; venueId?: string; label: string }> = [...fallbackActions];

    if (referencedEventId) {
      actions.push({
        type: "navigate",
        route: `/events/${referencedEventId}`,
        label: activeLang === "hi" ? "कार्यक्रम विवरण देखें" : "View Event Details",
      });
    }

    if (finalVenueId) {
      const venueLabel = activeLang === "hi" ? "नक्शे पर देखें (Plot on Map)" : "Plot on Map";
      actions.push({
        type: "view_venue",
        venueId: finalVenueId,
        route: `/map?venue=${finalVenueId}`,
        label: venueLabel,
      });
      actions.push({
        type: "navigate",
        route: "/map",
        label: activeLang === "hi" ? "पूरा नक्शा खोलें" : "Explore Map",
      });
    }

    if (intentName === "get_directions_information") {
      actions.push({
        type: "navigate",
        route: `/map?venue=${finalVenueId || "venue-main-stage"}`,
        label: activeLang === "hi" ? "लाइव दिशा-निर्देश" : "Live Route Map",
      });
    }

    if (toolResultText.startsWith("NO_DATA_FOUND")) {
      actions.push(
        {
          type: "navigate",
          route: "/events",
          label: activeLang === "hi" ? "सभी कार्यक्रम देखें" : "Browse All Events",
        },
        {
          type: "navigate",
          route: "/map",
          label: activeLang === "hi" ? "नक्शा खोलें" : "Open Map",
        },
        {
          type: "navigate",
          route: "/news",
          label: activeLang === "hi" ? "ताज़ा समाचार" : "Latest News",
        },
        {
          type: "navigate",
          route: "/blogs",
          label: activeLang === "hi" ? "मेला ब्लॉग्स" : "Festival Blogs",
        }
      );
    } else if (actions.length === 0 && intentName !== "identity_faq") {
      actions.push({
        type: "navigate",
        route: "/events",
        label: activeLang === "hi" ? "कार्यक्रम देखें" : "Explore Events",
      });
      actions.push({
        type: "navigate",
        route: "/map",
        label: activeLang === "hi" ? "नक्शा खोलें" : "Open Map",
      });
    }

    return jsonWithCors({
      success: true,
      data: {
        conversationId: conversation.id,
        message: assistantReply,
        language: activeLang,
        intent: intentName,
        relatedEvents,
        actions,
        showMap,
        venueId: finalVenueId,
        origin: intentParams.origin,
      },
    });
  } catch (error: any) {
    console.error("Assistant chat error:", error);
    costMonitor.recordError("Assistant Chat", error.message);
    return jsonWithCors(
      {
        success: false,
        error: error.message || "Failed to process chat request",
      },
      { status: 500 }
    );
  }
}
