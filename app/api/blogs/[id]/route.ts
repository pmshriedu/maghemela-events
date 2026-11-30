import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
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
    const blog = await prisma.blog.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
    });

    if (!blog) {
      return jsonWithCors({ error: "Blog not found" }, { status: 404 });
    }

    return jsonWithCors({
      id: blog.id,
      title: blog.title,
      slug: blog.slug,
      content: blog.content,
      coverImage:
        blog.coverImage ||
        "https://res.cloudinary.com/dsyos47kf/image/upload/v1768015519/maghey-sankranti-mela/dvqrcbavp7cioye9evuo.jpg",
      createdAt: blog.createdAt.toISOString(),
      updatedAt: blog.updatedAt.toISOString(),
    });
  } catch (error: any) {
    console.error("Error fetching single blog:", error);
    return jsonWithCors({ error: "Failed to fetch blog" }, { status: 500 });
  }
}

