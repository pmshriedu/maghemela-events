import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalizeNewsLink } from "@/lib/news-utils";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    const rawLink = typeof body.link === "string" ? body.link.trim() : "";
    const normalizedLink = normalizeNewsLink(rawLink);
    if (rawLink && !normalizedLink) {
      return NextResponse.json(
        { error: "Link must be a valid http:// or https:// URL" },
        { status: 400 }
      );
    }

    const parsedDate = body.eventDate ? new Date(body.eventDate) : null;
    const eventDate =
      parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;
    const id = crypto.randomUUID();
    const now = new Date();

    let news;
    try {
      news = await prisma.news.create({
        data: {
          id,
          title,
          content,
          link: normalizedLink,
          eventDate,
          updatedAt: now,
        },
      });
    } catch (err) {
      // Fallback if long-lived dev server holds a pre-migration PrismaClient instance
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("Unknown argument") || msg.includes("PrismaClientValidationError")) {
        const rows = await prisma.$queryRaw<
          Array<{
            id: string;
            title: string;
            content: string;
            link: string | null;
            eventDate: Date | null;
            createdAt: Date;
            updatedAt: Date;
          }>
        >`
          INSERT INTO "News" ("id", "title", "content", "link", "eventDate", "createdAt", "updatedAt")
          VALUES (${id}, ${title}, ${content}, ${normalizedLink}, ${eventDate}, ${now}, ${now})
          RETURNING *
        `;
        news = rows[0];
      } else {
        throw err;
      }
    }

    // Revalidate home page and news page to show new news
    revalidatePath("/");
    revalidatePath("/news");

    return NextResponse.json(news);
  } catch (error) {
    console.error("Error creating news:", error);
    return NextResponse.json(
      { error: "Failed to create news" },
      { status: 500 }
    );
  }
}
