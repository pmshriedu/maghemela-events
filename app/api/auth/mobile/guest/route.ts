import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonWithCors, handleOptions } from "@/lib/cors";
import { trackGuestUser } from "@/lib/mobile-users";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { name, phone, location, platform, language, deviceId, purpose } = body;

    // 1. Track in high-performance mobile-users registry for Admin Dashboard
    const mobileUser = trackGuestUser({
      name: name?.trim() || undefined,
      phone: phone?.trim() || undefined,
      location: location || "Jorethang, Sikkim",
      platform: platform || "ios",
      language: language || "en",
      deviceId: deviceId,
    });

    // 2. Also record in database visitor table if available
    try {
      await prisma.visitor.create({
        data: {
          id: mobileUser.id,
          name: mobileUser.name,
          phone: mobileUser.phone || "Not Provided",
          location: location || "Jorethang, Sikkim",
          purpose: purpose || "General Festival Visit",
          source: `Maghe App (${mobileUser.platform.toUpperCase()})`,
          isAnonymous: !name,
          timestamp: new Date(),
        },
      });
    } catch (dbErr) {
      console.warn("Prisma visitor registration warning (proceeding):", dbErr);
    }

    return jsonWithCors({
      success: true,
      user: {
        id: mobileUser.id,
        name: mobileUser.name,
        phone: mobileUser.phone,
        location: location || "Jorethang, Sikkim",
        purpose: purpose || "General Festival Visit",
        platform: mobileUser.platform,
        role: "GUEST",
      },
      token: `guest_${mobileUser.id}`,
    });
  } catch (error: any) {
    console.error("Guest registration error:", error);
    return jsonWithCors(
      { success: false, error: "Failed to register guest" },
      { status: 500 }
    );
  }
}

