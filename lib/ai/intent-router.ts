export interface RoutedIntent {
  intent: string;
  params: Record<string, any>;
  confidence: number;
}

export function detectLanguage(text: string, langHint?: string): "en" | "hi" {
  if (langHint === "hi") {
    return "hi";
  }
  if (langHint === "en" && !/[\u0900-\u097F]/.test(text)) {
    return "en";
  }

  // Devanagari script presence indicates Hindi in this context
  if (/[\u0900-\u097F]/.test(text)) {
    return "hi";
  }

  return "en";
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
      en: "You can easily navigate this website using the floating navigation dock located at the bottom of the screen (on desktop) or the bottom navigation bar (on mobile). There is no top navigation bar.\n\nHere is what you will find in the bottom navigation dock:\n• Home (/): Today's festival highlights, countdown, video reels, and announcements\n• Events (/events): Complete event calendar, concerts, sports, and category filters with search\n• Map (/map): Interactive festival grounds map with 9 stages, parking zones, and live GPS distance\n• About (/about): 72-year legacy (1955-2027) of Maghey Sankranti Mela at Triveni confluence\n• Homestays (/homestays): Heritage homestays and hotels in Chakhung and Jorethang with direct contacts\n• Gallery (/gallery): High-resolution photos of concerts, cultural dances, and river rituals\n• Blog (/blogs): Cultural stories, traditional arts, and articles on Sikkim heritage\n• News (/news): Official committee announcements, press releases, and safety advisories\n• Contact (/contact): Committee helpline numbers, address, and inquiry form\n\nAdditional Bottom Controls:\n• Bottom-Left: Official Festival Theme Song music player\n• Bottom-Right: Maghe AI assistant button for voice and chat support",
      hi: "इस वेबसाइट को आप स्क्रीन के निचले हिस्से में मौजूद फ्लोटिंग नेविगेशन डॉक (डेस्कटॉप पर) या बॉटम नेविगेशन बार (मोबाइल पर) से आसानी से इस्तेमाल कर सकते हैं। वेबसाइट पर ऊपर कोई नेविगेशन बार नहीं है।\n\nनिचले नेविगेशन डॉक में उपलब्ध मुख्य अनुभाग:\n• होम (/): आज के मुख्य आकर्षण, काउंटडाउन, वीडियो रील्स और घोषणाएं\n• कार्यक्रम (/events): पूरा मेला शेड्यूल, कॉन्सर्ट्स, खेलकूद, खोज और श्रेणी फ़िल्टर\n• नक्शा (/map): 9 मुख्य मंचों, पार्किंग और लाइव GPS दूरी का इंटरैक्टिव नक्शा\n• परिचय (/about): 1955 से त्रिवेणी संगम पर चले आ रहे 72 वर्षों का समृद्ध इतिहास\n• होमस्टे (/homestays): चखुंग और जोरथांग के पारंपरिक होमस्टे, होटल और बुकिंग संपर्क\n• गैलरी (/gallery): कॉन्सर्ट्स, सांस्कृतिक नृत्य और पवित्र स्नान की खूबसूरत तस्वीरें\n• ब्लॉग (/blogs): सिक्किम की संस्कृति, कला और विरासत से जुड़े लेख\n• समाचार (/news): मेला समिति की आधिकारिक प्रेस विज्ञप्ति और सुरक्षा सूचनाएं\n• संपर्क (/contact): मेला समिति के हेल्पलाइन नंबर, पता और पूछताछ फॉर्म\n\nनिचले हिस्से के अन्य फीचर्स:\n• निचला-बायां कोना: मेला थीम सॉन्ग का फ्लोटिंग म्यूजिक प्लेयर\n• निचला-दायां कोना: माघे एआई वॉइस व चैट असिस्टेंट",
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
      en: "Reach out to the Maghey Sankranti Mela Celebration Committee, Jorethang Nayabazar, Sikkim. Find helpline numbers, address, and an inquiry form on the Contact page.",
      hi: "माघे संक्रांति मेला आयोजन समिति, जोरथांग नयाबाजार, सिक्किम से संपर्क करने, हेल्पलाइन नंबर जानने या सवाल पूछने के लिए संपर्क पेज खोलें।",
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
  const q = query.toLowerCase().trim();

  // 1. Specific Artists & Headliners / Major Festival Activities (Highest Priority)
  const artists = [
    { name: "Shaan", keys: ["shaan", "शान"] },
    { name: "Purna Rai", keys: ["purna rai", "daju bhai", "पूर्ण राई", "पूर्ण"] },
    { name: "1974 AD", keys: ["1974", "1974 ad", "उन्नीस सय चौहत्तर", "१९७४"] },
    { name: "Laurey", keys: ["laurey", "लाउरे"] },
    { name: "Girish", keys: ["girish", "chronicles", "गिरीश", "गिरिश"] },
    { name: "War Tonight", keys: ["war tonight", "वार टुनाइट"] },
    { name: "John & The Locals", keys: ["john and the locals", "john & the locals", "john", "locals", "जोन"] },
    { name: "CB Gurung", keys: ["cb gurung", "सी बी गुरुङ", "सीबी गुरुङ", "गुरुङ", "gurung"] },
    { name: "Durghesh Thapa", keys: ["durgesh", "durghesh", "दुर्गेश"] },
    { name: "Gold Cup", keys: ["football", "gold cup", "फुटबल", "गोल्ड कप"] },
    { name: "Sandhya Aarati", keys: ["sandhya aarati", "sandhya aarti", "आरती", "सन्ध्या आरती", "संध्या आरती", "aarati", "aarti"] },
    { name: "SARAS Mela", keys: ["saras mela", "saras", "सरस मेला", "सरस"] },
    { name: "Bangey Bazar", keys: ["bangey bazar", "bangey", "बंगेय बाजार", "बंगेय"] },
    { name: "Floriculture", keys: ["floriculture", "agriculture", "फूल प्रदर्शनी", "फूल", "कृषि", "flower show", "flower"] },
    { name: "Food & Cuisine", keys: ["food festival", "cuisine festival", "खाद्य महोत्सव", "खाद्य", "खाना", "food court", "sel roti"] },
    { name: "Adventure", keys: ["adventure", "rafting", "र्याफ्टिङ", "ऱ्याफ्टिङ"] },
  ];

  for (const a of artists) {
    if (a.keys.some((k) => q.includes(k))) {
      return {
        intent: "search_events",
        params: { query: a.name },
        confidence: 0.99,
      };
    }
  }

  // 2. Today's Events / Concerts (Dynamic check against CMS)
  const hasToday =
    q.includes("today") ||
    q.includes("आज") ||
    q.includes("happening now") ||
    q.includes("tonight") ||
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
    q.includes("कार्यक्रम") ||
    q.includes("कॉन्सर्ट") ||
    q.includes("कलाकार") ||
    q.includes("क्या है");

  if (hasToday && (isEventWord || q === "today" || q === "आज" || q.includes("today's") || q.includes("todays"))) {
    return {
      intent: "today_events",
      params: { query: q },
      confidence: 0.99,
    };
  }

  // 3. Past Events / Previous Lineup
  const hasPast =
    q.includes("past") ||
    q.includes("yesterday") ||
    q.includes("previous") ||
    q.includes("concluded") ||
    q.includes("finished") ||
    q.includes("last year") ||
    q.includes("बीते") ||
    q.includes("पुराने") ||
    q.includes("पिछले") ||
    q.includes("सम्पन्न") ||
    q.includes("हिजो");

  if (hasPast && (isEventWord || q.includes("past event") || q.includes("past concert") || q.includes("concluded"))) {
    return {
      intent: "past_events",
      params: { query: q },
      confidence: 0.99,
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
    q.includes("how do i use this site") ||
    q.includes("how to use the website") ||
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
    q === "map" ||
    q === "maps" ||
    q === "plot" ||
    q === "plot on map" ||
    q === "plot on maps" ||
    q.includes("map") ||
    q.includes("plot") ||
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

  // 5. User Location, GPS & Distance Inquiries
  if (
    q.includes("where am i") ||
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
    q.includes("how far") ||
    q.includes("distance from me") ||
    q.includes("distance to event") ||
    q.includes("how far from my location") ||
    q.includes("मेरी लोकेशन") ||
    q.includes("मेरी जगह") ||
    q.includes("मेरी स्थिति") ||
    q.includes("मैं कहाँ हूँ") ||
    q.includes("मैं कितनी दूर हूँ") ||
    q.includes("मेला कितनी दूर है") ||
    q.includes("मुझसे मेला कितना दूर है") ||
    q.includes("दूरी") ||
    q.includes("नक्शे में मेरी लोकेशन") ||
    q === "gps" ||
    q === "जीपीएस" ||
    q === "location"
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
    q.includes("homestay") ||
    q.includes("homestays") ||
    q.includes("where to stay") ||
    q.includes("hotel") ||
    q.includes("hotels") ||
    q.includes("stay") ||
    q.includes("stays") ||
    q.includes("accommodation") ||
    q.includes("rooms") ||
    q.includes("cottage") ||
    q.includes("chakhung") ||
    q.includes("होमस्टे") ||
    q.includes("होटल") ||
    q.includes("रुकने की जगह") ||
    q.includes("ठहरने") ||
    q.includes("कमरा")
  ) {
    return { intent: "app_homestays", params: { query: q }, confidence: 0.97 };
  }

  // 9. Blogs & Cultural Stories
  if (
    q.includes("blog") ||
    q.includes("blogs") ||
    q.includes("article") ||
    q.includes("articles") ||
    q.includes("story") ||
    q.includes("stories") ||
    q.includes("traditional arts") ||
    q.includes("ब्लॉग") ||
    q.includes("लेख") ||
    q.includes("कहानियां")
  ) {
    return { intent: "app_blogs", params: { query: q }, confidence: 0.96 };
  }

  // 10. News & Announcements
  if (
    q.includes("news") ||
    q.includes("announcement") ||
    q.includes("announcements") ||
    q.includes("notice") ||
    q.includes("notices") ||
    q.includes("press release") ||
    q.includes("update") ||
    q.includes("updates") ||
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
    q.includes("how to contact") ||
    q.includes("committee contact") ||
    q.includes("organizer") ||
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

  // 13. Lineup, Performers, Singers & Upcoming Concerts
  if (
    q.includes("who is performing") ||
    q.includes("who is coming") ||
    q.includes("who is singing") ||
    q.includes("lineup") ||
    q.includes("artists") ||
    q.includes("artist") ||
    q.includes("singers") ||
    q.includes("singer") ||
    q.includes("headliners") ||
    q.includes("headliner") ||
    q.includes("concerts") ||
    q.includes("concert") ||
    q.includes("कलाकार") ||
    q.includes("गायक") ||
    q.includes("कन्सर्ट") ||
    q.includes("कंसर्ट") ||
    q.includes("कुनै कन्सर्ट छ")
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
    q.includes("show events") ||
    q.includes("list events") ||
    q.includes("any event") ||
    q.includes("tell me events") ||
    q.includes("all events") ||
    q.includes("all event") ||
    q.includes("event list") ||
    q.includes("events list") ||
    q.includes("what is the event") ||
    q.includes("इवेंट्स") ||
    q.includes("इवेंट बताओ") ||
    q.includes("कोई इवेंट") ||
    q.includes("कार्यक्रमहरू") ||
    q.includes("कार्यक्रम") ||
    q === "events" ||
    q === "event"
  ) {
    return {
      intent: "get_upcoming_events",
      params: { limit: 6 },
      confidence: 0.9,
    };
  }

  // 15. In-App Navigation: Gallery
  if (
    q.includes("gallery") ||
    q.includes("photos") ||
    q.includes("pictures") ||
    q.includes("फोटो") ||
    q.includes("तस्बिर") ||
    q.includes("गैलरी") ||
    q.includes("ग्यालरी")
  ) {
    return { intent: "app_gallery", params: {}, confidence: 0.95 };
  }

  // 16. In-App Navigation: About & History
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

  // 18. Language Setting
  if (
    q.includes("change language") ||
    q.includes("select language") ||
    q.includes("switch language") ||
    q.includes("language setting") ||
    q.includes("भाषा कैसे बदलें") ||
    q.includes("भाषा परिवर्तन") ||
    q.includes("भाषा फेर्नुहोस्") ||
    q.includes("भाषा बदलो")
  ) {
    return { intent: "app_language", params: {}, confidence: 0.98 };
  }

  // 19. Directions & How to Reach
  if (
    q.includes("how to reach") ||
    q.includes("directions") ||
    q.includes("route") ||
    q.includes("distance") ||
    q.includes("transport") ||
    q.includes("taxi") ||
    q.includes("bus") ||
    q.includes("कसरी पुग्ने") ||
    q.includes("कैसे पहुंचे") ||
    q.includes("रास्ता") ||
    q.includes("बाटो")
  ) {
    let origin = "Siliguri";
    if (q.includes("kathmandu") || q.includes("काठमाडौं")) origin = "Kathmandu";
    else if (q.includes("gangtok") || q.includes("गान्तोक")) origin = "Gangtok";
    else if (q.includes("namchi") || q.includes("नाम्ची")) origin = "Namchi";
    else if (q.includes("siliguri") || q.includes("सिलीगुडी")) origin = "Siliguri";
    else if (q.includes("darjeeling") || q.includes("दार्जिलिंग")) origin = "Darjeeling";
    return {
      intent: "get_directions_information",
      params: { origin },
      confidence: 0.95,
    };
  }

  // 20. Categories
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

  // 21. Venues & Grounds
  if (
    q.includes("where is") ||
    q.includes("venue") ||
    q.includes("ground") ||
    q.includes("stadium") ||
    q.includes("triveni") ||
    q.includes("confluence") ||
    q.includes("स्थान") ||
    q.includes("ठाउँ")
  ) {
    let venueId = "venue-main-stage";
    if (q.includes("stadium") || q.includes("football") || q.includes("gold cup")) {
      venueId = "venue-football-stadium";
    } else if (q.includes("triveni") || q.includes("river") || q.includes("aarati") || q.includes("dip")) {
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

  // 22. Schedule & Dates
  if (
    q.includes("schedule") ||
    q.includes("timetable") ||
    q.includes("when is") ||
    q.includes("dates") ||
    q.includes("कहिले") ||
    q.includes("समय") ||
    q.includes("कब") ||
    q.includes("तारीख")
  ) {
    return {
      intent: "get_event_schedule",
      params: { query: q },
      confidence: 0.85,
    };
  }

  // 23. Upcoming
  if (
    q.includes("upcoming") ||
    q.includes("next event") ||
    q.includes("next") ||
    q.includes("अर्को") ||
    q.includes("पहिलो") ||
    q.includes("अगला")
  ) {
    return {
      intent: "get_upcoming_events",
      params: { limit: 5 },
      confidence: 0.85,
    };
  }

  // 24. Identity / Persona / Greeting
  const greetingTokens = [
    "hello",
    "hellow",
    "helo",
    "hi",
    "hey",
    "namaste",
    "namaskar",
    "pranam",
    "greetings",
    "good morning",
    "good evening",
    "good afternoon",
    "help",
  ];
  const isDirectGreeting = greetingTokens.some(
    (g) => q === g || q.startsWith(g + " ") || q.startsWith(g + "!") || q.startsWith(g + ",")
  );

  if (
    isDirectGreeting ||
    q.includes("who are you") ||
    q.includes("who are u") ||
    q.includes("what is your name") ||
    q.includes("who made you") ||
    q.includes("what can you do") ||
    q.includes("tell me about yourself") ||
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

  // Generic Event search fallback if query mentions an event or keyword
  if (
    q.includes("event") ||
    q.includes("इवेंट") ||
    q.includes("कार्यक्रम")
  ) {
    const cleaned = q
      .replace(/^(is there any|do you have|tell me about|what is the|when is the|show me|about|event of|event with name|event name|event|कार्यक्रम|इवेंट|कन्सर्ट|concert|का|को|के|छ|है|बारेमा|बताओ|जानकारी)\s+/gi, "")
      .trim();
    if (cleaned.length >= 3) {
      return {
        intent: "search_events",
        params: { query: cleaned },
        confidence: 0.9,
      };
    }
  }

  return null;
}
