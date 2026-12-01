import { NextRequest } from "next/server";
import { handleOptions } from "@/lib/cors";
import { sarvamSTT } from "@/lib/voice/sarvam-stt";
import { processAssistantStream } from "@/lib/ai/assistant-engine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: NextRequest) {
  const encoder = new TextEncoder();

  const contentType = request.headers.get("content-type") || "";
  let messageText = "";
  let audioBuffer: Buffer | null = null;
  let filename = "voice.webm";
  let mimeType = "audio/webm";
  let conversationId: string | undefined;
  let includeAudio = true;

  try {
    if (contentType.includes("multipart/form-data")) {
      includeAudio = true;
      const formData = await request.formData();
      const file = (formData.get("file") || formData.get("audio")) as File | Blob | null;
      conversationId = (formData.get("conversationId") as string) || undefined;
      const textField = formData.get("message") as string | null;
      if (textField) messageText = textField.trim();

      if (file) {
        if (file.type) mimeType = file.type;
        if ("name" in file && typeof file.name === "string" && file.name) {
          filename = file.name;
        } else if (mimeType.includes("mp4")) {
          filename = "voice.mp4";
        } else if (mimeType.includes("wav")) {
          filename = "voice.wav";
        } else if (mimeType.includes("ogg")) {
          filename = "voice.ogg";
        }
        const ab = await file.arrayBuffer();
        audioBuffer = Buffer.from(ab);
      }
    } else if (contentType.includes("application/json")) {
      const body = await request.json();
      messageText = typeof body.message === "string" ? body.message.trim() : "";
      conversationId = body.conversationId;
      includeAudio = body.includeAudio === true;
    }
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message || "Invalid request payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!messageText && (!audioBuffer || audioBuffer.length === 0)) {
    return new Response(JSON.stringify({ error: "Audio or message is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (payload: any) => {
        if (request.signal.aborted) return;
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
        } catch {
          // stream already closed
        }
      };

      try {
        let sttLangHint: "en" | "hi" | undefined;

        // 1. Transcribe live speech via Sarvam Saaras v4 if audio payload provided
        if (audioBuffer && audioBuffer.length > 0 && !messageText) {
          const sttResult = await sarvamSTT.transcribeAudio(
            audioBuffer,
            filename,
            undefined,
            mimeType
          );

          if (sttResult.status === "error" || !sttResult.text) {
            sendEvent({
              type: "error",
              code: "empty_transcript",
              error: sttResult.error || "Could not catch speech clearly",
            });
            controller.close();
            return;
          }

          messageText = sttResult.text;
          sttLangHint = sttResult.language;
          sendEvent({
            type: "transcript",
            transcript: messageText,
            language: sttResult.language,
            style: sttResult.style,
          });
        }

        // 2. Stream Agent Brain (and Sarvam Bulbul Sanchita WebSocket TTS only when includeAudio=true for STS)
        await processAssistantStream(
          {
            message: messageText,
            conversationId,
            sttLangHint,
            includeAudio,
            isVoiceTurn: includeAudio,
          },
          (ev) => sendEvent(ev),
          request.signal
        );
      } catch (err: any) {
        if (!request.signal.aborted) {
          sendEvent({
            type: "error",
            error: err?.message || "Live stream error",
          });
        }
      } finally {
        try {
          controller.close();
        } catch {}
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
