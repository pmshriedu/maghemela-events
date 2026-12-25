import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `stay-${Date.now()}`;
}

function normalizeStringArray(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
  }
  if (typeof input === "string") {
    return input
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

async function ensureAdminSession() {
  const session = await getServerSession(authOptions);
  if (
    !session ||
    !(session as any).user ||
    (session as any).user.role !== "ADMIN"
  ) {
    return false;
  }
  return true;
}

export async function GET() {
  try {
    if (!(await ensureAdminSession())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const accommodations = await prisma.accommodation.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    return NextResponse.json(accommodations);
  } catch (error) {
    console.error("Error fetching accommodations:", error);
    return NextResponse.json(
      { error: "Failed to fetch accommodations" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await ensureAdminSession())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      slug,
      type,
      address,
      area,
      rooms,
      roomCount,
      contactName,
      contact,
      description,
      remarks,
      stayGuidance,
      amenities,
      highlights,
      mainImage,
      galleryImages,
      sortOrder,
    } = body;

    if (!name || !address || !rooms || !description) {
      return NextResponse.json(
        { error: "Name, address, rooms, and description are required" },
        { status: 400 }
      );
    }

    const baseSlug = slugify(slug || name);
    let uniqueSlug = baseSlug;
    let suffix = 1;
    while (
      await prisma.accommodation.findUnique({ where: { slug: uniqueSlug } })
    ) {
      suffix += 1;
      uniqueSlug = `${baseSlug}-${suffix}`;
    }

    const maxSort = await prisma.accommodation.aggregate({
      _max: { sortOrder: true },
    });

    const parsedRoomCount =
      typeof roomCount === "number"
        ? roomCount
        : parseInt(String(roomCount || rooms).replace(/\D/g, ""), 10) || 0;

    const created = await prisma.accommodation.create({
      data: {
        slug: uniqueSlug,
        name: String(name).trim(),
        type: type === "homestay" ? "homestay" : "hotel",
        address: String(address).trim(),
        area: area ? String(area).trim() : null,
        rooms: String(rooms).trim(),
        roomCount: parsedRoomCount,
        contactName: contactName ? String(contactName).trim() : null,
        contact: contact ? String(contact).trim() : "",
        description: String(description).trim(),
        remarks: remarks ? String(remarks).trim() : null,
        stayGuidance: stayGuidance ? String(stayGuidance).trim() : null,
        amenities: normalizeStringArray(amenities),
        highlights: normalizeStringArray(highlights),
        mainImage: mainImage ? String(mainImage).trim() : null,
        galleryImages: normalizeStringArray(galleryImages),
        sortOrder:
          typeof sortOrder === "number"
            ? sortOrder
            : (maxSort._max.sortOrder ?? 0) + 1,
      },
    });

    revalidatePath("/");
    revalidatePath("/homestays");

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("Error creating accommodation:", error);
    return NextResponse.json(
      { error: "Failed to create accommodation" },
      { status: 500 }
    );
  }
}
