import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await ensureAdminSession())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const {
      name,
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

    const parsedRoomCount =
      typeof roomCount === "number"
        ? roomCount
        : parseInt(String(roomCount || rooms).replace(/\D/g, ""), 10) || 0;

    const updated = await prisma.accommodation.update({
      where: { id },
      data: {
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
        ...(typeof sortOrder === "number" ? { sortOrder } : {}),
      },
    });

    revalidatePath("/");
    revalidatePath("/homestays");

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating accommodation:", error);
    return NextResponse.json(
      { error: "Failed to update accommodation" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!(await ensureAdminSession())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    await prisma.accommodation.delete({
      where: { id },
    });

    revalidatePath("/");
    revalidatePath("/homestays");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting accommodation:", error);
    return NextResponse.json(
      { error: "Failed to delete accommodation" },
      { status: 500 }
    );
  }
}
