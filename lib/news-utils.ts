/**
 * Validates and normalizes an optional external URL for news items.
 * Accepts only http:// or https:// URLs; returns null for empty or invalid input.
 */
export function normalizeNewsLink(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }

  return null;
}

export function getNewsLinkLabel(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    if (host.includes("facebook.com") || host.includes("fb.watch")) {
      return "Watch Press Video";
    }
    if (host.includes("youtube.com") || host.includes("youtu.be")) {
      return "Watch Video";
    }
    if (host.includes("instagram.com")) {
      return "View on Instagram";
    }
    return "Open Official Link";
  } catch {
    return "Open Link";
  }
}
