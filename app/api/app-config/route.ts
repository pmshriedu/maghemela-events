import { NextResponse } from "next/server";
import { getAppSettings } from "@/lib/app-settings";
import { jsonWithCors, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

/**
 * Public dynamic app configuration endpoint.
 * Fetched by the Maghe mobile app on launch to synchronize voice keys and settings.
 */
export async function GET() {
  try {
    const s = getAppSettings();
    return jsonWithCors({
      success: true,
      config: {
        appName: "Maghe",
        festivalName: "Maghey Sankranti Mela 2027",
        dates: "15-21 January 2027",
        location: "Jorethang Nayabazar, Sikkim",
        voice: {
          enabled: false,
          // Sarvam config commented out / disabled (using ElevenLabs Convai widget)
          // sarvamApiKey: s.sarvamApiKey,
          // sttModel: s.sarvamSttModel,
          // ttsModel: s.sarvamTtsModel,
          speakers: {
            en: s.defaultSpeakerEn,
            hi: s.defaultSpeakerHi,
            ne: s.defaultSpeakerHi,
          },
          ollamaUrl: s.ollamaUrl,
          ollamaModel: s.ollamaModel,
          temperature: s.ollamaTemperature,
          maxTokens: s.maxOutputTokens,
        },
        features: {
          offlineMap: s.offlineMapEnabled,
          autoPlayback: s.autoAudioPlayback,
          maintenanceMode: s.maintenanceMode,
        },
        announcementBanner: s.announcementBanner,
        updatedAt: s.updatedAt,
      },
    });
  } catch (error: any) {
    return jsonWithCors(
      { success: false, error: error.message || "Failed to fetch app config" },
      { status: 500 }
    );
  }
}
