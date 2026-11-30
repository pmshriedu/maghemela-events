import { NextRequest } from "next/server";
import { jsonWithCors, handleOptions } from "@/lib/cors";
import { conversationStore } from "@/lib/ai/context";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request: NextRequest) {
  return jsonWithCors({
    success: true,
    message: "Active conversation endpoint",
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const state = conversationStore.getOrCreate(body.conversationId, body.language || "en");
  return jsonWithCors({
    success: true,
    data: state,
  });
}

