import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { mapPrismaEvent } from "@/lib/ai/tools";
import { jsonWithCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request: NextRequest) {
  try {
    const rawEvents = await prisma.event.findMany();
    const mapped = rawEvents.map(mapPrismaEvent);

    const counts: Record<string, number> = {};
    for (const e of mapped) {
      const cat = e.category || "Cultural";
      counts[cat] = (counts[cat] || 0) + 1;
    }

    const defaultCategories = [
      { key: "all", label: "All Events", icon: "sparkles", count: rawEvents.length },
      { key: "music", label: "Music & Concerts", icon: "musical-notes", count: counts["Music"] || 0 },
      { key: "cultural", label: "Cultural Heritage", icon: "color-palette", count: counts["Cultural"] || 0 },
      { key: "spiritual", label: "Spiritual & Rituals", icon: "water", count: counts["Spiritual"] || 0 },
      { key: "sports", label: "Sports & Games", icon: "trophy", count: counts["Sports"] || 0 },
      { key: "culinary", label: "Food & Cuisine", icon: "restaurant", count: counts["Culinary"] || 0 },
      { key: "adventure", label: "Adventure & Tourism", icon: "compass", count: counts["Adventure"] || 0 },
      { key: "commerce", label: "Commerce & Crafts", icon: "storefront", count: counts["Commerce"] || 0 },
      { key: "agriculture", label: "Agriculture & Flowers", icon: "leaf", count: counts["Agriculture"] || 0 },
    ];

    return jsonWithCors(defaultCategories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    return jsonWithCors({ error: "Failed to fetch categories" }, { status: 500 });
  }
}

