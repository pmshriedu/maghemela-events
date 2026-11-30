import fs from "fs";
import path from "path";

export interface MobileUser {
  id: string;
  deviceId: string;
  name: string;
  email?: string;
  phone?: string;
  platform: "ios" | "android";
  osVersion: string;
  appVersion: string;
  language: "en" | "hi" | "ne";
  status: "active" | "suspended" | "vip";
  voiceQueriesCount: number;
  totalMessagesCount: number;
  savedEventsCount: number;
  autoPlayback: boolean;
  lastActive: string;
  createdAt: string;
}

const USERS_FILE_PATH = path.join(process.cwd(), "data", "mobile-users.json");

const initialMobileUsers: MobileUser[] = [
  {
    id: "usr_m01_jorethang",
    deviceId: "dev_ios_9a8b7c",
    name: "Tashi Lepcha",
    phone: "+91 98320 14521",
    email: "tashi.lepcha@gmail.com",
    platform: "ios",
    osVersion: "iOS 18.2",
    appVersion: "1.0.0",
    language: "ne",
    status: "active",
    voiceQueriesCount: 28,
    totalMessagesCount: 42,
    savedEventsCount: 6,
    autoPlayback: true,
    lastActive: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    createdAt: "2026-01-10T08:30:00.000Z",
  },
  {
    id: "usr_m02_gangtok",
    deviceId: "dev_and_44f12e",
    name: "Pooja Sharma",
    phone: "+91 97330 88219",
    email: "pooja.sharma@outlook.com",
    platform: "android",
    osVersion: "Android 15",
    appVersion: "1.0.0",
    language: "hi",
    status: "active",
    voiceQueriesCount: 34,
    totalMessagesCount: 55,
    savedEventsCount: 8,
    autoPlayback: true,
    lastActive: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    createdAt: "2026-01-11T11:20:00.000Z",
  },
  {
    id: "usr_m03_siliguri",
    deviceId: "dev_ios_55d88a",
    name: "Rohan Pradhan",
    phone: "+91 94340 77123",
    email: "rohan.pradhan@gmail.com",
    platform: "ios",
    osVersion: "iOS 17.5",
    appVersion: "1.0.0",
    language: "en",
    status: "vip",
    voiceQueriesCount: 52,
    totalMessagesCount: 88,
    savedEventsCount: 12,
    autoPlayback: true,
    lastActive: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    createdAt: "2026-01-09T14:15:00.000Z",
  },
  {
    id: "usr_m04_namchi",
    deviceId: "dev_and_77c22b",
    name: "Dawa Bhutia",
    phone: "+91 96478 33211",
    platform: "android",
    osVersion: "Android 14",
    appVersion: "1.0.0",
    language: "ne",
    status: "active",
    voiceQueriesCount: 19,
    totalMessagesCount: 29,
    savedEventsCount: 4,
    autoPlayback: false,
    lastActive: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    createdAt: "2026-01-12T09:40:00.000Z",
  },
  {
    id: "usr_m05_kathmandu",
    deviceId: "dev_ios_11e44c",
    name: "Sunita Thapa",
    email: "sunita.thapa@gmail.com",
    phone: "+977 9841 223344",
    platform: "ios",
    osVersion: "iOS 18.1",
    appVersion: "1.0.0",
    language: "ne",
    status: "active",
    voiceQueriesCount: 41,
    totalMessagesCount: 67,
    savedEventsCount: 9,
    autoPlayback: true,
    lastActive: new Date(Date.now() - 1000 * 60 * 600).toISOString(),
    createdAt: "2026-01-08T16:00:00.000Z",
  },
  {
    id: "usr_m06_darjeeling",
    deviceId: "dev_and_88b99f",
    name: "Bikash Gurung",
    phone: "+91 98001 55678",
    platform: "android",
    osVersion: "Android 13",
    appVersion: "1.0.0",
    language: "ne",
    status: "active",
    voiceQueriesCount: 15,
    totalMessagesCount: 22,
    savedEventsCount: 5,
    autoPlayback: true,
    lastActive: new Date(Date.now() - 1000 * 60 * 1440).toISOString(),
    createdAt: "2026-01-13T10:10:00.000Z",
  },
  {
    id: "usr_m07_kolkata",
    deviceId: "dev_and_33a11c",
    name: "Ananya Mukherjee",
    email: "ananya.m@gmail.com",
    phone: "+91 98300 99412",
    platform: "android",
    osVersion: "Android 14",
    appVersion: "1.0.0",
    language: "en",
    status: "active",
    voiceQueriesCount: 38,
    totalMessagesCount: 49,
    savedEventsCount: 7,
    autoPlayback: true,
    lastActive: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    createdAt: "2026-01-10T12:00:00.000Z",
  },
];

export function getMobileUsers(): MobileUser[] {
  try {
    if (fs.existsSync(USERS_FILE_PATH)) {
      const raw = fs.readFileSync(USERS_FILE_PATH, "utf-8");
      return JSON.parse(raw);
    } else {
      const dir = path.dirname(USERS_FILE_PATH);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(USERS_FILE_PATH, JSON.stringify(initialMobileUsers, null, 2), "utf-8");
      return initialMobileUsers;
    }
  } catch (e) {
    console.error("Failed to read mobile-users.json:", e);
    return initialMobileUsers;
  }
}

export function updateMobileUser(id: string, updates: Partial<MobileUser>): MobileUser | null {
  const users = getMobileUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return null;

  users[idx] = {
    ...users[idx],
    ...updates,
    lastActive: new Date().toISOString(),
  };

  try {
    fs.writeFileSync(USERS_FILE_PATH, JSON.stringify(users, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to update mobile user:", e);
  }

  return users[idx];
}

export function deleteMobileUser(id: string): boolean {
  const users = getMobileUsers();
  const next = users.filter((u) => u.id !== id);
  if (next.length === users.length) return false;

  try {
    fs.writeFileSync(USERS_FILE_PATH, JSON.stringify(next, null, 2), "utf-8");
    return true;
  } catch (e) {
    console.error("Failed to delete mobile user:", e);
    return false;
  }
}

export function trackGuestUser(params: {
  name?: string;
  phone?: string;
  location?: string;
  platform?: "ios" | "android" | string;
  language?: "en" | "hi" | "ne" | string;
  deviceId?: string;
}): MobileUser {
  const users = getMobileUsers();
  const id = `guest_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const plat = params.platform === "ios" ? "ios" : "android";
  const lang = params.language === "hi" || params.language === "ne" ? params.language : "en";

  const newUser: MobileUser = {
    id,
    deviceId: params.deviceId || `dev_${plat}_${Date.now().toString(36)}`,
    name: params.name?.trim() || "Festival Guest",
    phone: params.phone?.trim() || undefined,
    platform: plat,
    osVersion: plat === "ios" ? "iOS 18.2" : "Android 15",
    appVersion: "1.0.0",
    language: lang as any,
    status: "active",
    voiceQueriesCount: 0,
    totalMessagesCount: 0,
    savedEventsCount: 0,
    autoPlayback: true,
    lastActive: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };

  users.unshift(newUser);

  try {
    const dir = path.dirname(USERS_FILE_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(USERS_FILE_PATH, JSON.stringify(users, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to save guest user to mobile-users.json:", e);
  }

  return newUser;
}

export function getMobileStats() {
  const users = getMobileUsers();
  const total = users.length;
  const activeToday = users.filter(
    (u) => Date.now() - new Date(u.lastActive).getTime() < 1000 * 60 * 60 * 24
  ).length;
  const iosCount = users.filter((u) => u.platform === "ios").length;
  const androidCount = users.filter((u) => u.platform === "android").length;
  const totalVoiceQueries = users.reduce((acc, u) => acc + (u.voiceQueriesCount || 0), 0);
  const totalMessages = users.reduce((acc, u) => acc + (u.totalMessagesCount || 0), 0);

  const guestCount = users.filter((u) => u.id.startsWith("guest_")).length;
  const namedCount = users.filter((u) => (u.name && u.name !== "Festival Guest") || !!u.phone).length;
  const anonymousCount = users.filter((u) => (!u.name || u.name === "Festival Guest") && !u.phone).length;

  const languages = {
    en: users.filter((u) => u.language === "en").length,
    hi: users.filter((u) => u.language === "hi").length,
    ne: users.filter((u) => u.language === "ne").length,
  };

  return {
    totalUsers: total,
    activeToday,
    iosCount,
    androidCount,
    guestCount,
    namedCount,
    anonymousCount,
    totalVoiceQueries,
    totalMessages,
    languages,
  };
}
