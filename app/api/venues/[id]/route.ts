import { NextRequest } from "next/server";
import { findVenueById, getDirectionsPreview } from "@/lib/venues-data";
import { prisma } from "@/lib/prisma";
import { mapPrismaEvent } from "@/lib/ai/tools";
import { jsonWithCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const venue = findVenueById(id);

    if (!venue) {
      return jsonWithCors({ error: "Venue not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const origin = searchParams.get("origin") || "Siliguri";

    const rawEvents = await prisma.event.findMany();
    const venueEvents = rawEvents.map(mapPrismaEvent).filter((e) => e.venueId === venue.id);
    const directions = getDirectionsPreview(origin, venue);

    return jsonWithCors({
      ...venue,
      events: venueEvents,
      directions,
    });
  } catch (error) {
    console.error("Error fetching single venue:", error);
    return jsonWithCors({ error: "Failed to fetch venue details" }, { status: 500 });
  }
}

