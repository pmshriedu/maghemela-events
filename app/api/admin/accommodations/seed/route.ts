import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ALL_ACCOMMODATIONS } from "@/lib/homestays-data";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (
      !session ||
      !(session as any).user ||
      (session as any).user.role !== "ADMIN"
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let created = 0;
    let updated = 0;

    for (let i = 0; i < ALL_ACCOMMODATIONS.length; i++) {
      const item = ALL_ACCOMMODATIONS[i];
      const existing = await prisma.accommodation.findUnique({
        where: { slug: item.slug },
        select: { id: true },
      });

      if (existing) {
        // Sync metadata without overwriting admin-uploaded images
        await prisma.accommodation.update({
          where: { slug: item.slug },
          data: {
            name: item.name,
            type: item.type,
            address: item.address,
            area: item.area ?? null,
            rooms: item.rooms,
            roomCount: item.roomCount,
            contactName: item.contactName ?? null,
            contact: item.contact,
            amenities: item.amenities,
            description: item.description,
            remarks: item.remarks ?? null,
            highlights: item.highlights ?? [],
            stayGuidance: item.stayGuidance ?? null,
            sortOrder: i + 1,
          },
        });
        updated += 1;
      } else {
        await prisma.accommodation.create({
          data: {
            slug: item.slug,
            name: item.name,
            type: item.type,
            address: item.address,
            area: item.area ?? null,
            rooms: item.rooms,
            roomCount: item.roomCount,
            contactName: item.contactName ?? null,
            contact: item.contact,
            amenities: item.amenities,
            description: item.description,
            remarks: item.remarks ?? null,
            highlights: item.highlights ?? [],
            stayGuidance: item.stayGuidance ?? null,
            mainImage: item.mainImage ?? null,
            galleryImages: item.galleryImages ?? [],
            sortOrder: i + 1,
          },
        });
        created += 1;
      }
    }

    revalidatePath("/");
    revalidatePath("/homestays");

    return NextResponse.json({
      success: true,
      created,
      updated,
      total: ALL_ACCOMMODATIONS.length,
    });
  } catch (error) {
    console.error("Error syncing default stays:", error);
    return NextResponse.json(
      { error: "Failed to sync default accommodations" },
      { status: 500 }
    );
  }
}
