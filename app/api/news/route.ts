import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonWithCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request: NextRequest) {
  try {
    const news = await prisma.news.findMany({
      orderBy: { createdAt: "desc" },
    });

    const mapped = news.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.content,
      category: "announcement",
      date: n.createdAt.toISOString(),
      eventDate: n.eventDate ? n.eventDate.toISOString() : null,
      priority: "high",
      read: false,
    }));

    return jsonWithCors(mapped);
  } catch (error) {
    console.error("Error fetching news/announcements:", error);
    return jsonWithCors({ error: "Failed to fetch announcements" }, { status: 500 });
  }
}

