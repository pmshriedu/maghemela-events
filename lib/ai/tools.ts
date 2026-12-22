import { prisma } from "@/lib/prisma";
import { VENUES, findVenueById, searchVenues, getDirectionsPreview, VenueData } from "@/lib/venues-data";
import {
  ALL_ACCOMMODATIONS,
  AccommodationArea,
  HOMESTAYS,
  Homestay,
} from "@/lib/homestays-data";
import festivalActivitiesRaw from "@/lib/festival-activities.json";

export interface NormalizedEvent {
  id: string;
  title: string;
  description: string;
  time: string;
  date: string;
  image: string | null;
  venueName?: string;
  venueId?: string;
  category?: string;
  isPast?: boolean;
}

export interface CMSBlogItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: string | null;
  createdAt: string;
}

export interface CMSNewsItem {
  id: string;
  title: string;
  content: string;
  eventDate?: string | null;
  createdAt: string;
}

export function mapPrismaEvent(e: any): NormalizedEvent {
  const text = `${e.title} ${e.description}`.toLowerCase();
  let category = "Cultural";
  let venueId = "venue-main-stage";
  let venueName = "Main Cultural Stage";

  if (text.includes("football") || text.includes("gold cup") || text.includes("tournament")) {
    category = "Sports";
    venueId = "venue-football-stadium";
    venueName = "Jorethang Football Stadium";
  } else if (text.includes("aarati") || text.includes("holy dip") || text.includes("confluence") || text.includes("river") || text.includes("triveni")) {
    category = "Spiritual";
    venueId = "venue-river-confluence";
    venueName = "Sacred River Confluence";
  } else if (text.includes("agriculture") || text.includes("floriculture") || text.includes("flower") || text.includes("orchid")) {
    category = "Agriculture";
    venueId = "venue-agri-pavilion";
    venueName = "Agriculture Pavilion";
  } else if (text.includes("saras") || text.includes("shg") || text.includes("women")) {
    category = "Commerce";
    venueId = "venue-saras-mela";
    venueName = "SARAS Mela Pavilion";
  } else if (text.includes("bangey") || text.includes("bazar") || text.includes("organic")) {
    category = "Commerce";
    venueId = "venue-bangey-bazar";
    venueName = "Bangey Bazar 2.0";
  } else if (text.includes("food") || text.includes("cuisine") || text.includes("sel roti")) {
    category = "Culinary";
    venueId = "venue-food-court";
    venueName = "Himalayan Food Court";
  } else if (text.includes("adventure") || text.includes("rafting") || text.includes("camping")) {
    category = "Adventure";
    venueId = "venue-adventure-zone";
    venueName = "Adventure Zone";
  } else if (text.includes("concert") || text.includes("live") || text.includes("music") || text.includes("dance") || text.includes("rock") || text.includes("band")) {
    category = "Music";
    if (text.includes("bangey")) {
      venueId = "venue-bangey-bazar";
      venueName = "Bangey Bazar 2.0";
    } else {
      venueId = "venue-main-stage";
      venueName = "Main Cultural Stage";
    }
  }

  const eventDate = e.date instanceof Date ? e.date : new Date(e.date);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const isPast = eventDate.getTime() < startOfToday.getTime();

  return {
    id: e.id,
    title: e.title,
    description: e.description,
    time: e.time,
    date: eventDate.toISOString(),
    image: e.image,
    venueName,
    venueId,
    category,
    isPast,
  };
}

export function mapActivityEvent(act: any): NormalizedEvent {
  const text = `${act.title} ${act.description}`.toLowerCase();
  let venueId = "venue-main-stage";
  let venueName = act.venueName || "Main Cultural Stage";

  if (text.includes("football") || text.includes("gold cup") || text.includes("stadium")) {
    venueId = "venue-football-stadium";
    venueName = "Jorethang Football Stadium";
  } else if (text.includes("aarati") || text.includes("river") || text.includes("confluence") || text.includes("triveni") || text.includes("holy dip")) {
    venueId = "venue-river-confluence";
    venueName = "Sacred River Confluence";
  } else if (text.includes("agriculture") || text.includes("floriculture") || text.includes("flower")) {
    venueId = "venue-agri-pavilion";
    venueName = "Agriculture Pavilion";
  } else if (text.includes("saras") || text.includes("women") || text.includes("shg")) {
    venueId = "venue-saras-mela";
    venueName = "SARAS Mela Pavilion";
  } else if (text.includes("bangey") || text.includes("bazar")) {
    venueId = "venue-bangey-bazar";
    venueName = "Bangey Bazar 2.0";
  } else if (text.includes("food") || text.includes("cuisine") || text.includes("court")) {
    venueId = "venue-food-court";
    venueName = "Himalayan Food Court";
  } else if (text.includes("adventure") || text.includes("rafting")) {
    venueId = "venue-adventure-zone";
    venueName = "Adventure Zone";
  }

  const actDate = act.date ? new Date(act.date) : new Date();
  const now = new Date();
  const isPast = actDate.getTime() < now.getTime();

  return {
    id: act.id,
    title: act.title,
    description: act.description,
    time: act.time,
    date: actDate.toISOString(),
    image: act.image,
    venueName,
    venueId,
    category: act.category,
    isPast,
  };
}

const festivalActivities: NormalizedEvent[] = (festivalActivitiesRaw as any[]).map(mapActivityEvent);

const COMMON_STOP_WORDS = new Set([
  "when", "what", "where", "which", "who", "whom", "whose", "how", "why",
  "is", "are", "was", "were", "be", "been", "being", "do", "does", "did", "have", "has", "had",
  "can", "could", "will", "would", "should", "may", "might", "must",
  "the", "a", "an", "and", "or", "but", "if", "in", "on", "at", "to", "for", "of", "with", "from", "by", "about", "into",
  "this", "that", "these", "those", "here", "there", "now", "then",
  "you", "your", "i", "me", "my", "we", "our", "they", "them", "he", "she", "it", "its",
  "want", "need", "like", "know", "tell", "show", "give", "find", "make", "get", "see", "look", "help", "ask",
  "new", "old", "buy", "sell", "best", "good", "bad", "nice", "high", "low", "big", "small", "much", "more", "most", "many", "some", "all",
  "day", "days", "year", "years", "week", "month", "prime", "minister", "president", "king", "world", "india", "city", "country",
  "price", "cost", "free", "open", "close", "work", "real", "talk", "chat", "name", "life", "love", "home",
  "any", "anyone", "anything", "something", "someone", "everything", "nothing", "whatever", "please", "pls",
  "event", "events", "concert", "concerts", "live", "show", "shows", "performing", "performance", "perform", "performs",
  "timing", "timings", "time", "date", "dates", "venue", "venues", "details", "info", "information", "schedule",
  "artist", "artists", "singer", "singers", "band", "bands", "program", "programme", "programs",
  "mela", "maghe", "maghey", "sankranti", "jorethang", "sikkim", "nayabazar", "festival", "festivals", "fest",
  "play", "playing", "come", "coming", "sing", "singing", "today", "tomorrow", "yesterday",
  // Hinglish conversational stop words
  "kya", "kab", "kaha", "kahan", "kaun", "kaunsa", "kaunse", "kaunsi", "kaise", "kitna", "kitne", "kyu", "kyun",
  "hai", "hain", "tha", "thi", "the", "ho", "hoga", "hogi", "honge", "hua", "hui",
  "aaj", "kal", "parso", "abhi", "batao", "bataiye", "batana", "dikhao", "dikhaiye", "sunao", "bolo", "bolna",
  "chahiye", "milega", "milta", "milegi", "milenge", "jaana", "jana", "aana", "karna", "kare", "karenge", "karo",
  "mein", "me", "main", "mai", "hum", "aap", "tum", "mera", "meri", "mere", "tera", "apna",
  "ke", "ki", "ka", "ko", "se", "pe", "par", "aur", "ya", "bhi", "nahi", "nhi", "mat", "kuch", "koi", "sab",
  "bhai", "yaar", "dost", "ji", "sir", "madam", "mam", "theek", "accha", "achha", "badhiya", "badiya",
  // Hindi Devanagari stop words
  "कब", "क्या", "कहाँ", "कहां", "कौन", "कैसे", "कितना", "कितने", "क्यों",
  "है", "हैं", "था", "थी", "थे", "हो", "होगा", "होगी", "का", "के", "की", "को", "में", "पर", "से", "और", "या", "भी",
  "आज", "कल", "परसों", "अभी", "बताओ", "बताइए", "दिखाओ", "दिखाइए", "चाहिए", "मिलेगा", "नहीं", "कुछ", "कोई",
  "इवेंट", "कार्यक्रम", "कॉन्सर्ट", "मेला", "माघे", "संक्रांति", "जोरथांग", "सिक्किम", "महोत्सव", "नयाबाजार", "प्रदर्शन",
  // Nepali stop words
  "कहिले", "कता", "छ", "छन्", "लाइ", "लाई", "मा", "कन्सर्ट"
]);

function extractSearchKeywords(query: string, extraStopWords: string[] = []): string[] {
  const qLower = query.toLowerCase().trim();
  if (!qLower) return [];
  const words = qLower.match(/[\p{L}\p{N}]+/gu) || [];
  const extraSet = new Set(extraStopWords);
  return words.filter((w) => w.length >= 3 && !COMMON_STOP_WORDS.has(w) && !extraSet.has(w));
}

export const AITools = {
  /**
   * Get events scheduled for today (start of day to end of day)
   */
  async getTodayEvents(): Promise<NormalizedEvent[]> {
    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    try {
      const events = await prisma.event.findMany({
        where: {
          date: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
        orderBy: { time: "asc" },
      });
      return events.map(mapPrismaEvent);
    } catch (e) {
      console.warn("DB getTodayEvents error:", e);
      return [];
    }
  },

  /**
   * Get upcoming events (date >= start of today). Returns genuine future DB events + upcoming seasonal festival activities.
   */
  async getUpcomingEvents(limit: number = 6): Promise<NormalizedEvent[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let futureDbEvents: NormalizedEvent[] = [];
    try {
      const futureEvents = await prisma.event.findMany({
        where: { date: { gte: today } },
        orderBy: { date: "asc" },
        take: limit,
      });
      futureDbEvents = futureEvents.map(mapPrismaEvent);
    } catch (e) {
      console.warn("DB getUpcomingEvents error:", e);
    }

    const upcomingActivities = festivalActivities.filter(
      (a) => new Date(a.date).getTime() >= today.getTime()
    );
    const combined = [...futureDbEvents, ...upcomingActivities];
    return combined.slice(0, limit);
  },

  /**
   * Get genuine past events strictly from before today (date < start of today), ordered chronologically.
   */
  async getPastEvents(limit: number = 25): Promise<NormalizedEvent[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let pastDb: NormalizedEvent[] = [];
    try {
      const past = await prisma.event.findMany({
        where: { date: { lt: today } },
        orderBy: { date: "asc" },
        take: limit,
      });
      pastDb = past.map(mapPrismaEvent);
    } catch (e) {
      console.warn("DB getPastEvents error:", e);
    }

    const pastActivities = festivalActivities.filter(
      (a) => new Date(a.date).getTime() < today.getTime()
    );
    return [...pastDb, ...pastActivities].slice(0, limit);
  },

  /**
   * Exact live inventory of past vs upcoming vs seasonal festival events (zero guessing).
   */
  async getEventInventory(): Promise<{
    allDbEvents: NormalizedEvent[];
    pastEvents: NormalizedEvent[];
    upcomingDbEvents: NormalizedEvent[];
    activities: NormalizedEvent[];
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let allDbEvents: NormalizedEvent[] = [];
    try {
      const rows = await prisma.event.findMany({
        orderBy: { date: "asc" },
      });
      allDbEvents = rows.map(mapPrismaEvent);
    } catch (e) {
      console.warn("DB getEventInventory error:", e);
    }

    const pastDb = allDbEvents.filter((e) => new Date(e.date).getTime() < today.getTime());
    const upcomingDbEvents = allDbEvents.filter((e) => new Date(e.date).getTime() >= today.getTime());
    const pastActivities = festivalActivities.filter((a) => new Date(a.date).getTime() < today.getTime());
    const upcomingActivities = festivalActivities.filter((a) => new Date(a.date).getTime() >= today.getTime());

    return {
      allDbEvents,
      pastEvents: [...pastDb, ...pastActivities],
      upcomingDbEvents,
      activities: upcomingActivities,
    };
  },

  /**
   * Search events across Prisma DB and festival activities
   */
  async searchEvents(params: {
    query?: string;
    category?: string;
    date?: string;
  }): Promise<NormalizedEvent[]> {
    const { query, category, date } = params;
    const qLower = (query || "").toLowerCase().trim();

    let dbEvents: NormalizedEvent[] = [];
    const keywords = extractSearchKeywords(qLower);

    // Handle phonetic STT variations (e.g. "shan" -> "shaan", "laure" -> "laurey", "tribeni" -> "triveni")
    const expandedKeywords = [...keywords];
    if (expandedKeywords.includes("shan") && !expandedKeywords.includes("shaan")) {
      expandedKeywords.push("shaan");
    }
    if (expandedKeywords.includes("laure") && !expandedKeywords.includes("laurey")) {
      expandedKeywords.push("laurey");
    }
    if (expandedKeywords.includes("tribeni") && !expandedKeywords.includes("triveni")) {
      expandedKeywords.push("triveni");
    }

    if (expandedKeywords.length === 0 && !date) {
      return [];
    }

    try {
      const whereClause: any = {};

      if (expandedKeywords.length > 0) {
        const orConditions: any[] = [];
        for (const kw of expandedKeywords) {
          orConditions.push({ title: { contains: kw, mode: "insensitive" } });
          orConditions.push({ description: { contains: kw, mode: "insensitive" } });
        }
        whereClause.OR = orConditions;
      }

      if (date) {
        const parsed = new Date(date);
        if (!isNaN(parsed.getTime())) {
          const startOfDay = new Date(parsed);
          startOfDay.setHours(0, 0, 0, 0);
          const endOfDay = new Date(parsed);
          endOfDay.setHours(23, 59, 59, 999);
          whereClause.date = {
            gte: startOfDay,
            lte: endOfDay,
          };
        }
      }

      const events = await prisma.event.findMany({
        where: whereClause,
        orderBy: { date: "asc" },
      });
      dbEvents = events.map(mapPrismaEvent);
    } catch (e) {
      console.warn("Prisma search failed, using activities:", e);
    }

    // Match in festival activities database
    const matchedActivities = festivalActivities.filter((act) => {
      if (expandedKeywords.length === 0 && !qLower) return false;
      const actText = `${act.title} ${act.description} ${act.venueName || ""} ${act.category || ""}`.toLowerCase();
      if (expandedKeywords.some((kw) => actText.includes(kw))) return true;
      if (qLower.includes("gold cup") || qLower.includes("football") || qLower.includes("गोल्ड कप") || qLower.includes("फुटबल")) {
        return act.id === "act-4";
      }
      if (qLower.includes("aarati") || qLower.includes("aarti") || qLower.includes("आरती") || qLower.includes("त्रिवेणी") || qLower.includes("triveni") || qLower.includes("tribeni") || qLower.includes("holy dip")) {
        return act.id === "act-1";
      }
      if (qLower.includes("saras") || qLower.includes("सरस")) {
        return act.id === "act-7";
      }
      if (qLower.includes("bangey") || qLower.includes("बंगेय")) {
        return act.id === "act-8";
      }
      if (qLower.includes("flower") || qLower.includes("floriculture") || qLower.includes("agri") || qLower.includes("फूल") || qLower.includes("कृषि")) {
        return act.id === "act-5";
      }
      if (qLower.includes("food") || qLower.includes("cuisine") || qLower.includes("खाद्य") || qLower.includes("खाना") || qLower.includes("khana")) {
        return act.id === "act-10";
      }
      if (qLower.includes("adventure") || qLower.includes("rafting") || qLower.includes("र्याफ्टिङ")) {
        return act.id === "act-6";
      }
      return false;
    });

    let combined = [...dbEvents, ...matchedActivities];
    if (category && category !== "all") {
      combined = combined.filter(
        (e) => e.category?.toLowerCase() === category.toLowerCase()
      );
    }
    return combined;
  },

  /**
   * Get single event details by ID
   */
  async getEventDetails(eventId: string): Promise<NormalizedEvent | null> {
    if (!eventId || typeof eventId !== "string") return null;
    const act = festivalActivities.find((a) => a.id === eventId);
    if (act) return act;
    try {
      const event = await prisma.event.findUnique({
        where: { id: eventId },
      });
      return event ? mapPrismaEvent(event) : null;
    } catch {
      return null;
    }
  },

  /**
   * Get event schedule for specific date or all dates
   */
  async getEventSchedule(date?: string): Promise<NormalizedEvent[]> {
    let dbEvents: NormalizedEvent[] = [];
    try {
      let whereClause: any = {};
      if (date) {
        const parsed = new Date(date);
        if (!isNaN(parsed.getTime())) {
          const startOfDay = new Date(parsed);
          startOfDay.setHours(0, 0, 0, 0);
          const endOfDay = new Date(parsed);
          endOfDay.setHours(23, 59, 59, 999);
          whereClause.date = { gte: startOfDay, lte: endOfDay };
        }
      }

      const events = await prisma.event.findMany({
        where: whereClause,
        orderBy: { date: "asc" },
      });
      dbEvents = events.map(mapPrismaEvent);
    } catch {
      // ignore
    }
    return [...dbEvents, ...festivalActivities];
  },

  /**
   * CMS Blogs: Search blogs by title or content.
   * Pass empty string "" to list recent blogs; non-empty query with 0 valid keywords returns [].
   */
  async searchBlogs(query: string, limit: number = 4): Promise<CMSBlogItem[]> {
    const q = query.trim().toLowerCase();
    const keywords = extractSearchKeywords(q, ["blog", "blogs", "post", "posts", "article", "articles", "story", "stories", "ब्लॉग", "लेख"]);

    if (q.length > 0 && keywords.length === 0) {
      return [];
    }

    try {
      let whereClause: any = undefined;
      if (keywords.length > 0) {
        whereClause = {
          OR: keywords.flatMap((kw) => [
            { title: { contains: kw, mode: "insensitive" } },
            { content: { contains: kw, mode: "insensitive" } },
          ]),
        };
      }

      const blogs = await prisma.blog.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        take: limit,
      });

      return blogs.map((b) => ({
        id: b.id,
        title: b.title,
        slug: b.slug,
        excerpt: b.content.replace(/<[^>]*>?/gm, "").substring(0, 180) + "...",
        coverImage: b.coverImage,
        createdAt: b.createdAt.toISOString(),
      }));
    } catch (e) {
      console.warn("CMS searchBlogs error:", e);
      return [];
    }
  },

  /**
   * CMS Blogs: Get recent blog posts
   */
  async getRecentBlogs(limit: number = 4): Promise<CMSBlogItem[]> {
    return this.searchBlogs("", limit);
  },

  /**
   * CMS News: Search news announcements by title or content.
   * Pass empty string "" to list recent news; non-empty query with 0 valid keywords returns [].
   */
  async searchNews(query: string, limit: number = 4): Promise<CMSNewsItem[]> {
    const q = query.trim().toLowerCase();
    const keywords = extractSearchKeywords(q, ["news", "announcement", "announcements", "notice", "notices", "update", "updates", "समाचार", "सूचना", "खबर"]);

    if (q.length > 0 && keywords.length === 0) {
      return [];
    }

    try {
      let whereClause: any = undefined;
      if (keywords.length > 0) {
        whereClause = {
          OR: keywords.flatMap((kw) => [
            { title: { contains: kw, mode: "insensitive" } },
            { content: { contains: kw, mode: "insensitive" } },
          ]),
        };
      }

      const news = await prisma.news.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        take: limit,
      });

      return news.map((n) => ({
        id: n.id,
        title: n.title,
        content: n.content,
        eventDate: n.eventDate ? n.eventDate.toISOString() : null,
        createdAt: n.createdAt.toISOString(),
      }));
    } catch (e) {
      console.warn("CMS searchNews error:", e);
      return [];
    }
  },

  /**
   * CMS News: Get latest announcements
   */
  async getEventAnnouncements(limit: number = 5): Promise<CMSNewsItem[]> {
    return this.searchNews("", limit);
  },

  /**
   * Homestays & Stays: Fetch live DB accommodations with fallback to static data.
   */
  async getAllAccommodations(): Promise<Homestay[]> {
    try {
      const rows = await prisma.accommodation.findMany({
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      });
      if (rows.length > 0) {
        return rows.map((r, idx) => ({
          id: r.sortOrder || idx + 1,
          slug: r.slug,
          name: r.name,
          address: r.address,
          area: (r.area as AccommodationArea | null) || undefined,
          rooms: r.rooms,
          roomCount: r.roomCount,
          contactName: r.contactName || undefined,
          contact: r.contact,
          type: r.type === "homestay" ? "homestay" : "hotel",
          description: r.description,
          amenities: r.amenities,
          remarks: r.remarks || undefined,
          highlights: r.highlights,
          stayGuidance: r.stayGuidance || undefined,
        }));
      }
    } catch {
      // Fallback safely to bundled canonical list
    }
    return ALL_ACCOMMODATIONS;
  },

  /**
   * Homestays & Stays: Search accommodations by name, address, area, contactName, or amenities.
   * Set fallbackToFeatured=false when checking general/unknown queries to avoid false matches!
   */
  async searchHomestays(
    query: string,
    limit: number = 4,
    fallbackToFeatured: boolean = true
  ): Promise<Homestay[]> {
    const all = await this.getAllAccommodations();
    const homestaysOnly = all.filter((item) => item.type === "homestay");
    const q = query.toLowerCase().trim();
    if (!q) {
      return fallbackToFeatured
        ? (homestaysOnly.length > 0 ? homestaysOnly : HOMESTAYS).slice(0, limit)
        : [];
    }

    const keywords = extractSearchKeywords(q, [
      "stay", "stays", "staying", "homestay", "homestays", "hotel", "hotels", "lodge", "lodges",
      "accommodation", "place", "places", "room", "rooms", "cottage", "cottages", "retreat",
      "रुकने", "ठहरने", "होटल", "होमस्टे", "कमरा", "लॉज", "rukna", "rukne", "theharne"
    ]);

    const wantsHotel = /\b(hotel|hotels|lodge|lodges|retreat|होटल|लॉज)\b/i.test(q);
    const wantsHomestay = /\b(homestay|homestays|cottage|cottages|होमस्टे)\b/i.test(q);

    if (keywords.length === 0) {
      if (!fallbackToFeatured) return [];
      if (wantsHotel && !wantsHomestay) {
        return all.filter((item) => item.type === "hotel").slice(0, limit);
      }
      return all.slice(0, limit);
    }

    const matches = all.filter((item) => {
      const text = `${item.name} ${item.address} ${item.area || ""} ${item.contactName || ""} ${item.description} ${item.amenities.join(" ")}`.toLowerCase();
      return keywords.some((kw) => text.includes(kw));
    });

    if (matches.length > 0) {
      if (wantsHotel && !wantsHomestay) {
        const hotelMatches = matches.filter((m) => m.type === "hotel");
        if (hotelMatches.length > 0) return hotelMatches.slice(0, limit);
      }
      if (wantsHomestay && !wantsHotel) {
        const hsMatches = matches.filter((m) => m.type === "homestay");
        if (hsMatches.length > 0) return hsMatches.slice(0, limit);
      }
      return matches.slice(0, limit);
    }

    if (!fallbackToFeatured) return [];
    if (wantsHotel && !wantsHomestay) {
      return all.filter((item) => item.type === "hotel").slice(0, limit);
    }
    return all.slice(0, limit);
  },

  /**
   * Homestays: Get featured homestays
   */
  getFeaturedHomestays(limit: number = 4): Homestay[] {
    return HOMESTAYS.slice(0, limit);
  },

  /**
   * Cross-CMS Unified Search: Strictly checks Events, Blogs, News, Venues, and Homestays without blind fallbacks!
   */
  async searchAllCMS(query: string): Promise<{
    events: NormalizedEvent[];
    blogs: CMSBlogItem[];
    news: CMSNewsItem[];
    venues: VenueData[];
    homestays: Homestay[];
  }> {
    const [events, blogs, news, homestays] = await Promise.all([
      this.searchEvents({ query }),
      this.searchBlogs(query, 2),
      this.searchNews(query, 2),
      this.searchHomestays(query, 2, false),
    ]);

    const venues = this.searchVenues(query);

    return {
      events,
      blogs,
      news,
      venues,
      homestays,
    };
  },

  getEventCategories(): string[] {
    return [
      "Festivals",
      "Cultural",
      "Music",
      "Sports",
      "Community",
      "Tourism",
      "Spiritual",
      "Culinary",
      "Adventure",
      "Agriculture",
      "Commerce",
    ];
  },

  getVenues(): VenueData[] {
    return VENUES;
  },

  getVenueDetails(venueId: string): VenueData | null {
    return findVenueById(venueId) || null;
  },

  searchVenues(query: string): VenueData[] {
    return searchVenues(query);
  },

  async getEventLocation(eventId: string): Promise<{
    eventId: string;
    eventTitle: string;
    venue: VenueData | null;
  } | null> {
    const event = await this.getEventDetails(eventId);
    if (!event) return null;
    const venue = event.venueId ? findVenueById(event.venueId) || null : null;
    return {
      eventId: event.id,
      eventTitle: event.title,
      venue,
    };
  },

  getDirectionsInformation(origin: string, venueId: string = "venue-main-stage"): any {
    const venue = findVenueById(venueId) || VENUES[0];
    return getDirectionsPreview(origin || "Siliguri", venue);
  },
};
