import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonWithCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!, 10) : undefined;

    const blogs = await prisma.blog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    const mapped = blogs.map((b) => ({
      id: b.id,
      title: b.title,
      slug: b.slug,
      content: b.content,
      excerpt: b.content.slice(0, 160) + "...",
      coverImage:
        b.coverImage ||
        "https://res.cloudinary.com/dsyos47kf/image/upload/v1768015519/maghey-sankranti-mela/dvqrcbavp7cioye9evuo.jpg",
      createdAt: b.createdAt.toISOString(),
      updatedAt: b.updatedAt.toISOString(),
    }));

    return jsonWithCors(mapped);
  } catch (error: any) {
    console.error("Error fetching blogs:", error);
    return jsonWithCors({ error: "Failed to fetch blogs" }, { status: 500 });
  }
}

