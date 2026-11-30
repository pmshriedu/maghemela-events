import { NextRequest, NextResponse } from "next/server";
import { getMobileUsers, updateMobileUser, getMobileStats } from "@/lib/mobile-users";
import { jsonWithCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.toLowerCase().trim();
    const platform = searchParams.get("platform");
    const language = searchParams.get("language");

    let users = getMobileUsers();

    if (search) {
      users = users.filter(
        (u) =>
          u.name.toLowerCase().includes(search) ||
          (u.email && u.email.toLowerCase().includes(search)) ||
          (u.phone && u.phone.includes(search)) ||
          u.deviceId.toLowerCase().includes(search)
      );
    }

    if (platform && platform !== "all") {
      users = users.filter((u) => u.platform === platform);
    }

    if (language && language !== "all") {
      users = users.filter((u) => u.language === language);
    }

    const stats = getMobileStats();

    return jsonWithCors({
      success: true,
      data: {
        users,
        stats,
      },
    });
  } catch (error: any) {
    return jsonWithCors(
      { success: false, error: error.message || "Failed to load mobile users" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, updates } = body;

    if (!id || !updates) {
      return jsonWithCors(
        { success: false, error: "User ID and updates are required" },
        { status: 400 }
      );
    }

    const updated = updateMobileUser(id, updates);
    if (!updated) {
      return jsonWithCors(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    return jsonWithCors({
      success: true,
      message: "Mobile user updated successfully",
      data: updated,
    });
  } catch (error: any) {
    return jsonWithCors(
      { success: false, error: error.message || "Failed to update user" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return jsonWithCors(
        { success: false, error: "User ID is required" },
        { status: 400 }
      );
    }

    const { deleteMobileUser } = await import("@/lib/mobile-users");
    const ok = deleteMobileUser(id);

    if (!ok) {
      return jsonWithCors(
        { success: false, error: "User not found or could not be deleted" },
        { status: 404 }
      );
    }

    return jsonWithCors({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error: any) {
    return jsonWithCors(
      { success: false, error: error.message || "Failed to delete user" },
      { status: 500 }
    );
  }
}
