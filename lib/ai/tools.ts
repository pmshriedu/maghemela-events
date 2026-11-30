import { prisma } from "@/lib/prisma";
import { VENUES, findVenueById, searchVenues, getDirectionsPreview, VenueData } from "@/lib/venues-data";
import { ALL_ACCOMMODATIONS, HOMESTAYS, Homestay } from "@/lib/homestays-data";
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
  const now = new Date();
  const isPast = eventDate.getTime() < now.getTime();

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
   * Get upcoming events (date >= today). If none found in future, returns the latest events from CMS.
   */
  async getUpcomingEvents(limit: number = 6): Promise<NormalizedEvent[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let dbEvents: NormalizedEvent[] = [];
    try {
      // 1. First look for future events
      const futureEvents = await prisma.event.findMany({
        where: { date: { gte: today } },
        orderBy: { date: "asc" },
        take: limit,
      });

      if (futureEvents.length > 0) {
        dbEvents = futureEvents.map(mapPrismaEvent);
      } else {
        // 2. If no future events exist in DB, fetch all CMS events
        const allEvents = await prisma.event.findMany({
          orderBy: { date: "asc" },
          take: limit,
        });
        dbEvents = allEvents.map(mapPrismaEvent);
      }
    } catch (e) {
      console.warn("DB getUpcomingEvents fallback:", e);
    }

    const combined = [...dbEvents, ...festivalActivities.slice(0, 4)];
    return combined.slice(0, limit);
  },

  /**
   * Get past events from CMS (date < today)
   */
  async getPastEvents(limit: number = 10): Promise<NormalizedEvent[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    try {
      const past = await prisma.event.findMany({
        where: { date: { lt: today } },
        orderBy: { date: "asc" },
        take: limit,
      });
      if (past.length > 0) {
        return past.map(mapPrismaEvent);
      }
      // If none match lt today, return all CMS events
      const all = await prisma.event.findMany({
        orderBy: { date: "asc" },
        take: limit,
      });
      return all.map(mapPrismaEvent);
    } catch (e) {
      console.warn("DB getPastEvents error:", e);
      return [];
    }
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
    const stopWords = new Set([
      "when", "what", "where", "which", "who", "whom", "whose", "how",
      "is", "are", "was", "were", "be", "been", "being", "do", "does", "did", "have", "has", "had",
      "the", "a", "an", "and", "or", "in", "on", "at", "to", "for", "of", "with", "from", "by", "about",
      "event", "events", "concert", "concerts", "live", "show", "shows", "performing", "performance", "timing", "time", "date", "venue", "details",
      "mela", "maghe", "maghey", "sankranti", "jorethang", "sikkim", "nayabazar", "festival", "festivals", "fest",
      "play", "playing", "come", "coming", "sing", "singing", "perform", "performs", "there", "any", "anyone", "tell", "show",
      "कब", "क्या", "कहाँ", "कैसे", "है", "हैं", "था", "थी", "का", "के", "की", "को", "में", "पर", "होगा", "होगी", "इवेंट", "कार्यक्रम", "कॉन्सर्ट",
      "मेला", "माघे", "संक्रांति", "जोरथांग", "सिक्किम", "महोत्सव", "नयाबाजार", "प्रदर्शन",
      "कहिले", "कता", "छ", "छन्", "हो", "को", "का", "लाई", "मा", "कन्सर्ट", "कार्यक्रम"
    ]);
    const words = qLower.match(/[\p{L}\p{N}]+/gu) || [];
    const keywords = words.filter((w) => w.length >= 3 && !stopWords.has(w));

    if (keywords.length === 0 && !date) {
      return [];
    }

    try {
      const whereClause: any = {};

      if (keywords.length > 0) {
        const orConditions: any[] = [];
        for (const kw of keywords) {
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
      if (keywords.length === 0 && !qLower) return false;
      const actText = `${act.title} ${act.description} ${act.venueName || ""} ${act.category || ""}`.toLowerCase();
      if (keywords.some((kw) => actText.includes(kw))) return true;
      if (qLower.includes("gold cup") || qLower.includes("football") || qLower.includes("गोल्ड कप") || qLower.includes("फुटबल")) {
        return act.id === "act-4";
      }
      if (qLower.includes("aarati") || qLower.includes("aarti") || qLower.includes("आरती") || qLower.includes("त्रिवेणी") || qLower.includes("triveni") || qLower.includes("holy dip")) {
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
      if (qLower.includes("food") || qLower.includes("cuisine") || qLower.includes("खाद्य") || qLower.includes("खाना")) {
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
   * CMS Blogs: Search blogs by title or content
   */
  async searchBlogs(query: string, limit: number = 4): Promise<CMSBlogItem[]> {
    const q = query.trim().toLowerCase();
    const stopWords = new Set(["tell", "about", "what", "where", "search", "show", "give", "blog", "blogs", "post", "posts", "article", "articles", "story", "stories", "the", "a", "an", "is", "are", "in", "on", "of", "and", "or", "to", "for", "ब्लॉग", "लेख", "के", "बारे", "में", "बताओ"]);
    const words = q.match(/[\p{L}\p{N}]+/gu) || [];
    const keywords = words.filter((w) => w.length >= 3 && !stopWords.has(w));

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
   * CMS News: Search news announcements by title or content
   */
  async searchNews(query: string, limit: number = 4): Promise<CMSNewsItem[]> {
    const q = query.trim().toLowerCase();
    const stopWords = new Set(["tell", "about", "what", "where", "search", "show", "give", "news", "announcement", "announcements", "notice", "notices", "update", "updates", "the", "a", "an", "is", "are", "in", "on", "of", "and", "or", "to", "for", "समाचार", "सूचना", "खबर", "के", "बारे", "में", "बताओ"]);
    const words = q.match(/[\p{L}\p{N}]+/gu) || [];
    const keywords = words.filter((w) => w.length >= 3 && !stopWords.has(w));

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
   * Homestays & Stays: Search accommodations by name, address, or amenities
   */
  searchHomestays(query: string, limit: number = 4): Homestay[] {
    const q = query.toLowerCase().trim();
    if (!q) return HOMESTAYS.slice(0, limit);

    const stopWords = new Set(["where", "can", "stay", "stays", "staying", "any", "homestay", "homestays", "hotel", "hotels", "place", "places", "room", "rooms", "find", "how", "what", "is", "the", "in", "at", "for", "me", "to", "and", "or", "का", "के", "की", "में", "पर", "रुकने", "ठहरने", "कहाँ", "मिलेगा", "होटल", "होमस्टे"]);
    const words = q.match(/[\p{L}\p{N}]+/gu) || [];
    const keywords = words.filter((w) => w.length >= 3 && !stopWords.has(w));

    if (keywords.length === 0) {
      return HOMESTAYS.slice(0, limit);
    }

    const matches = ALL_ACCOMMODATIONS.filter((item) => {
      const text = `${item.name} ${item.address} ${item.description} ${item.amenities.join(" ")}`.toLowerCase();
      return keywords.some((kw) => text.includes(kw));
    });

    return matches.length > 0 ? matches.slice(0, limit) : HOMESTAYS.slice(0, limit);
  },

  /**
   * Homestays: Get featured homestays
   */
  getFeaturedHomestays(limit: number = 4): Homestay[] {
    return HOMESTAYS.slice(0, limit);
  },

  /**
   * Cross-CMS Unified Search: Checks Events, Blogs, News, Venues, and Homestays
   */
  async searchAllCMS(query: string): Promise<{
    events: NormalizedEvent[];
    blogs: CMSBlogItem[];
    news: CMSNewsItem[];
    venues: VenueData[];
    homestays: Homestay[];
  }> {
    const [events, blogs, news] = await Promise.all([
      this.searchEvents({ query }),
      this.searchBlogs(query, 2),
      this.searchNews(query, 2),
    ]);

    const venues = this.searchVenues(query);
    const homestays = this.searchHomestays(query, 2);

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
