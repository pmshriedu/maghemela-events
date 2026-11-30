import { NextRequest } from "next/server";
import { jsonWithCors, handleOptions } from "@/lib/cors";
import { costMonitor } from "@/lib/monitoring";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request: NextRequest) {
  const report = costMonitor.getReport();
  return jsonWithCors({
    success: true,
    data: report,
  });
}

