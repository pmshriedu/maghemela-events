import { NextRequest } from "next/server";
import { jsonWithCors, handleOptions } from "@/lib/cors";
import { conversationStore } from "@/lib/ai/context";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const state = conversationStore.getOrCreate(id);
  return jsonWithCors({
    success: true,
    data: state,
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deleted = conversationStore.delete(id);
  return jsonWithCors({
    success: true,
    deleted,
  });
}

