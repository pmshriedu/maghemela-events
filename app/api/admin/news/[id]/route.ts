import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalizeNewsLink } from "@/lib/news-utils";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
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
    const now = new Date();

    let news;
    try {
      news = await prisma.news.update({
        where: { id },
        data: {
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
          UPDATE "News"
          SET "title" = ${title},
              "content" = ${content},
              "link" = ${normalizedLink},
              "eventDate" = ${eventDate},
              "updatedAt" = ${now}
          WHERE "id" = ${id}
          RETURNING *
        `;
        news = rows[0];
        if (!news) {
          return NextResponse.json({ error: "News article not found" }, { status: 404 });
        }
      } else {
        throw err;
      }
    }

    // Revalidate home page and news page to show updated news
    revalidatePath("/");
    revalidatePath("/news");

    return NextResponse.json(news);
  } catch (error) {
    console.error("Error updating news:", error);
    return NextResponse.json(
      { error: "Failed to update news" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    await prisma.news.delete({
      where: { id },
    });

    // Revalidate home page and news page to remove deleted news
    revalidatePath("/");
    revalidatePath("/news");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting news:", error);
    return NextResponse.json(
      { error: "Failed to delete news" },
      { status: 500 }
    );
  }
}
