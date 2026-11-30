import { NextRequest } from "next/server";
import { VENUES, searchVenues } from "@/lib/venues-data";
import { prisma } from "@/lib/prisma";
import { mapPrismaEvent } from "@/lib/ai/tools";
import { jsonWithCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");

    const venues = query ? searchVenues(query) : VENUES;
    const rawEvents = await prisma.event.findMany();
    const mappedEvents = rawEvents.map(mapPrismaEvent);

    const enriched = venues.map((v) => {
      const venueEvents = mappedEvents.filter((e) => e.venueId === v.id);
      return {
        ...v,
        eventsCount: venueEvents.length,
        upcomingEvents: venueEvents.slice(0, 3),
      };
    });

    return jsonWithCors(enriched);
  } catch (error) {
    console.error("Error fetching venues:", error);
    return jsonWithCors({ error: "Failed to fetch venues" }, { status: 500 });
  }
}

