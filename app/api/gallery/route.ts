import { NextRequest } from "next/server";
import { jsonWithCors, handleOptions } from "@/lib/cors";
import galleryData from "@/lib/gallery-data.json";

export async function OPTIONS() {
  return handleOptions();
}

export const GALLERY_ITEMS = galleryData;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!, 10) : undefined;

  // Temporarily hide unfinalized gallery2027new1.png poster
  let items = GALLERY_ITEMS.filter((item) => item.id !== "maghe-2027-new1");

  if (category && category !== "all") {
    const q = category.toLowerCase();
    items = items.filter((item) => item.category.toLowerCase() === q);
  }

  if (limit && limit > 0) {
    items = items.slice(0, limit);
  }

  return jsonWithCors(items);
}
