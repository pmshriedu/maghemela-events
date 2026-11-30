import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { mapPrismaEvent } from "@/lib/ai/tools";
import { findVenueById } from "@/lib/venues-data";
import { jsonWithCors, handleOptions } from "@/lib/cors";
import festivalActivities from "@/lib/festival-activities.json";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    let mapped: any = null;

    if (id.startsWith("act-")) {
      const act = (festivalActivities as any[]).find((a) => a.id === id);
      if (act) {
        let venueId = "venue-main-stage";
        let venueName = act.venueName || "Main Cultural Stage";
        const text = `${act.title} ${act.description}`.toLowerCase();
        if (text.includes("football") || text.includes("gold cup")) {
          venueId = "venue-football-stadium";
          venueName = "Jorethang Football Stadium";
        } else if (text.includes("aarati") || text.includes("river") || text.includes("confluence")) {
          venueId = "venue-river-confluence";
          venueName = "Sacred River Confluence";
        } else if (text.includes("agriculture") || text.includes("flower")) {
          venueId = "venue-agri-pavilion";
          venueName = "Agriculture Pavilion";
        } else if (text.includes("saras")) {
          venueId = "venue-saras-mela";
          venueName = "SARAS Mela Pavilion";
        } else if (text.includes("bangey")) {
          venueId = "venue-bangey-bazar";
          venueName = "Bangey Bazar 2.0";
        } else if (text.includes("food")) {
          venueId = "venue-food-court";
          venueName = "Himalayan Food Court";
        }

        mapped = {
          id: act.id,
          title: act.title,
          description: act.description,
          time: act.time,
          date: act.date,
          displayDate: act.displayDate,
          image: act.image,
          venueName,
          venueId,
          category: act.category,
        };
      }
    } else {
      const event = await prisma.event.findUnique({
        where: { id },
      });
      if (event) {
        mapped = mapPrismaEvent(event);
      }
    }

    if (!mapped) {
      return jsonWithCors({ error: "Event not found" }, { status: 404 });
    }

    const venue = mapped.venueId ? findVenueById(mapped.venueId) : null;

    return jsonWithCors({
      ...mapped,
      venue,
      schedule: [
        { time: mapped.time, activity: "Main Performance / Exhibition", location: mapped.venueName },
        { time: "9:00 PM", activity: "Evening Aarti & Concluding Ceremony", location: "Sacred River Confluence" },
      ],
      organizer: {
        name: "Maghey Sankranti Mela Celebration Committee",
        contact: "info@magheymela.com",
        phone: "+91 3595 257222",
      },
    });
  } catch (error) {
    console.error("Error fetching single event:", error);
    return jsonWithCors(
      { error: "Failed to fetch event details" },
      { status: 500 }
    );
  }
}

