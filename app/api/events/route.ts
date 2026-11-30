import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { mapPrismaEvent } from "@/lib/ai/tools";
import { jsonWithCors, handleOptions } from "@/lib/cors";
import festivalActivities from "@/lib/festival-activities.json";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const featured = searchParams.get("featured");
    const sortBy = searchParams.get("sortBy") || "date_asc";
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!, 10) : undefined;
    const page = searchParams.get("page") ? parseInt(searchParams.get("page")!, 10) : 1;
    const mobileFormat = searchParams.get("format") === "mobile";

    let whereClause: any = {};

    if (query && query.trim()) {
      whereClause.OR = [
        { title: { contains: query.trim(), mode: "insensitive" } },
        { description: { contains: query.trim(), mode: "insensitive" } },
      ];
    }

    let orderBy: any = { date: "asc" };
    if (sortBy === "date_desc") {
      orderBy = { date: "desc" };
    } else if (sortBy === "title_asc") {
      orderBy = { title: "asc" };
    }

    const take = limit && limit > 0 ? limit : undefined;
    const skip = limit && page > 1 ? (page - 1) * limit : undefined;

    const rawEvents = await prisma.event.findMany({
      where: whereClause,
      orderBy,
      take,
      skip,
    });

    // If caller is the legacy website homepage carousel without special params
    if (!query && !category && !status && !featured && !mobileFormat) {
      return jsonWithCors(rawEvents);
    }

    let mapped = rawEvents.map(mapPrismaEvent);

    // Merge in festival activities from the website
    let activities = (festivalActivities as any[]).map((act) => ({
      id: act.id,
      title: act.title,
      description: act.description,
      time: act.time,
      date: act.date,
      displayDate: act.displayDate,
      image: act.image,
      venueName: act.venueName,
      category: act.category,
    }));

    if (query && query.trim()) {
      const q = query.trim().toLowerCase();
      activities = activities.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q)
      );
    }

    let allEvents = [...mapped, ...activities];

    if (category && category !== "all") {
      const q = category.toLowerCase();
      allEvents = allEvents.filter(
        (e) => (e.category || "").toLowerCase() === q
      );
    }

    if (featured === "true") {
      // Return featured events
      allEvents = allEvents.slice(0, 5);
    }

    if (limit && limit > 0) {
      allEvents = allEvents.slice(0, limit);
    }

    return jsonWithCors(allEvents);
  } catch (error) {
    console.error("Error fetching events:", error);
    return jsonWithCors(
      { error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}
