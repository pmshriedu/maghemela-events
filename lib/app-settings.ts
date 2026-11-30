import fs from "fs";
import path from "path";

export interface AppSettings {
  voiceEnabled: boolean;
  sarvamApiKey: string;
  sarvamSttModel: string;
  sarvamTtsModel: string;
  defaultSpeakerEn: string;
  defaultSpeakerHi: string;
  ollamaUrl: string;
  ollamaModel: string;
  ollamaTemperature: number;
  maxOutputTokens: number;
  offlineMapEnabled: boolean;
  autoAudioPlayback: boolean;
  maintenanceMode: boolean;
  announcementBanner?: string;
  updatedAt: string;
}

const SETTINGS_FILE_PATH = path.join(process.cwd(), "data", "app-settings.json");

const defaultSettings: AppSettings = {
  voiceEnabled: true,
  sarvamApiKey: process.env.SARVAM_API_KEY || "sk_jpdvbown_mMApCZNqMGbOrvmjvWFC2A7v",
  sarvamSttModel: "saaras:v4",
  sarvamTtsModel: "bulbul:v4-flash",
  defaultSpeakerEn: "sanchita_en_companion",
  defaultSpeakerHi: "sanchita_hi_assistant",
  ollamaUrl: process.env.OLLAMA_URL || "https://ai.jotish.tech",
  ollamaModel: process.env.OLLAMA_MODEL || "qwen3:1.7b",
  ollamaTemperature: 0.2,
  maxOutputTokens: 250,
  offlineMapEnabled: true,
  autoAudioPlayback: true,
  maintenanceMode: false,
  announcementBanner: "Welcome to Maghey Sankranti Mela 2027! Check out the live stage lineup.",
  updatedAt: new Date().toISOString(),
};

export function getAppSettings(): AppSettings {
  try {
    if (fs.existsSync(SETTINGS_FILE_PATH)) {
      const raw = fs.readFileSync(SETTINGS_FILE_PATH, "utf-8");
      const parsed = JSON.parse(raw);
      return { ...defaultSettings, ...parsed };
    }
  } catch (e) {
    console.error("Failed to read app-settings.json, using defaults:", e);
  }
  return defaultSettings;
}

export function saveAppSettings(newSettings: Partial<AppSettings>): AppSettings {
  const current = getAppSettings();
  const updated: AppSettings = {
    ...current,
    ...newSettings,
    updatedAt: new Date().toISOString(),
  };

  try {
    const dir = path.dirname(SETTINGS_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(SETTINGS_FILE_PATH, JSON.stringify(updated, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to write app-settings.json:", e);
  }

  return updated;
}
