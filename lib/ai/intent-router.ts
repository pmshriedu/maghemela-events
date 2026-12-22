export interface RoutedIntent {
  intent: string;
  params: Record<string, any>;
  confidence: number;
}

export type DetectedStyle = "en" | "hi" | "hinglish";

const HINGLISH_REGEX = /\b(kya|kab|kaha|kahan|kaun|kaunsa|kaunse|kaunsi|kaise|kitna|kitne|kyu|kyun|hai|hain|hoga|hogi|aaj|kal|parso|batao|bataiye|batana|dikhao|dikhaiye|sunao|chahiye|milega|milegi|milta|mele|mein|rukne|theharne|khana|khane|jaana|jana|pahuche|rasta|raasta|nahi|nhi|kuch|bhai|yaar|shukriya|dhanyawad|namaste|namaskar|theek|accha|achha|badhiya|alvida|kidhar|kisko|ruko|suno|sunno|sunie|chup|thodi|zara|ek|phir|dobara|pichle|purane|beete|maaf|kijiye|awaz|aawaz|haan|hanji|karo|bolo)\b/i;

export function detectLanguageStyle(
  text: string,
  langHint?: string
): { ttsLang: "en" | "hi"; style: DetectedStyle } {
  // 1. Devanagari script -> native Hindi
  if (/[\u0900-\u097F]/.test(text)) {
    return { ttsLang: "hi", style: "hi" };
  }

  // 2. Romanized Hindi / Hinglish markers -> respond via Hindi Sanchita voice naturally
  if (HINGLISH_REGEX.test(text)) {
    return { ttsLang: "hi", style: "hinglish" };
  }

  // 3. Respect explicit STT hint only when text has no clear script/Hinglish clues
  if (langHint === "hi") {
    return { ttsLang: "hi", style: "hi" };
  }

  return { ttsLang: "en", style: "en" };
}

export function detectLanguage(text: string, langHint?: string): "en" | "hi" {
  return detectLanguageStyle(text, langHint).ttsLang;
}

export const APP_NAVIGATION_RESPONSES: Record<
  string,
  {
    route: string;
    labels: Record<"en" | "hi", string>;
    messages: Record<"en" | "hi", string>;
  }
> = {
  app_events: {
    route: "/events",
    labels: {
      en: "Browse All Events",
      hi: "सभी कार्यक्रम देखें",
    },
    messages: {
      en: "Explore the complete festival event schedule, search by title, and filter by categories (Music, Cultural, Sports, Spiritual, Adventure, Commerce, Culinary).",
      hi: "आप मेले की पूरी समय-सारणी देख सकते हैं, नाम से खोज सकते हैं और संगीत, खेलकूद, आध्यात्मिक व सांस्कृतिक श्रेणियों में फ़िल्टर कर सकते हैं।",
    },
  },
  app_profile: {
    route: "/events",
    labels: {
      en: "View Events",
      hi: "कार्यक्रम देखें",
    },
    messages: {
      en: "Explore all festival events, cultural schedules, and artist performances below.",
      hi: "आप नीचे सभी मेला कार्यक्रम, सांस्कृतिक प्रस्तुतियां और कलाकारों के समय देख सकते हैं।",
    },
  },
  app_map: {
    route: "/map",
    labels: {
      en: "Explore Stages & Map",
      hi: "मंच और नक्शा देखें",
    },
    messages: {
      en: "Explore the interactive festival map of Jorethang with stages, parking zones, and river ghats. You can also tap 'My Location' to calculate live distance from where you are.",
      hi: "आप जोरथांग मेला मैदान, मुख्य सांस्कृतिक मंच, पार्किंग और त्रिवेणी संगम का इंटरैक्टिव नक्शा देख सकते हैं। अपनी लाइव दूरी जानने के लिए 'मेरी लोकेशन' पर टैप करें।",
    },
  },
  app_explore: {
    route: "/events",
    labels: {
      en: "Explore Events",
      hi: "सभी कार्यक्रम देखें",
    },
    messages: {
      en: "Explore all concerts, cultural dances, football matches, and exhibitions across the festival days.",
      hi: "मेले के सभी कॉन्सर्ट, सांस्कृतिक कार्यक्रम, खेलकूद और प्रदर्शनियों की सूची देखें।",
    },
  },
  app_saved: {
    route: "/events",
    labels: {
      en: "Festival Schedule",
      hi: "मेला समय-सारणी",
    },
    messages: {
      en: "View the official festival schedule, artist lineups, and venue details.",
      hi: "माघे संक्रांति मेले की आधिकारिक समय-सारणी और कलाकार लाइनअप यहाँ देखें।",
    },
  },
  app_language: {
    route: "/",
    labels: {
      en: "English & Hindi",
      hi: "अंग्रेजी और हिंदी",
    },
    messages: {
      en: "Maghe AI supports English and Hindi (हिंदी). You can speak or type in either language using the language toggle in the top-right corner of the chat window.",
      hi: "माघे एआई अंग्रेजी और हिंदी दोनों भाषाओं में सहायता प्रदान करता है। आप चैट विंडो के ऊपर दाईं ओर दिए गए टॉगल से भाषा बदल सकते हैं।",
    },
  },
  app_about: {
    route: "/about",
    labels: {
      en: "About Festival & Legacy",
      hi: "मेले का इतिहास व जानकारी",
    },
    messages: {
      en: "Maghey Sankranti Mela in Jorethang Nayabazar, Sikkim is a grand 72-year cultural legacy celebrating the sacred confluence of the Rangeet and Rammam rivers since 1955.",
      hi: "जोरथांग नयाबाजार, सिक्किम में आयोजित होने वाला माघे संक्रांति मेला 1955 से चली आ रही 72 वर्षों की ऐतिहासिक सांस्कृतिक परंपरा है, जो रंगीत और रम्माम नदियों के संगम पर मनाई जाती है।",
    },
  },
  app_gallery: {
    route: "/gallery",
    labels: {
      en: "Open Festival Gallery",
      hi: "फोटो गैलरी खोलें",
    },
    messages: {
      en: "Check out high-resolution festival photos, concert memories, holy dip rituals, and cultural highlights in the Gallery.",
      hi: "मेले के खूबसूरत पलों, कॉन्सर्ट, त्रिवेणी संगम स्नान और सांस्कृतिक झलक की तस्वीरें देखने के लिए गैलरी खोलें।",
    },
  },
  app_navigation_guide: {
    route: "/",
    labels: {
      en: "Website Navigation Guide",
      hi: "वेबसाइट नेविगेशन गाइड",
    },
    messages: {
      en: "You can easily navigate this website using the floating navigation dock located at the bottom of the screen (on desktop) or the bottom navigation bar (on mobile). There is no top navigation bar.\\n\\nHere is what you will find in the bottom navigation dock:\\n• Home (/): Today's festival highlights, countdown, video reels, and announcements\\n• Events (/events): Complete event calendar, concerts, sports, and category filters with search\\n• Map (/map): Interactive festival grounds map with 9 stages, parking zones, and live GPS distance\\n• About (/about): 72-year legacy (1955-2027) of Maghey Sankranti Mela at Triveni confluence\\n• Homestays (/homestays): Heritage homestays and hotels in Chakhung and Jorethang with direct contacts\\n• Gallery (/gallery): High-resolution photos of concerts, cultural dances, and river rituals\\n• Blog (/blogs): Cultural stories, traditional arts, and articles on Sikkim heritage\\n• News (/news): Official committee announcements, press releases, and safety advisories\\n• Contact (/contact): Committee helpline numbers, address, and inquiry form\\n\\nAdditional Bottom Controls:\\n• Bottom-Left: Official Festival Theme Song music player\\n• Bottom-Right: Maghe AI assistant button for chat & Live Voice Call",
      hi: "इस वेबसाइट को आप स्क्रीन के निचले हिस्से में मौजूद फ्लोटिंग नेविगेशन डॉक (डेस्कटॉप पर) या बॉटम नेविगेशन बार (मोबाइल पर) से आसानी से इस्तेमाल कर सकते हैं। वेबसाइट पर ऊपर कोई नेविगेशन बार नहीं है।\\n\\nनिचले नेविगेशन डॉक में उपलब्ध मुख्य अनुभाग:\\n• होम (/): आज के मुख्य आकर्षण, काउंटडाउन, वीडियो रील्स और घोषणाएं\\n• कार्यक्रम (/events): पूरा मेला शेड्यूल, कॉन्सर्ट्स, खेलकूद, खोज और श्रेणी फ़िल्टर\\n• नक्शा (/map): 9 मुख्य मंचों, पार्किंग और लाइव GPS दूरी का इंटरैक्टिव नक्शा\\n• परिचय (/about): 1955 से त्रिवेणी संगम पर चले आ रहे 72 वर्षों का समृद्ध इतिहास\\n• होमस्टे (/homestays): चखुंग और जोरथांग के पारंपरिक होमस्टे, होटल और बुकिंग संपर्क\\n• गैलरी (/gallery): कॉन्सर्ट्स, सांस्कृतिक नृत्य और पवित्र स्नान की खूबसूरत तस्वीरें\\n• ब्लॉग (/blogs): सिक्किम की संस्कृति, कला और विरासत से जुड़े लेख\\n• समाचार (/news): मेला समिति की आधिकारिक प्रेस विज्ञप्ति और सुरक्षा सूचनाएं\\n• संपर्क (/contact): मेला समिति के हेल्पलाइन नंबर, पता और पूछताछ फॉर्म\\n\\nनिचले हिस्से के अन्य फीचर्स:\\n• निचला-बायां कोना: मेला थीम सॉन्ग का फ्लोटिंग म्यूजिक प्लेयर\\n• निचला-दायां कोना: माघे एआई असिस्टेंट बटन (टेक्स्ट चैट व लाइव वॉइस कॉल के लिए)",
    },
  },
  app_history: {
    route: "/about",
    labels: {
      en: "Festival Legacy (1955-2027)",
      hi: "मेले का 72 वर्षों का इतिहास",
    },
    messages: {
      en: "Maghey Sankranti Mela in Jorethang began in 1955 at the sacred confluence of the Rangeet and Rammam rivers and celebrates 72 years of cultural heritage.",
      hi: "जोरथांग माघे संक्रांति मेले की शुरुआत 1955 में रंगीत और रम्माम नदियों के पवित्र संगम से हुई थी और यह 72 वर्षों का समृद्ध सांस्कृतिक इतिहास समेटे हुए है।",
    },
  },
  app_home: {
    route: "/",
    labels: {
      en: "Go to Home",
      hi: "होम पेज",
    },
    messages: {
      en: "Tap below to return to the Home page with today's highlights, countdown, flyer gallery, and announcements.",
      hi: "आज के मुख्य आकर्षण, काउंटडाउन, वीडियो रील्स और घोषणाओं के लिए होम पेज पर जाने के लिए नीचे टैप करें।",
    },
  },
  app_blogs: {
    route: "/blogs",
    labels: {
      en: "Read Festival Blogs",
      hi: "मेला ब्लॉग्स पढ़ें",
    },
    messages: {
      en: "Read stories, cultural articles, traditional arts, and Sikkim heritage on the Blogs page. Tap below to explore all published articles.",
      hi: "सिक्किम की पारंपरिक कलाओं, संस्कृति और माघे संक्रांति के इतिहास पर लिखे गए लेख पढ़ने के लिए ब्लॉग पेज पर जाएं।",
    },
  },
  app_news: {
    route: "/news",
    labels: {
      en: "Latest News & Notices",
      hi: "ताज़ा समाचार व सूचनाएं",
    },
    messages: {
      en: "Stay up to date with official committee announcements, press releases, safety advisories, and schedule updates on the News page.",
      hi: "मेला आयोजन समिति की आधिकारिक घोषणाएं, प्रेस विज्ञप्ति और सुरक्षा दिशानिर्देश देखने के लिए समाचार पेज पर जाएं।",
    },
  },
  app_homestays: {
    route: "/homestays",
    labels: {
      en: "Explore Homestays & Stays",
      hi: "होमस्टे और होटल देखें",
    },
    messages: {
      en: "Looking for a place to stay? Explore authentic heritage homestays, cottages, and hotels in Chakhung and Jorethang with direct contact numbers and room details.",
      hi: "मेले के दौरान ठहरने के लिए चखुंग और जोरथांग के पारंपरिक होमस्टे, कॉटेज और होटलों की सूची व बुकिंग संपर्क नंबर देखने के लिए नीचे टैप करें।",
    },
  },
  app_contact: {
    route: "/contact",
    labels: {
      en: "Contact Committee",
      hi: "संपर्क करें",
    },
    messages: {
      en: "Reach the Maghey Sankranti Mela Celebration Committee (Jorethang Nayabazar, Sikkim) directly:\n• **Festival & Emergency Helpline:** +91 6296 796 429 (Police: 100 · Ambulance: 108 · Tourist: 1363)\n• **Email:** contact@magheymela.in",
      hi: "माघे संक्रांति मेला आयोजन समिति, जोरथांग नयाबाजार से सीधे संपर्क करें:\n• **मेला व आपातकालीन हेल्पलाइन:** +91 6296 796 429 (पुलिस: 100 · एम्बुलेंस: 108 · टूरिस्ट: 1363)\n• **ईमेल:** contact@magheymela.in",
    },
  },
  app_theme_music: {
    route: "/",
    labels: {
      en: "Listen to Theme Song",
      hi: "मेला थीम सॉन्ग सुनें",
    },
    messages: {
      en: "The official Maghey Sankranti Mela Theme Song can be played directly from the floating music player at the bottom-left of the Home page. You can play, pause, or download the track!",
      hi: "माघे संक्रांति मेले का आधिकारिक थीम सॉन्ग होम पेज के निचले बाएं कोने में दिए गए फ्लोटिंग म्यूजिक प्लेयर से सुना और डाउनलोड किया जा सकता है!",
    },
  },
  app_theme_style: {
    route: "/",
    labels: {
      en: "Cultural Theme Design",
      hi: "सांस्कृतिक थीम व डिज़ाइन",
    },
    messages: {
      en: "The webapp features a Sikkim Cultural Heritage theme inspired by warm terracotta (#EA580C), amber gold (#F59E0B), and deep Himalayan teal, with adaptive light/dark mode support.",
      hi: "यह वेबऐप सिक्किम की समृद्ध विरासत को दर्शाने वाले टेराकोटा और सुनहरे अंबर रंगों में डिज़ाइन किया गया है, जो लाइट और डार्क दोनों मोड में अनुकूलित है।",
    },
  },
  app_admin: {
    route: "/admin/login",
    labels: {
      en: "Admin CMS Login",
      hi: "एडमिन लॉगिन",
    },
    messages: {
      en: "Festival administrators and committee members can log in to the CMS dashboard to manage events, publish news, write blogs, and review visitor inquiries.",
      hi: "मेला समिति के सदस्य और व्यवस्थापक नए कार्यक्रम, समाचार व ब्लॉग पोस्ट जोड़ने के लिए एडमिन पोर्टल में लॉगिन कर सकते हैं।",
    },
  },
};

export function matchDeterministicIntent(query: string): RoutedIntent | null {
  const qRaw = query.toLowerCase().trim();
  const q = qRaw.replace(/^[.,!?।;:'"\s]+|[.,!?।;:'"\s]+$/g, "");
  const qWords = q.replace(/[.,!?।;:'"]+/g, " ").replace(/\s+/g, " ").trim();

  // 0. Polite Small Talk, Voice Fillers & Call Controls - handle before anything else
  if (
    /^(wait|wait a second|wait a sec|wait a moment|wait a min|wait a minute|hold on|hang on|just a sec|just a second|one sec|one second|one minute|ruko|ruk jao|ek second|ek min|ek minute|zara ruko|thodi der|रुको|रुकिए|ठहरो|एक सेकंड|एक मिनट|जरा रुको)(\s+(wait|please|pls|na|yaar|bhai|ji|ruko|रुको))*$/i.test(qWords) ||
    /\b(wait wait|ruko ruko|रुको रुको|hold on please)\b/i.test(qWords)
  ) {
    return { intent: "call_control_wait", params: {}, confidence: 0.99 };
  }

  if (
    /^(stop|stop talking|pause|quiet|be quiet|shut up|chup|bas|bas karo|band karo|mat bolo|ruk jao|रुको मत|चुप|बस|बस करो|बंद करो|मत बोलो)(\s+(please|pls|na|ab|अभी))*$/i.test(qWords)
  ) {
    return { intent: "call_control_stop", params: {}, confidence: 0.99 };
  }

  if (
    /\b(voice call|live call|audio call|call feature|call you|voice mode)\b/i.test(qWords) ||
    q.includes("वॉइस कॉल") ||
    q.includes("लाइव कॉल") ||
    q.includes("कॉल कैसे")
  ) {
    return { intent: "voice_call_help", params: {}, confidence: 0.98 };
  }

  if (
    /^(repeat|repeat that|say again|say that again|come again|what did you say|pardon|didn't hear|didnt catch|phir se|fir se|phir se bolo|dobara bolo|dobara batao|kya bola|समझ नहीं आया|फिर से बोलो|दोबारा बोलो)$/i.test(qWords)
  ) {
    return { intent: "call_control_repeat", params: {}, confidence: 0.99 };
  }

  if (
    /^(thank|thanks|thank you|thx|shukriya|dhanyawad|bahut shukriya|bahut dhanyawad|धन्यवाद|शुक्रिया)(\s+you|\s+so much|\s+a lot|\s+bhai|\s+yaar|\s+ji)?$/i.test(q)
  ) {
    return { intent: "small_talk_thanks", params: {}, confidence: 0.99 };
  }
  if (
    /^(bye|goodbye|good bye|see you|alvida|ok bye|chalta hu|बाय|अलविदा|good night|goodnight|shubh ratri|शुभ रात्रि)$/i.test(q)
  ) {
    return { intent: "small_talk_bye", params: {}, confidence: 0.99 };
  }

  // 0.5 Language Capabilities & Explicit Language Switching ("hindi me baat karo", "talk in english", "can you speak hindi or english?")
  const asksLanguageOptions =
    /\b(which language|what language|how many language|languages do you|language do you|kaunsi bhasha|kaun si bhasha|hindi or english|english or hindi|hindi ya english|english ya hindi|hindi and english)\b/i.test(qWords) ||
    /can you (speak|talk|understand|reply).*\b(hindi|english|nepali)\b.*\bor\b/i.test(qWords) ||
    /\b(do you speak|do you know|can you speak|can you talk)\s+(nepali|bengali|marathi|tamil|telugu|french|spanish|nepali language)\b/i.test(qWords) ||
    q.includes("कौन सी भाषा") ||
    q.includes("कौन-कौन सी भाषा") ||
    q.includes("हिंदी या अंग्रेजी") ||
    q.includes("हिंदी या इंग्लिश");

  if (asksLanguageOptions) {
    return { intent: "language_capabilities", params: {}, confidence: 0.98 };
  }

  const wantsHindiSwitch =
    (/\b(hindi|hinglish)\b/i.test(qWords) || q.includes("हिंदी") || q.includes("हिन्दी")) &&
    (/\b(talk|speak|reply|answer|explain|tell|say|same|chat|respond|switch|change|convert|translate|use|baat|bol|bolo|bolna|boli|boliye|bolti|bolte|sakti|sakte|aati|aata|batao|bataiye|samjhao|karo|kare|mein|me|please|pls|only|now|prefer|can you|do you)\b/i.test(qWords) ||
      /^(hindi|hinglish|हिंदी|हिन्दी|in hindi|hindi please|in hinglish)$/i.test(qWords) ||
      q.includes("में बात") ||
      q.includes("में बोल") ||
      q.includes("में बता") ||
      q.includes("में समझा"));

  if (wantsHindiSwitch) {
    return {
      intent: "switch_language",
      params: {
        targetLang: "hi",
        targetStyle: qWords.includes("hinglish") ? "hinglish" : "hi",
        repeatPrevious: /\b(same|this|that|translate|explain|repeat|batao|samjhao|बताओ|समझाओ)\b/i.test(qWords),
      },
      confidence: 0.99,
    };
  }

  const wantsEnglishSwitch =
    (/\b(english)\b/i.test(qWords) || q.includes("अंग्रेजी") || q.includes("इंग्लिश")) &&
    (/\b(talk|speak|reply|answer|explain|tell|say|same|chat|respond|switch|change|convert|translate|use|baat|bol|bolo|bolna|boli|boliye|bolti|bolte|sakti|sakte|aati|aata|batao|bataiye|samjhao|karo|kare|mein|me|please|pls|only|now|back to|can you)\b/i.test(qWords) ||
      /^(english|in english|english please|अंग्रेजी|इंग्लिश)$/i.test(qWords) ||
      q.includes("में बात") ||
      q.includes("में बोल") ||
      q.includes("में बता"));

  if (wantsEnglishSwitch) {
    return {
      intent: "switch_language",
      params: {
        targetLang: "en",
        targetStyle: "en",
        repeatPrevious: /\b(same|this|that|translate|explain|repeat|batao|samjhao|बताओ|समझाओ)\b/i.test(qWords),
      },
      confidence: 0.99,
    };
  }

  // 1. Specific Artists & Headliners / Major Festival Activities (Highest Priority)
  const artists: Array<{ name: string; keys: string[]; regex?: RegExp }> = [
    { name: "Shaan", keys: ["shaan", "शान"], regex: /\bsha?an\b/i },
    { name: "Purna Rai", keys: ["purna rai", "daju bhai", "पूर्ण राई", "पूर्ण"] },
    { name: "1974 AD", keys: ["1974", "1974 ad", "उन्नीस सय चौहत्तर", "१९७४"] },
    { name: "Laurey", keys: ["laurey", "लाउरे"], regex: /\blaurey?\b/i },
    { name: "Girish", keys: ["girish", "chronicles", "गिरीश", "गिरिश"] },
    { name: "War Tonight", keys: ["war tonight", "वार टुनाइट"] },
    { name: "John & The Locals", keys: ["john and the locals", "john & the locals", "locals", "जोन"], regex: /\bjohn\b/i },
    { name: "CB Gurung", keys: ["cb gurung", "सी बी गुरुङ", "सीबी गुरुङ", "गुरुङ", "gurung"] },
    { name: "Durghesh Thapa", keys: ["durgesh", "durghesh", "दुर्गेश"] },
    { name: "Gold Cup", keys: ["football", "gold cup", "फुटबल", "गोल्ड कप"] },
    { name: "Sandhya Aarati", keys: ["sandhya aarati", "sandhya aarti", "आरती", "सन्ध्या आरती", "संध्या आरती", "aarati", "aarti"] },
    { name: "SARAS Mela", keys: ["saras mela", "saras", "सरस मेला", "सरस"] },
    { name: "Bangey Bazar", keys: ["bangey bazar", "bangey", "बंगेय बाजार", "बंगेय"] },
    { name: "Floriculture", keys: ["floriculture", "agriculture", "फूल प्रदर्शनी", "फूल", "कृषि", "flower show", "flower"] },
    { name: "Food & Cuisine", keys: ["food festival", "cuisine festival", "खाद्य महोत्सव", "खाद्य", "खाना", "food court", "food stall", "food stalls", "sel roti", "khana"] },
    { name: "Adventure", keys: ["adventure", "rafting", "र्याफ्टिङ", "ऱ्याफ्टिङ"] },
  ];

  for (const a of artists) {
    if (a.keys.some((k) => q.includes(k)) || (a.regex && a.regex.test(q))) {
      return {
        intent: "search_events",
        params: { query: a.name },
        confidence: 0.99,
      };
    }
  }

  // 2. Today's Events / Concerts (English, Hindi & Hinglish)
  const hasToday =
    /\btoday\b|\btoday's\b|\btodays\b|\btonight\b|\bhappening now\b|\baaj\b/i.test(q) ||
    q.includes("आज") ||
    q.includes("आजको");
  const isEventWord =
    q.includes("event") ||
    q.includes("concert") ||
    q.includes("schedule") ||
    q.includes("show") ||
    q.includes("happening") ||
    q.includes("artist") ||
    q.includes("lineup") ||
    q.includes("performer") ||
    q.includes("singer") ||
    q.includes("headliner") ||
    q.includes("programme") ||
    q.includes("program") ||
    /\bkya\b|\bkaunsa\b|\bkaunse\b|\bkoi\b/i.test(q) ||
    q.includes("कार्यक्रम") ||
    q.includes("कॉन्सर्ट") ||
    q.includes("कलाकार") ||
    q.includes("क्या है");

  if (hasToday && (isEventWord || /^(today|aaj|आज)$/i.test(q))) {
    return {
      intent: "today_events",
      params: { query: q },
      confidence: 0.99,
    };
  }

  // 3. Past Events / Previous Lineup / Event Counts
  const hasPast =
    /\b(past|passed|previous|concluded|finished|completed|expired|earlier|before|yesterday)\b/i.test(q) ||
    q.includes("already happened") ||
    q.includes("last year") ||
    q.includes("last mela") ||
    q.includes("last event") ||
    q.includes("old event") ||
    q.includes("january 2026") ||
    (/\bjanuary\b/i.test(q) && isEventWord) ||
    /\b2026\b.*\b(event|concert|show|mela)\b|\b(event|concert|show|mela)\b.*\b2026\b/i.test(q) ||
    /\b(performed|happened)\b/i.test(q) ||
    /\bpichle\b|\bpichla\b|\bpehle\b|\bbeete\b|\bpurane\b|\bpurana\b|\bhua tha\b|\bhuye the\b|\bho chuka\b|\bho gaya\b|\baaya tha\b|\baaye the\b/i.test(q) ||
    q.includes("बीते") ||
    q.includes("पुराने") ||
    q.includes("पिछले") ||
    q.includes("सम्पन्न") ||
    q.includes("हुआ था") ||
    q.includes("हो चुका") ||
    q.includes("आए थे") ||
    q.includes("हिजो");

  if (
    hasPast &&
    (isEventWord ||
      /\b(past|passed|concluded|finished|completed|previous|old|2026|january|pichle|purane|beete)\b/i.test(q) ||
      q.includes("बीते") ||
      q.includes("पुराने") ||
      q.includes("पिछले"))
  ) {
    return {
      intent: "past_events",
      params: { query: q },
      confidence: 0.99,
    };
  }

  // 3.1 Explicit Event Count / Inventory Queries (Exclude duration questions like "how many days")
  if (
    !/\b(days|day|din)\b/i.test(q) &&
    !q.includes("दिन") &&
    (/\b(how many|total|count|number of)\b/i.test(q) || /\b(kitne|kitni)\b/i.test(q) || q.includes("कितने") || q.includes("कुल")) &&
    (isEventWord || q.includes("festival") || q.includes("mela") || q.includes("इवेंट") || q.includes("कार्यक्रम"))
  ) {
    return {
      intent: "event_counts",
      params: { query: q },
      confidence: 0.98,
    };
  }

  // 3.5. How to Use Website / App Navigation Guide
  if (
    q.includes("how can i use this website") ||
    q.includes("how to use this website") ||
    q.includes("how do i use this website") ||
    q.includes("how does this website work") ||
    q.includes("how does this site work") ||
    q.includes("how to use this site") ||
    q.includes("how can i navigate") ||
    q.includes("how to navigate") ||
    q.includes("how do i navigate") ||
    q.includes("navigation guide") ||
    q.includes("website guide") ||
    q.includes("how to use webapp") ||
    q.includes("how to use the app") ||
    q.includes("how to use this app") ||
    q.includes("where is navigation") ||
    q.includes("where is the menu") ||
    q.includes("where are the menus") ||
    q.includes("website navigation") ||
    q.includes("app navigation") ||
    q.includes("website kaise") ||
    q.includes("app kaise") ||
    q.includes("kaise use kare") ||
    q.includes("kaise chalaye") ||
    q.includes("यह वेबसाइट कैसे इस्तेमाल करें") ||
    q.includes("वेबसाइट कैसे चलाएं") ||
    q.includes("वेबसाइट का उपयोग कैसे करें") ||
    q.includes("वेबसाइट कैसे काम करती है") ||
    q.includes("नेविगेशन कहां है") ||
    q.includes("नेविगेशन") ||
    q.includes("वेबसाइट गाइड")
  ) {
    return {
      intent: "app_navigation_guide",
      params: {},
      confidence: 0.99,
    };
  }

  // 4. Map & Directions / Plot on Map Inquiries
  const isMapOrPlotQuery =
    /\b(map|maps|plot|naksha)\b/i.test(q) ||
    q.includes("नक्शा") ||
    q.includes("नक्सा") ||
    q.includes("म्याप") ||
    q.includes("प्लॉट") ||
    q.includes("प्लाट");

  if (isMapOrPlotQuery) {
    let venueId = "venue-main-stage";
    if (
      q.includes("football") ||
      q.includes("stadium") ||
      q.includes("gold cup") ||
      q.includes("फुटबॉल") ||
      q.includes("स्टेडियम")
    ) {
      venueId = "venue-football-stadium";
    } else if (
      q.includes("triveni") ||
      q.includes("tribeni") ||
      q.includes("river") ||
      q.includes("sangam") ||
      q.includes("aarati") ||
      q.includes("aarti") ||
      q.includes("snan") ||
      q.includes("dip") ||
      q.includes("घाट") ||
      q.includes("त्रिवेणी") ||
      q.includes("संगम") ||
      q.includes("आरती")
    ) {
      venueId = "venue-river-confluence";
    } else if (
      q.includes("agri") ||
      q.includes("flower") ||
      q.includes("orchid") ||
      q.includes("floriculture") ||
      q.includes("फूल") ||
      q.includes("कृषि")
    ) {
      venueId = "venue-agri-pavilion";
    } else if (
      q.includes("saras") ||
      q.includes("shg") ||
      q.includes("craft") ||
      q.includes("सरस") ||
      q.includes("हस्तशिल्प")
    ) {
      venueId = "venue-saras-mela";
    } else if (
      q.includes("bangey") ||
      q.includes("bazar") ||
      q.includes("bazaar") ||
      q.includes("market") ||
      q.includes("बंगेय") ||
      q.includes("बाजार")
    ) {
      venueId = "venue-bangey-bazar";
    } else if (
      q.includes("food") ||
      q.includes("cuisine") ||
      q.includes("khana") ||
      q.includes("खाद्य") ||
      q.includes("खाना") ||
      q.includes("व्यंजन")
    ) {
      venueId = "venue-food-court";
    } else if (
      q.includes("adventure") ||
      q.includes("rafting") ||
      q.includes("र्याफ्टिङ") ||
      q.includes("ऱ्याफ्टिङ")
    ) {
      venueId = "venue-adventure-zone";
    } else if (
      q.includes("stage") ||
      q.includes("cultural") ||
      q.includes("main") ||
      q.includes("मंच") ||
      q.includes("मुख्य")
    ) {
      venueId = "venue-main-stage";
    }

    return {
      intent: "app_map",
      params: { venueId },
      confidence: 0.99,
    };
  }

  // 5. User Location, GPS & Distance Inquiries (Defer "reach / directions / airport / train" to section 18)
  if (
    !/\b(reach|directions|route|airport|flight|train|railway|njp|bagdogra|pakyong|taxi|bus)\b/i.test(q) &&
    (q.includes("where am i") ||
      q.includes("my location") ||
    q.includes("my map location") ||
    q.includes("my current location") ||
    q.includes("current location") ||
    q.includes("my gps") ||
    q.includes("gps location") ||
    q.includes("how far am i") ||
    q.includes("how far is the event") ||
    q.includes("how far is mela") ||
    q.includes("how far is jorethang") ||
    q.includes("distance from me") ||
    q.includes("distance to event") ||
    q.includes("how far from my location") ||
    q.includes("meri location") ||
    q.includes("main kaha hu") ||
    q.includes("mai kaha hu") ||
    q.includes("kitni door") ||
    q.includes("kitna dur") ||
    q.includes("मेरी लोकेशन") ||
    q.includes("मेरी जगह") ||
    q.includes("मेरी स्थिति") ||
    q.includes("मैं कहाँ हूँ") ||
    q.includes("मैं कितनी दूर हूँ") ||
    q.includes("मेला कितनी दूर है") ||
    q.includes("मुझसे मेला कितना दूर है") ||
    q.includes("नक्शे में मेरी लोकेशन") ||
    q === "gps" ||
    q === "जीपीएस" ||
    q === "location")
  ) {
    return {
      intent: "user_location_distance",
      params: {},
      confidence: 0.99,
    };
  }

  // 6. Theme Song / Music Player
  if (
    q.includes("theme song") ||
    q.includes("festival song") ||
    q.includes("play song") ||
    q.includes("play music") ||
    q.includes("music player") ||
    q.includes("mela song") ||
    q.includes("audio player") ||
    /\b(gana|gaana|geet)\b/i.test(q) ||
    q.includes("थीम सॉन्ग") ||
    q.includes("मेला गीत") ||
    q.includes("गाना") ||
    q.includes("गीत बजाओ") ||
    q.includes("म्यूजिक प्लेयर")
  ) {
    return { intent: "app_theme_music", params: {}, confidence: 0.98 };
  }

  // 7. Theme Style / Dark Mode / Design
  if (
    q.includes("dark mode") ||
    q.includes("light mode") ||
    q.includes("change theme") ||
    q.includes("app theme") ||
    q.includes("color theme") ||
    q.includes("website theme") ||
    q.includes("डार्क मोड") ||
    q.includes("थीम कैसे")
  ) {
    return { intent: "app_theme_style", params: {}, confidence: 0.98 };
  }

  // 8. Homestays & Stays / Accommodations
  if (
    /\b(homestay|homestays|hotel|hotels|cottage|cottages|chakhung|rukna|rukne|theharne|kamra)\b/i.test(q) ||
    q.includes("where to stay") ||
    q.includes("where can i stay") ||
    q.includes("places to stay") ||
    q.includes("accommodation") ||
    q.includes("kaha ruke") ||
    q.includes("रुकने की जगह") ||
    q.includes("होमस्टे") ||
    q.includes("होटल") ||
    q.includes("ठहरने") ||
    q.includes("कमरा")
  ) {
    return { intent: "app_homestays", params: { query: q }, confidence: 0.97 };
  }

  // 9. Blogs & Cultural Stories
  if (
    /\b(blog|blogs|article|articles)\b/i.test(q) ||
    q.includes("traditional arts") ||
    q.includes("ब्लॉग") ||
    q.includes("लेख") ||
    q.includes("कहानियां")
  ) {
    return { intent: "app_blogs", params: { query: q }, confidence: 0.96 };
  }

  // 10. News & Announcements
  if (
    /\b(news|announcement|announcements|notice|notices|khabar|samachar|suchna)\b/i.test(q) ||
    q.includes("press release") ||
    q.includes("latest updates") ||
    q.includes("सूचना") ||
    q.includes("समाचार") ||
    q.includes("खबर")
  ) {
    return { intent: "app_news", params: { query: q }, confidence: 0.96 };
  }

  // 11. Contact & Committee Helpline
  if (
    q.includes("contact") ||
    q.includes("phone number") ||
    q.includes("helpline") ||
    q.includes("committee contact") ||
    q.includes("sampark") ||
    q.includes("संपर्क") ||
    q.includes("फोन नंबर") ||
    q.includes("हेल्पलाइन")
  ) {
    return { intent: "app_contact", params: {}, confidence: 0.97 };
  }

  // 12. Admin Portal / Login
  if (
    q.includes("admin login") ||
    q.includes("admin portal") ||
    q.includes("cms login") ||
    q.includes("login admin") ||
    q.includes("व्यवस्थापक") ||
    q.includes("एडमिन लॉगिन")
  ) {
    return { intent: "app_admin", params: {}, confidence: 0.98 };
  }

  // 13. General Lineup / Performers / Upcoming Concerts (Avoid catching specific unknown names like "Taylor Swift concert")
  const hasSpecificPersonQuery =
    /\b(concert|singer|artist)\b/i.test(q) &&
    !/^(who|what|which|show|list|all|any|upcoming|main|top|festival|mela|maghe|maghey|tell me|kaun|kaunse|koi|kya)\b/i.test(q) &&
    !q.includes("who is performing") &&
    !q.includes("who is coming") &&
    !q.includes("all concert") &&
    !q.includes("all artist") &&
    !q.includes("all singer") &&
    !q.includes("upcoming concert") &&
    !q.includes("concert list") &&
    !q.includes("lineup");

  if (
    !hasSpecificPersonQuery &&
    (q.includes("who is performing") ||
      q.includes("who is coming") ||
      q.includes("who is singing") ||
      q.includes("kaun aa raha") ||
      q.includes("kaun kaun aa") ||
      q.includes("kaun ga raha") ||
      q.includes("lineup") ||
      q.includes("headliners") ||
      q.includes("headliner") ||
      /\b(artists|singers|concerts)\b/i.test(q) ||
      /^(concert|singer|artist|कॉन्सर्ट|गायक|कलाकार)$/i.test(q) ||
      q.includes("all concert") ||
      q.includes("upcoming concert") ||
      q.includes("what concert") ||
      q.includes("koi concert") ||
      q.includes("kya concert") ||
      q.includes("कलाकार") ||
      q.includes("गायक") ||
      q.includes("कन्सर्ट") ||
      q.includes("कंसर्ट") ||
      q.includes("कुनै कन्सर्ट छ"))
  ) {
    return {
      intent: "get_upcoming_events",
      params: { category: "Music", limit: 6 },
      confidence: 0.95,
    };
  }

  // 14. General Events inquiries
  if (
    q.includes("what events") ||
    q.includes("which events") ||
    q.includes("show events") ||
    q.includes("list events") ||
    q.includes("any event") ||
    q.includes("tell me events") ||
    q.includes("all events") ||
    q.includes("all event") ||
    q.includes("event list") ||
    q.includes("events list") ||
    q.includes("what is the event") ||
    q.includes("kaunse event") ||
    q.includes("kya kya event") ||
    q.includes("kya program") ||
    q.includes("इवेंट्स") ||
    q.includes("इवेंट बताओ") ||
    q.includes("कोई इवेंट") ||
    q.includes("कार्यक्रमहरू") ||
    q === "events" ||
    q === "event" ||
    q === "कार्यक्रम"
  ) {
    return {
      intent: "get_upcoming_events",
      params: { limit: 6 },
      confidence: 0.9,
    };
  }

  // 15. In-App Navigation: Gallery
  if (
    /\b(gallery|photos|pictures)\b/i.test(q) ||
    q.includes("फोटो") ||
    q.includes("तस्बिर") ||
    q.includes("गैलरी") ||
    q.includes("ग्यालरी")
  ) {
    return { intent: "app_gallery", params: {}, confidence: 0.95 };
  }

  // 16. In-App Navigation: About, Festival Overview & History
  if (
    q.includes("history") ||
    q.includes("72 years") ||
    q.includes("72nd") ||
    q.includes("71 years") ||
    q.includes("71st") ||
    q.includes("1955") ||
    q.includes("legacy") ||
    q.includes("इतिहास") ||
    q.includes("मेलाको इतिहास") ||
    q.includes("मेला का इतिहास")
  ) {
    return { intent: "app_history", params: {}, confidence: 0.95 };
  }

  if (
    q.includes("about app") ||
    q.includes("what is this app") ||
    q.includes("about this app") ||
    q.includes("who made this app") ||
    q.includes("app info") ||
    q.includes("what is maghe") ||
    q.includes("what is maghey") ||
    q.includes("about maghe") ||
    q.includes("about maghey") ||
    q.includes("about the festival") ||
    q.includes("about mela") ||
    q.includes("maghey mela kya hai") ||
    q.includes("maghe mela kya hai") ||
    q.includes("mele ke bare") ||
    q.includes("mela kahan lagta hai") ||
    q.includes("when is maghey") ||
    q.includes("when is maghe") ||
    q.includes("when is the mela") ||
    q.includes("mela kab") ||
    q.includes("यो एप के हो") ||
    q.includes("यो एपको बारेमा") ||
    q.includes("यह ऐप क्या है") ||
    q.includes("ऐप के बारे में") ||
    q.includes("एपको बारेमा")
  ) {
    return { intent: "app_about", params: {}, confidence: 0.98 };
  }

  // 17. Home Page
  if (
    q.includes("go home") ||
    q.includes("home page") ||
    q.includes("home screen") ||
    q === "home" ||
    q === "गृहपृष्ठ" ||
    q === "होम"
  ) {
    return { intent: "app_home", params: {}, confidence: 0.95 };
  }

  // 18. Directions, Live GPS Location & How to Reach Jorethang / Sikkim
  const mentionsSpecificStage =
    q.includes("main stage") ||
    q.includes("cultural stage") ||
    q.includes("football stadium") ||
    q.includes("jorethang stadium") ||
    q.includes("triveni") ||
    q.includes("tribeni") ||
    q.includes("agri pavilion") ||
    q.includes("food court") ||
    q.includes("saras") ||
    q.includes("bangey") ||
    q.includes("adventure zone");

  const hasAlienDestination =
    /\b(moon|mars|paris|france|london|uk|usa|new york|tokyo|dubai|sydney|bitcoin|iphone)\b/i.test(q);

  const hasTravelOrReachIntent =
    !hasAlienDestination &&
    (q.includes("how to reach") ||
      q.includes("from my location") ||
      q.includes("my location") ||
      q.includes("current location") ||
      /\b(reach|directions|route|travel|commute|airport|flight|flights|railway|train|trains|njp|bagdogra|pakyong|taxi|sumo|cab|bus|buses|gps|nh10)\b/i.test(q) ||
      /\b(distance)\b.*\b(jorethang|mela|maghe|maghey|sikkim|siliguri|gangtok|darjeeling|namchi|kalimpong|bagdogra|pakyong|njp|venue|stage|there)\b/i.test(q) ||
      /\b(get to|go to|come to|way to|travel to)\s+(jorethang|mela|maghe|maghey|festival|sikkim|venue)\b/i.test(q) ||
      /^(where is jorethang|where is the mela|where is maghey|where is maghe|jorethang kahan|mela kahan)/i.test(q) ||
      /\b(kaise|kasari)\s+(pahuche|pahuch|pahunche|pahunch|jaye|jau|jaun|aaye|aau|aaun|pugne)\b/i.test(q) ||
      q.includes("rasta") ||
      q.includes("raasta") ||
      q.includes("कसरी पुग्ने") ||
      q.includes("पहुंच") ||
      q.includes("पहुँच") ||
      q.includes("कैसे जाए") ||
      q.includes("कैसे आएं") ||
      q.includes("रास्ता") ||
      q.includes("बाटो") ||
      q.includes("एयरपोर्ट") ||
      q.includes("रेलवे") ||
      q.includes("ट्रेन") ||
      q.includes("फ्लाइट"));

  if (
    hasTravelOrReachIntent &&
    (!mentionsSpecificStage || q.includes("from ") || q.includes("reach") || q.includes("direction"))
  ) {
    let origin = "UNSPECIFIED";
    if (
      q.includes("my location") ||
      q.includes("current location") ||
      q.includes("from here") ||
      q.includes("meri location") ||
      q.includes("मेरी लोकेशन") ||
      q.includes("यहाँ से")
    ) {
      origin = "USER_LOCATION";
    } else if (q.includes("kathmandu") || q.includes("nepal") || q.includes("काठमाडौं")) origin = "Kathmandu";
    else if (q.includes("bagdogra") || q.includes("ixb") || q.includes("बागडोगरा")) origin = "Bagdogra";
    else if (q.includes("pakyong") || q.includes("pakeyong") || q.includes("pyg") || q.includes("पाक्योंग")) origin = "Pakyong";
    else if (q.includes("njp") || q.includes("new jalpaiguri") || q.includes("जलपाईगुड़ी")) origin = "NJP";
    else if (q.includes("gangtok") || q.includes("गान्तोक") || q.includes("गंगटोक")) origin = "Gangtok";
    else if (q.includes("darjeeling") || q.includes("दार्जिलिंग")) origin = "Darjeeling";
    else if (q.includes("kalimpong") || q.includes("कालिम्पोंग")) origin = "Kalimpong";
    else if (q.includes("namchi") || q.includes("नाम्ची")) origin = "Namchi";
    else if (q.includes("siliguri") || q.includes("सिलीगुडी") || q.includes("सिलीगुड़ी")) origin = "Siliguri";

    return {
      intent: "get_directions_information",
      params: { origin, query: q },
      confidence: 0.97,
    };
  }

  // 18.1 Entry Fee, Tickets & VIP Passes
  if (
    /\b(ticket|tickets|pass|passes|entry fee|free entry|ticket price|entry price|entry cost|booking required|free hai)\b/i.test(q) ||
    q.includes("is it free") ||
    q.includes("is entry free") ||
    q.includes("paisa lagta") ||
    q.includes("टिकट") ||
    q.includes("फ्री") ||
    q.includes("निःशुल्क") ||
    q.includes("शुल्क")
  ) {
    return { intent: "festival_entry_tickets", params: {}, confidence: 0.96 };
  }

  // 18.2 Practical Facilities: Parking, ATMs, UPI, Toilets, First Aid & Medical
  if (
    /\b(parking|park|restroom|restrooms|toilet|toilets|washroom|washrooms|bathroom|atm|atms|upi|digital payment|first aid|medical|doctor|ambulance|hospital|lifeguard|drinking water|water cooler|emergency|police|helpline)\b/i.test(q) ||
    q.includes("पार्किंग") ||
    q.includes("शौचालय") ||
    q.includes("एटीएम") ||
    q.includes("मेडिकल") ||
    q.includes("इमरजेंसी") ||
    q.includes("पीने का पानी")
  ) {
    return { intent: "festival_facilities", params: { query: q }, confidence: 0.96 };
  }

  // 18.3 Weather, What to Wear, Permits (Indian & Foreign Nationals) & Camping
  if (
    /\b(weather|temperature|cold|warm|jacket|woolens|woollen|clothes|wear|pack|packing|permit|permits|pap|foreigner|foreign|visa|passport|camping)\b/i.test(q) ||
    q.includes("मौसम") ||
    q.includes("ठंड") ||
    q.includes("कपड़े") ||
    q.includes("परमिट")
  ) {
    return { intent: "festival_tips_weather_permits", params: { query: q }, confidence: 0.96 };
  }

  // 18.4 Organizers, Patron, Sacred Rivers & Festival Significance / Dates
  if (
    /\b(organizer|organizers|organiser|organisers|committee|patron|chief minister|who organizes|who runs|significance|why celebrated|why is maghey|river|rivers|rangeet|rammam|rangam)\b/i.test(q) ||
    q.includes("आयोजक") ||
    q.includes("समिति") ||
    q.includes("नदी") ||
    q.includes("क्यों मनाया")
  ) {
    return { intent: "festival_organizers_significance", params: { query: q }, confidence: 0.95 };
  }

  // 18.5 Dates & Daily Opening/Closing Timings
  if (
    /\b(opening hours|opening time|closing time|start date|end date|how many days|festival dates|mela dates|kitne din|kab se kab)\b/i.test(q) ||
    q.includes("what are the dates") ||
    q.includes("when is the festival") ||
    q.includes("when does it start") ||
    q.includes("when does mela start") ||
    q.includes("when does it end") ||
    q.includes("when is makar sankranti") ||
    q.includes("कब से कब") ||
    q.includes("कितने दिन") ||
    q.includes("मेला की तारीख")
  ) {
    return { intent: "festival_dates_timings", params: {}, confidence: 0.96 };
  }

  // 18.6 Food, Traditional Cuisine & Drinks
  if (
    /\b(food|eat|eating|cuisine|dish|dishes|momos|momo|thukpa|sel roti|kinema|gundruk|phagshapa|tea|snacks|khana|khane)\b/i.test(q) ||
    q.includes("खाना") ||
    q.includes("व्यंजन") ||
    q.includes("मोमो")
  ) {
    return { intent: "festival_food", params: {}, confidence: 0.95 };
  }

  // 18.7 Shopping, Handicrafts, Textiles & Local Markets
  if (
    /\b(shop|shopping|handicraft|handicrafts|handloom|textiles|souvenir|souvenirs|artisan|kharid)\b/i.test(q) ||
    q.includes("what can i buy") ||
    q.includes("what to buy") ||
    q.includes("organic products") ||
    q.includes("खरीदारी") ||
    q.includes("बाजार")
  ) {
    return { intent: "festival_shopping", params: {}, confidence: 0.95 };
  }

  // 18.8 Reviews & Feedback
  if (/\b(review|reviews|rating|ratings|feedback)\b/i.test(q) || q.includes("समीक्षा")) {
    return { intent: "app_reviews", params: {}, confidence: 0.94 };
  }

  // 18.9 Top Attractions, Things to Do, Safety & Family Suitability
  if (
    /\b(things to do|what to do|attractions|must see|must visit|special about|what is special|highlights|recommend|suggest|kya dekhein|kya dekhne|family friendly|kids|children|safe|safety)\b/i.test(q) ||
    q.includes("kya kar sakte") ||
    q.includes("kya kya dekhne") ||
    q.includes("क्या खास है") ||
    q.includes("क्या देखें") ||
    q.includes("सुरक्षित")
  ) {
    return { intent: "festival_highlights_activities", params: { query: q }, confidence: 0.95 };
  }

  // 18.10 Social Media & Official Website Links
  if (
    /\b(instagram|facebook|youtube|social media|official website|website link|insta|fb|yt)\b/i.test(q) ||
    q.includes("इंस्टाग्राम") ||
    q.includes("फेसबुक") ||
    q.includes("यूट्यूब")
  ) {
    return { intent: "festival_social_links", params: {}, confidence: 0.96 };
  }

  // 19. Categories
  if (
    q.includes("category") ||
    q.includes("categories") ||
    q.includes("types of event") ||
    q.includes("प्रकार")
  ) {
    return {
      intent: "get_event_categories",
      params: {},
      confidence: 0.95,
    };
  }

  // 20. Festival Venues & Grounds (Strict venue keywords only - NO bare "where is")
  if (
    q.includes("main stage") ||
    q.includes("cultural stage") ||
    q.includes("football stadium") ||
    q.includes("jorethang stadium") ||
    q.includes("triveni") ||
    q.includes("tribeni") ||
    q.includes("river confluence") ||
    q.includes("agri pavilion") ||
    q.includes("festival venue") ||
    q.includes("festival ground") ||
    q.includes("mela ground") ||
    q.includes("all venues") ||
    q.includes("stages") ||
    /\b(venues|venue)\b/i.test(q)
  ) {
    let venueId = "venue-main-stage";
    if (q.includes("stadium") || q.includes("football") || q.includes("gold cup")) {
      venueId = "venue-football-stadium";
    } else if (q.includes("triveni") || q.includes("tribeni") || q.includes("river") || q.includes("aarati") || q.includes("dip")) {
      venueId = "venue-river-confluence";
    } else if (q.includes("agri") || q.includes("flower") || q.includes("orchid")) {
      venueId = "venue-agri-pavilion";
    } else if (q.includes("saras") || q.includes("shg")) {
      venueId = "venue-saras-mela";
    } else if (q.includes("bazar") || q.includes("market") || q.includes("bangey")) {
      venueId = "venue-bangey-bazar";
    } else if (q.includes("food") || q.includes("cuisine") || q.includes("khana")) {
      venueId = "venue-food-court";
    } else if (q.includes("adventure") || q.includes("rafting")) {
      venueId = "venue-adventure-zone";
    }
    return {
      intent: "get_venue_details",
      params: { venueId, query: q },
      confidence: 0.9,
    };
  }

  // 21. Festival Schedule & Dates (Strict schedule words - NO bare "when is")
  if (
    q.includes("schedule") ||
    q.includes("timetable") ||
    q.includes("festival dates") ||
    q.includes("mela dates") ||
    q.includes("program list") ||
    q.includes("समय सारणी") ||
    q.includes("कार्यक्रम सूची")
  ) {
    return {
      intent: "get_event_schedule",
      params: { query: q },
      confidence: 0.85,
    };
  }

  // 22. Upcoming / Newly Added Events (Strict upcoming/new event words)
  if (
    q.includes("upcoming") ||
    q.includes("next event") ||
    q.includes("next show") ||
    q.includes("whats next") ||
    q.includes("what's next") ||
    /\b(new|latest|recent|newly added)\s+(event|events|concert|concerts|show|shows|program|programs|lineup)\b/i.test(q) ||
    /\b(naya|naye|aane wale)\s+(event|events|concert|program|karyakram)\b/i.test(q) ||
    q.includes("aane wale event") ||
    q.includes("अर्को कार्यक्रम") ||
    q.includes("अगला कार्यक्रम") ||
    q.includes("नया कार्यक्रम") ||
    q.includes("नए कार्यक्रम") ||
    q.includes("नया इवेंट")
  ) {
    return {
      intent: "get_upcoming_events",
      params: { limit: 5 },
      confidence: 0.85,
    };
  }

  // 23. Identity / Persona / Greetings (English, Hindi & Hinglish with punctuation tolerance)
  const greetingTokens = [
    "hello",
    "hellow",
    "helo",
    "hlo",
    "hi",
    "hii",
    "hiii",
    "hey",
    "heyy",
    "namaste",
    "namaskar",
    "pranam",
    "greetings",
    "good morning",
    "good evening",
    "good afternoon",
    "help",
    "हेलो",
    "हैलो",
    "हाय",
    "हाए",
    "नमस्ते",
    "नमस्कार",
    "प्रणाम",
  ];
  const isDirectGreeting = greetingTokens.some(
    (g) =>
      q === g ||
      q.startsWith(g + " ") ||
      q.startsWith(g + ",") ||
      q.startsWith(g + "!") ||
      q.startsWith(g + ".") ||
      q.startsWith(g + "।")
  );

  if (
    isDirectGreeting ||
    q.includes("who are you") ||
    q.includes("who are u") ||
    q.includes("what is your name") ||
    q.includes("who made you") ||
    q.includes("what can you do") ||
    q.includes("tell me about yourself") ||
    q.includes("aap kaun") ||
    q.includes("tum kaun") ||
    q.includes("tumhara naam") ||
    q.includes("aapka naam") ||
    q.includes("kya kar sakte") ||
    q.includes("आप कौन हैं") ||
    q.includes("तुम्हारा नाम क्या है") ||
    q.includes("तुम कौन हो")
  ) {
    return {
      intent: "identity_faq",
      params: {},
      confidence: 0.99,
    };
  }

  // 23.5 Natural Human Conversational Chitchat, Compliments, Uncertainty & Backchannel Fillers
  if (
    /^(ok|okay|k|accha|achha|theek hai|thik hai|haan|han|hanji|ji|yes|yeah|yep|yup|no|nahi|nhi|good|great|nice|cool|awesome|amazing|wonderful|super|fantastic|loved it|helpful|badiya|badhiya|mast|shabash|wow|listen|suno|sunno|sunie|excuse me|sorry|maaf kijiye|hmm+|uh+|um+|ah+|oh+|oye|arey|अच्छा|ठीक है|हाँ|जी|बढ़िया|सही है|सुनो|सुनिए|हम्म+|माफ़ कीजिए|बहुत अच्छा|शाबाश)(\s+(suno|listening|ji|please|yaar|bhai|ai|bot|job|work|सुनो))*$/i.test(qWords) ||
    q.includes("how are you") ||
    q.includes("how r u") ||
    q.includes("how are u") ||
    q.includes("what's up") ||
    q.includes("whats up") ||
    q.includes("kaise ho") ||
    q.includes("kaisi ho") ||
    q.includes("kya haal") ||
    q.includes("can you hear me") ||
    q.includes("are you there") ||
    q.includes("you there") ||
    q.includes("are you listening") ||
    q.includes("awaz aa rahi") ||
    q.includes("aawaz aa rahi") ||
    q.includes("sun rahi ho") ||
    q.includes("sun rahe ho") ||
    q.includes("are you real") ||
    q.includes("are you human") ||
    q.includes("are you a human") ||
    q.includes("human or ai") ||
    q.includes("are you a bot") ||
    q.includes("are you chatbot") ||
    q.includes("are you a chatbot") ||
    q.includes("are you ai") ||
    q.includes("are you a robot") ||
    q.includes("kya tum insaan") ||
    q.includes("क्या तुम इंसान") ||
    q.includes("you are great") ||
    q.includes("you are awesome") ||
    q.includes("good job") ||
    q.includes("well done") ||
    q.includes("thank you so much") ||
    q.includes("i don't know") ||
    q.includes("i dont know") ||
    q.includes("not sure") ||
    q.includes("confused") ||
    q.includes("guide me") ||
    q.includes("कैसे हो") ||
    q.includes("कैसे हैं") ||
    q.includes("आवाज आ रही") ||
    q.includes("क्या हाल") ||
    q.includes("कुछ बताओ") ||
    q.includes("क्या पूछूं")
  ) {
    return {
      intent: "conversational_chitchat",
      params: { query: q },
      confidence: 0.95,
    };
  }

  // 24. Specific Event / Concert / Singer search fallback (checks CMS honestly!)
  if (
    /\b(event|concert|singer|artist|performer|program|show)\b/i.test(q) ||
    q.includes("इवेंट") ||
    q.includes("कार्यक्रम") ||
    q.includes("कॉन्सर्ट")
  ) {
    const cleaned = q
      .replace(/^(is there any|do you have|tell me about|what is the|when is the|when is|is|show me|about|event of|event with name|event name|concert of|concert|singer|artist|event|कार्यक्रम|इवेंट|कन्सर्ट|का|को|के|छ|है|बारेमा|बताओ|जानकारी)\s+/gi, "")
      .trim();
    if (cleaned.length >= 2) {
      return {
        intent: "search_events",
        params: { query: cleaned },
        confidence: 0.9,
      };
    }
  }

  return null;
}
