import { NextRequest } from "next/server";
import { getAppSettings, saveAppSettings } from "@/lib/app-settings";
import { clearTTSCache } from "@/lib/voice/tts-provider";
import { jsonWithCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET() {
  try {
    const settings = getAppSettings();
    return jsonWithCors({
      success: true,
      data: {
        settings,
      },
    });
  } catch (error: any) {
    return jsonWithCors(
      { success: false, error: error.message || "Failed to load app settings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const updated = saveAppSettings(body);
    // Invalidate TTS cache immediately so new voice/key takes effect instantly in chatbot
    clearTTSCache();
    return jsonWithCors({
      success: true,
      message: "App settings updated successfully",
      data: updated,
    });
  } catch (error: any) {
    return jsonWithCors(
      { success: false, error: error.message || "Failed to save app settings" },
      { status: 500 }
    );
  }
}
