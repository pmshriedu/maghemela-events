import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ALL_ACCOMMODATIONS,
  AccommodationArea,
  Homestay,
} from "@/lib/homestays-data";
import { jsonWithCors, handleOptions } from "@/lib/cors";

export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET() {
  try {
    const rows = await prisma.accommodation.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    if (rows.length > 0) {
      const mapped: Homestay[] = rows.map((r, idx) => ({
        id: r.sortOrder || idx + 1,
        dbId: r.id,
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
        mainImage: r.mainImage || null,
        galleryImages: Array.isArray(r.galleryImages) ? r.galleryImages : [],
      }));

      return jsonWithCors({
        success: true,
        source: "database",
        count: mapped.length,
        data: mapped,
      });
    }
  } catch (err) {
    console.warn("Falling back to static accommodations data:", err);
  }

  return jsonWithCors({
    success: true,
    source: "fallback",
    count: ALL_ACCOMMODATIONS.length,
    data: ALL_ACCOMMODATIONS,
  });
}
