"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Mic,
  MicOff,
  Send,
  X,
  Calendar,
  Clock,
  ChevronRight,
  Loader2,
  MapPin,
  ExternalLink,
  Music,
  AudioLines,
  PhoneCall,
  PhoneOff,
  MessageSquare,
  MessagesSquare,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DynamicFestivalMap } from "@/components/map/dynamic-festival-map";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  speechText?: string;
  language?: "en" | "hi";
  timestamp: Date;
  actions?: Array<{
    type: string;
    route?: string;
    venueId?: string;
    label: string;
  }>;
  relatedEvents?: Array<{
    id: string;
    title: string;
    date: string;
    time?: string;
    venueName?: string;
    venueId?: string;
    category?: string;
    image?: string | null;
  }>;
  showMap?: boolean;
  venueId?: string;
}

type LiveCallState = "idle" | "listening" | "hearing" | "thinking" | "speaking" | "muted";

const QUICK_PROMPTS = [
  "Past festival concerts",
  "How many events total?",
  "When is Shaan performing?",
  "Where to stay in Jorethang?",
];

// Tiny silent WAV data URI used to unlock mobile iOS/Android media playback on user gesture
const SILENT_UNLOCK_WAV =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

function formatInlineText(text: string): React.ReactNode {
  const clean = text
    .replace(/(^|\s)\*([A-Za-z0-9 &/\-_.,?!'"]+)\*\*(?=\s|$|:)/g, "$1**$2**")
    .replace(/(^|\s)\*\*([A-Za-z0-9 &/\-_.,?!'"]+)\*(?!\*)(?=\s|$|:)/g, "$1**$2**");

  const parts = clean.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold text-gray-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function renderFormattedContent(content: string, isUser: boolean) {
  if (isUser) {
    return <div className="whitespace-pre-wrap">{content}</div>;
  }

  const lines = content.split("\n");

  return (
    <div className="space-y-1.5 text-[13px] leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }

        const isHeading =
          (trimmed.startsWith("**") && trimmed.endsWith("**")) ||
          (trimmed.startsWith("*") && trimmed.endsWith("**")) ||
          trimmed.startsWith("### ") ||
          (trimmed.endsWith(":") && trimmed.length < 60 && !trimmed.includes("http") && !trimmed.includes("/"));

        if (isHeading) {
          const headerText = trimmed
            .replace(/^###\s*/, "")
            .replace(/^\*+/, "")
            .replace(/\*+$/, "")
            .replace(/:$/, "");

          return (
            <div
              key={idx}
              className="font-extrabold text-amber-950 text-xs sm:text-sm tracking-tight pt-2 pb-1 border-b border-amber-200/80 mt-2 first:mt-0"
            >
              <span>{headerText}</span>
            </div>
          );
        }

        const lower = trimmed.toLowerCase();
        if (
          lower.startsWith("artist / event:") ||
          lower.startsWith("artist:") ||
          lower.startsWith("event:") ||
          lower.startsWith("• artist / event:") ||
          lower.startsWith("• **artist / event**:")
        ) {
          const titleText = trimmed.replace(/^[•\-*]\s*/, "").replace(/\*+/g, "");
          return (
            <div
              key={idx}
              className="font-bold text-amber-950 text-xs sm:text-sm bg-amber-100/80 px-2.5 py-1 rounded-lg mt-2 flex items-center gap-1.5 border border-amber-200 shadow-2xs"
            >
              <Music className="h-3.5 w-3.5 text-amber-700 shrink-0" />
              <span>{titleText}</span>
            </div>
          );
        }

        const isDetailField =
          lower.startsWith("*date") ||
          lower.startsWith("**date") ||
          lower.startsWith("date & time:") ||
          lower.startsWith("• date") ||
          lower.startsWith("*venue") ||
          lower.startsWith("**venue") ||
          lower.startsWith("venue:") ||
          lower.startsWith("• venue") ||
          lower.startsWith("*highlights") ||
          lower.startsWith("**highlights") ||
          lower.startsWith("highlights:") ||
          lower.startsWith("• highlights");

        if (isDetailField) {
          const cleanedField = trimmed
            .replace(/^[•\-]\s*/, "")
            .replace(/^\*([^*]+)\*\*/, "**$1**");

          return (
            <div key={idx} className="text-xs text-gray-700 pl-3 flex items-start gap-1.5 py-0.5">
              <span className="text-amber-500 font-bold text-sm leading-none shrink-0">•</span>
              <span className="flex-1">{formatInlineText(cleanedField)}</span>
            </div>
          );
        }

        if (trimmed.startsWith("•") || trimmed.startsWith("-") || trimmed.startsWith("*")) {
          const bulletText = trimmed.replace(/^[•\-*]\s*/, "");
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5 my-0.5">
              <span className="text-amber-600 font-bold text-sm leading-tight shrink-0 select-none">
                •
              </span>
              <span className="flex-1 text-gray-800">{formatInlineText(bulletText)}</span>
            </div>
          );
        }

        return (
          <p key={idx} className="text-gray-800">
            {formatInlineText(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

export default function FloatingVoiceAgent() {
  const [isOpen, setIsOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-1",
      role: "assistant",
      language: "en",
      speechText:
        "Namaste! I am Maghe AI, your festival guide for Maghey Sankranti Mela in Jorethang. Ask me in chat or start a Live Call anytime.",
      content:
        "Namaste! I'm **Maghe AI**, your official concierge for **Maghey Sankranti Mela** in Jorethang, Sikkim.\n\n• Ask me about **concerts, past events, Jan 15–21 schedules, stage maps, or homestays** in English, हिंदी, or Hinglish.\n• Want hands-free voice? Tap **Live Call** below to speak directly with Sanchita.",
      timestamp: new Date(),
    },
  ]);

  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Live Call Mode State (Hands-free Speech-to-Speech via Sarvam AI)
  const [isLiveCallMode, setIsLiveCallMode] = useState(false);
  const [liveCallState, setLiveCallState] = useState<LiveCallState>("idle");
  const [micLevel, setMicLevel] = useState(0);
  const [liveUserCaption, setLiveUserCaption] = useState("");
  const [liveAssistantCaption, setLiveAssistantCaption] = useState("");
  const [liveLatestAssistantMsg, setLiveLatestAssistantMsg] = useState<Message | null>(null);

  // Persistent HTML5 Audio element primed synchronously on user gesture (critical for iOS & Android sound)
  const persistentAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioQueueRef = useRef<Array<{ base64: string; format: string; messageId?: string }>>([]);
  const isQueuePlayingRef = useRef<boolean>(false);
  const streamCompletedRef = useRef<boolean>(true);
  const activeBlobUrlRef = useRef<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Refs for Live Call VAD & Barge-in
  const isLiveCallRef = useRef<boolean>(false);
  const liveCallStateRef = useRef<LiveCallState>("idle");
  const liveStreamRef = useRef<MediaStream | null>(null);
  const vadIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const vadRecorderRef = useRef<MediaRecorder | null>(null);
  const vadChunksRef = useRef<Blob[]>([]);
  const isVadSpeakingRef = useRef<boolean>(false);
  const vadSpeechTicksRef = useRef<number>(0);
  const vadBargeTicksRef = useRef<number>(0);
  const vadSilenceMsRef = useRef<number>(0);
  const vadUtteranceStartRef = useRef<number>(0);
  const speakingPhaseStartedAtRef = useRef<number>(0);
  const playGenerationRef = useRef<number>(0);
  const activeAbortRef = useRef<AbortController | null>(null);
  const conversationIdRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);

  const setSyncedLiveCallState = useCallback((next: LiveCallState) => {
    if (next === "speaking" && liveCallStateRef.current !== "speaking") {
      speakingPhaseStartedAtRef.current = Date.now();
    }
    liveCallStateRef.current = next;
    setLiveCallState(next);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const audio = new Audio();
        audio.preload = "auto";
        audio.setAttribute("playsinline", "true");
        audio.setAttribute("webkit-playsinline", "true");
        persistentAudioRef.current = audio;
      } catch {}
    }

    return () => {
      if (vadIntervalRef.current) clearInterval(vadIntervalRef.current);
      stopAllAudioAndStreams();
      if (liveStreamRef.current) {
        liveStreamRef.current.getTracks().forEach((t) => t.stop());
        liveStreamRef.current = null;
      }
      if (audioCtxRef.current) {
        try {
          audioCtxRef.current.close().catch(() => {});
        } catch {}
        audioCtxRef.current = null;
      }
    };
  }, []);

  const cleanTextForSpeech = (rawText: string) => {
    return rawText
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\(\/[^)]*\)/g, "")
      .replace(/[*#_`]/g, "")
      .replace(/[•\-]/g, " ")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/\s+/g, " ")
      .trim();
  };

  const getPreferredRecorderMime = () => {
    if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported) {
      return "";
    }
    const candidates = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4",
      "audio/ogg;codecs=opus",
      "audio/wav",
    ];
    for (const mime of candidates) {
      if (MediaRecorder.isTypeSupported(mime)) {
        return mime;
      }
    }
    return "";
  };

  const unlockAudioContext = () => {
    try {
      if (typeof window === "undefined") return null;
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  };

  // Synchronously prime BOTH persistent HTML5 Audio and Web Audio API on user gesture
  const primeAudio = useCallback(() => {
    if (typeof window === "undefined") return;

    try {
      if (!persistentAudioRef.current) {
        const audio = new Audio();
        audio.preload = "auto";
        audio.setAttribute("playsinline", "true");
        audio.setAttribute("webkit-playsinline", "true");
        persistentAudioRef.current = audio;
      }
      const audio = persistentAudioRef.current;
      if (audio && audio.paused && (!audio.src || audio.src === SILENT_UNLOCK_WAV)) {
        audio.src = SILENT_UNLOCK_WAV;
        const p = audio.play();
        if (p !== undefined) {
          p.then(() => {
            audio.pause();
            audio.currentTime = 0;
          }).catch(() => {});
        }
      }
    } catch {}

    try {
      const ctx = unlockAudioContext();
      if (ctx) {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      }
    } catch {}
  }, []);

  const base64ToBytes = (b64: string) => {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  };

  const stopAudio = useCallback(() => {
    playGenerationRef.current += 1;
    audioQueueRef.current = [];
    isQueuePlayingRef.current = false;

    if (currentSourceRef.current) {
      try {
        currentSourceRef.current.stop();
        currentSourceRef.current.disconnect();
      } catch {}
      currentSourceRef.current = null;
    }
    if (persistentAudioRef.current) {
      try {
        persistentAudioRef.current.onended = null;
        persistentAudioRef.current.onerror = null;
        persistentAudioRef.current.pause();
        persistentAudioRef.current.currentTime = 0;
      } catch {}
    }
    if (activeBlobUrlRef.current) {
      try {
        URL.revokeObjectURL(activeBlobUrlRef.current);
      } catch {}
      activeBlobUrlRef.current = null;
    }
  }, []);

  const stopAllAudioAndStreams = useCallback(() => {
    if (activeAbortRef.current) {
      try {
        activeAbortRef.current.abort();
      } catch {}
      activeAbortRef.current = null;
    }
    stopAudio();
  }, [stopAudio]);

  // Play queued Sarvam Sanchita audio clips gaplessly on mobile & desktop
  const playNextFromQueue = useCallback(async () => {
    const myGen = playGenerationRef.current;

    if (audioQueueRef.current.length === 0) {
      isQueuePlayingRef.current = false;

      // In Live Call mode, automatically transition back to listening once Sanchita finishes speaking
      if (isLiveCallRef.current && streamCompletedRef.current && liveCallStateRef.current === "speaking") {
        setSyncedLiveCallState("listening");
      }
      return;
    }

    isQueuePlayingRef.current = true;
    const item = audioQueueRef.current.shift()!;
    if (isLiveCallRef.current && liveCallStateRef.current !== "muted") {
      setSyncedLiveCallState("speaking");
    }

    try {
      const bytes = base64ToBytes(item.base64);
      const blob = new Blob([bytes], { type: item.format || "audio/mpeg" });
      const blobUrl = URL.createObjectURL(blob);
      if (myGen !== playGenerationRef.current) {
        URL.revokeObjectURL(blobUrl);
        return;
      }
      if (activeBlobUrlRef.current) {
        try {
          URL.revokeObjectURL(activeBlobUrlRef.current);
        } catch {}
      }
      activeBlobUrlRef.current = blobUrl;

      let audio = persistentAudioRef.current;
      if (!audio) {
        audio = new Audio();
        audio.setAttribute("playsinline", "true");
        audio.setAttribute("webkit-playsinline", "true");
        persistentAudioRef.current = audio;
      }

      audio.src = blobUrl;
      audio.currentTime = 0;
      audio.volume = 1.0;

      const onClipFinish = () => {
        if (activeBlobUrlRef.current === blobUrl) {
          try {
            URL.revokeObjectURL(blobUrl);
          } catch {}
          activeBlobUrlRef.current = null;
        }
        if (myGen !== playGenerationRef.current) return;
        playNextFromQueue();
      };

      audio.onended = onClipFinish;
      audio.onerror = onClipFinish;

      try {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          await playPromise;
        }
        return;
      } catch (html5Err) {
        // If cancelled by barge-in/stopAudio, exit immediately without launching Web Audio fallback
        if (myGen !== playGenerationRef.current) return;
        console.warn("HTML5 audio clip blocked, attempting Web Audio fallback:", html5Err);
      }

      if (myGen !== playGenerationRef.current) return;

      // Secondary Web Audio API fallback
      const ctx = audioCtxRef.current || unlockAudioContext();
      if (ctx) {
        if (ctx.state === "suspended") {
          await ctx.resume().catch(() => {});
        }
        if (myGen !== playGenerationRef.current) return;
        const bufferCopy = bytes.buffer.slice(0);
        const audioBuffer = await new Promise<AudioBuffer>((resolve, reject) => {
          ctx.decodeAudioData(bufferCopy, resolve, reject);
        });
        if (myGen !== playGenerationRef.current) return;
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        currentSourceRef.current = source;
        source.onended = onClipFinish;
        source.start(0);
        return;
      }

      if (myGen === playGenerationRef.current) {
        onClipFinish();
      }
    } catch (err) {
      if (myGen !== playGenerationRef.current) return;
      console.error("Audio queue playback error:", err);
      playNextFromQueue();
    }
  }, [setSyncedLiveCallState]);

  const enqueueAudioClip = useCallback(
    (base64: string, format: string = "audio/mpeg", messageId?: string) => {
      if (!base64) return;
      audioQueueRef.current.push({ base64, format, messageId });
      if (!isQueuePlayingRef.current) {
        playNextFromQueue();
      }
    },
    [playNextFromQueue]
  );

  // Unified Streaming Turn Executor -> consumes /api/assistant/live-stream (STS audio or pure text chat)
  const executeStreamingTurn = useCallback(
    async (opts: {
      audioBlob?: Blob;
      mimeType?: string;
      textMessage?: string;
      fromLiveCall?: boolean;
    }) => {
      const { audioBlob, mimeType = "audio/webm", textMessage, fromLiveCall = false } = opts;

      if (activeAbortRef.current) {
        try {
          activeAbortRef.current.abort();
        } catch {}
      }
      const abortCtrl = new AbortController();
      activeAbortRef.current = abortCtrl;

      stopAudio();
      streamCompletedRef.current = false;
      setIsLoading(true);
      if (fromLiveCall) {
        setSyncedLiveCallState("thinking");
        setLiveAssistantCaption("");
      }

      const userMsgId = `user-${Date.now()}`;
      const assistantMsgId = `assistant-${Date.now() + 1}`;
      let streamedText = "";
      let detectedLang: "en" | "hi" = "en";
      let msgMeta: Partial<Message> = {};
      let addedAssistantPlaceholder = false;

      if (textMessage) {
        setMessages((prev) => [
          ...prev,
          {
            id: userMsgId,
            role: "user",
            content: textMessage,
            timestamp: new Date(),
          },
        ]);
        if (fromLiveCall) setLiveUserCaption(textMessage);
      }

      try {
        let fetchRes: Response;
        if (audioBlob) {
          const ext = mimeType.includes("mp4")
            ? "mp4"
            : mimeType.includes("ogg")
            ? "ogg"
            : mimeType.includes("wav")
            ? "wav"
            : "webm";
          const fd = new FormData();
          fd.append("file", audioBlob, `voice.${ext}`);
          if (conversationIdRef.current) {
            fd.append("conversationId", conversationIdRef.current);
          }
          fetchRes = await fetch("/api/assistant/live-stream", {
            method: "POST",
            body: fd,
            signal: abortCtrl.signal,
          });
        } else {
          fetchRes = await fetch("/api/assistant/live-stream", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: textMessage,
              conversationId: conversationIdRef.current,
              includeAudio: false,
            }),
            signal: abortCtrl.signal,
          });
        }

        if (!fetchRes.ok || !fetchRes.body) {
          throw new Error(`Stream error HTTP ${fetchRes.status}`);
        }

        const reader = fetchRes.body.getReader();
        const decoder = new TextDecoder();
        let sseBuffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          sseBuffer += decoder.decode(value, { stream: true });

          const blocks = sseBuffer.split("\n\n");
          sseBuffer = blocks.pop() || "";

          for (const block of blocks) {
            const line = block.trim();
            if (!line.startsWith("data:")) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr) continue;

            let ev: any;
            try {
              ev = JSON.parse(jsonStr);
            } catch {
              continue;
            }

            if (ev.type === "transcript") {
              if (fromLiveCall) setLiveUserCaption(ev.transcript);
              setMessages((prev) => [
                ...prev,
                {
                  id: userMsgId,
                  role: "user",
                  content: ev.transcript,
                  timestamp: new Date(),
                },
              ]);
            } else if (ev.type === "metadata") {
              if (ev.conversationId) setConversationId(ev.conversationId);
              detectedLang = ev.language === "hi" ? "hi" : "en";
              msgMeta = {
                language: detectedLang,
                actions: ev.actions || [],
                relatedEvents: ev.relatedEvents || [],
                showMap:
                  Boolean(ev.showMap) ||
                  ev.intent === "app_map" ||
                  ev.intent === "get_directions_information" ||
                  Boolean(ev.venueId),
                venueId: ev.venueId,
              };

              if (!addedAssistantPlaceholder) {
                addedAssistantPlaceholder = true;
                setIsLoading(false);
                const initMsg: Message = {
                  id: assistantMsgId,
                  role: "assistant",
                  content: "",
                  timestamp: new Date(),
                  ...msgMeta,
                };
                setMessages((prev) => [...prev, initMsg]);
                if (fromLiveCall) setLiveLatestAssistantMsg(initMsg);
              }
            } else if (ev.type === "text_delta" && ev.delta) {
              streamedText += ev.delta;
              if (fromLiveCall) setLiveAssistantCaption(streamedText);

              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, content: streamedText } : m
                )
              );
            } else if (ev.type === "audio_chunk" && ev.audioBase64) {
              if (fromLiveCall) {
                enqueueAudioClip(ev.audioBase64, ev.format || "audio/mpeg", assistantMsgId);
              }
            } else if (ev.type === "done") {
              const finalText = ev.message || streamedText;
              const finalMsg: Message = {
                id: assistantMsgId,
                role: "assistant",
                content: finalText,
                speechText: ev.speechText,
                timestamp: new Date(),
                ...msgMeta,
              };

              setMessages((prev) =>
                prev.map((m) => (m.id === assistantMsgId ? finalMsg : m))
              );
              if (fromLiveCall) {
                setLiveAssistantCaption(ev.speechText || finalText);
                setLiveLatestAssistantMsg(finalMsg);
              }
            } else if (ev.type === "error") {
              if (ev.code === "empty_transcript") {
                if (fromLiveCall && isLiveCallRef.current) {
                  setSyncedLiveCallState("listening");
                  return;
                }
                throw new Error("Could not understand voice clearly");
              }
              throw new Error(ev.error || "Assistant stream failed");
            }
          }
        }

        streamCompletedRef.current = true;
        // If no audio chunks were produced (e.g. voice muted), return to listening cleanly
        if (fromLiveCall && isLiveCallRef.current && !isQueuePlayingRef.current && audioQueueRef.current.length === 0) {
          setSyncedLiveCallState("listening");
        }
      } catch (err: any) {
        if (err?.name === "AbortError") {
          streamCompletedRef.current = true;
          return;
        }
        streamCompletedRef.current = true;
        const fallbackMsg = audioBlob
          ? "I couldn't catch that clearly. Please speak again in English, Hindi, or Hinglish."
          : "Sorry, I could not connect right now. Please try again.";

        if (!fromLiveCall) {
          setMessages((prev) => [
            ...prev,
            {
              id: `err-${Date.now()}`,
              role: "assistant",
              language: "en",
              content: fallbackMsg,
              timestamp: new Date(),
            },
          ]);
        } else if (isLiveCallRef.current) {
          setLiveAssistantCaption(fallbackMsg);
          setSyncedLiveCallState("listening");
        }
      } finally {
        if (activeAbortRef.current === abortCtrl) {
          setIsLoading(false);
        }
      }
    },
    [enqueueAudioClip, setSyncedLiveCallState, stopAudio]
  );

  // Send typed text message (pure fast streaming text chat, no TTS)
  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;
    setInputText("");
    await executeStreamingTurn({ textMessage: trimmed, fromLiveCall: false });
  };

  // ======================== HANDS-FREE LIVE CALL MODE (STS + VAD + BARGE-IN) ========================
  const stopLiveCall = useCallback(() => {
    isLiveCallRef.current = false;
    setIsLiveCallMode(false);
    setSyncedLiveCallState("idle");
    setMicLevel(0);

    if (vadIntervalRef.current) {
      clearInterval(vadIntervalRef.current);
      vadIntervalRef.current = null;
    }

    if (vadRecorderRef.current) {
      try {
        if (vadRecorderRef.current.state !== "inactive") {
          vadRecorderRef.current.onstop = null;
          vadRecorderRef.current.stop();
        }
      } catch {}
      vadRecorderRef.current = null;
    }

    if (liveStreamRef.current) {
      liveStreamRef.current.getTracks().forEach((t) => t.stop());
      liveStreamRef.current = null;
    }

    isVadSpeakingRef.current = false;
    stopAllAudioAndStreams();
  }, [setSyncedLiveCallState, stopAllAudioAndStreams]);

  const interruptAndListen = useCallback(() => {
    stopAllAudioAndStreams();
    setIsLoading(false);
    isVadSpeakingRef.current = false;
    vadSpeechTicksRef.current = 0;
    vadBargeTicksRef.current = 0;
    vadSilenceMsRef.current = 0;
    if (vadRecorderRef.current && vadRecorderRef.current.state !== "inactive") {
      try {
        vadRecorderRef.current.onstop = null;
        vadRecorderRef.current.stop();
      } catch {}
      vadRecorderRef.current = null;
    }
    if (isLiveCallRef.current) {
      setSyncedLiveCallState("listening");
    }
  }, [setSyncedLiveCallState, stopAllAudioAndStreams]);

  const startLiveCall = async () => {
    primeAudio();
    stopAllAudioAndStreams();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      liveStreamRef.current = stream;
      isLiveCallRef.current = true;
      setIsLiveCallMode(true);
      setLiveUserCaption("");
      setLiveAssistantCaption("Namaste! I'm listening — speak naturally in English, Hindi, or Hinglish.");
      setLiveLatestAssistantMsg(null);
      setSyncedLiveCallState("listening");

      const ctx = unlockAudioContext();
      if (!ctx) return;
      if (ctx.state === "suspended") {
        await ctx.resume().catch(() => {});
      }

      const sourceNode = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      sourceNode.connect(analyser);

      const timeData = new Uint8Array(analyser.fftSize);
      const preferredMime = getPreferredRecorderMime();

      const beginUtteranceCapture = () => {
        if (!liveStreamRef.current || !isLiveCallRef.current) return;
        vadChunksRef.current = [];
        vadUtteranceStartRef.current = Date.now();
        vadSilenceMsRef.current = 0;
        isVadSpeakingRef.current = true;
        setSyncedLiveCallState("hearing");

        const rec = preferredMime
          ? new MediaRecorder(liveStreamRef.current, { mimeType: preferredMime })
          : new MediaRecorder(liveStreamRef.current);

        const actualMime = rec.mimeType || preferredMime || "audio/webm";
        vadRecorderRef.current = rec;

        rec.ondataavailable = (ev) => {
          if (ev.data.size > 0) {
            vadChunksRef.current.push(ev.data);
          }
        };

        rec.onstop = async () => {
          isVadSpeakingRef.current = false;
          if (!isLiveCallRef.current) return;
          const elapsed = Date.now() - vadUtteranceStartRef.current;
          const blob = new Blob(vadChunksRef.current, { type: actualMime });

          if (elapsed < 220 || blob.size < 500) {
            // Too short / background click -> return to listening quietly
            if (isLiveCallRef.current && liveCallStateRef.current === "hearing") {
              setSyncedLiveCallState("listening");
            }
            return;
          }

          await executeStreamingTurn({
            audioBlob: blob,
            mimeType: actualMime,
            fromLiveCall: true,
          });
        };

        rec.start(100);
      };

      const finishUtteranceCapture = () => {
        const rec = vadRecorderRef.current;
        if (rec && rec.state !== "inactive") {
          try {
            rec.stop();
          } catch {}
        }
        vadRecorderRef.current = null;
      };

      const bargeInAndRecord = () => {
        // Stop audio & in-flight SSE immediately WITHOUT re-playing silent WAV so mobile mic focus stays glitch-free
        stopAllAudioAndStreams();
        setIsLoading(false);
        vadBargeTicksRef.current = 0;
        vadSpeechTicksRef.current = 0;
        vadSilenceMsRef.current = 0;
        setLiveAssistantCaption("Interrupted — listening...");
        setLiveUserCaption("");
        if (!isVadSpeakingRef.current) {
          beginUtteranceCapture();
        }
      };

      if (vadIntervalRef.current) clearInterval(vadIntervalRef.current);

      vadIntervalRef.current = setInterval(() => {
        if (!isLiveCallRef.current) return;

        analyser.getByteTimeDomainData(timeData);
        let sumSq = 0;
        for (let i = 0; i < timeData.length; i++) {
          const centered = (timeData[i] - 128) / 128;
          sumSq += centered * centered;
        }
        const rms = Math.sqrt(sumSq / timeData.length);
        setMicLevel(Math.min(1, rms * 5));

        const state = liveCallStateRef.current;
        if (state === "muted") return;

        // Auto-barge-in if user speaks naturally while Sanchita is thinking or speaking
        if (state === "speaking" || state === "thinking") {
          const sinceSpeakingStart = Date.now() - speakingPhaseStartedAtRef.current;
          if ((state === "thinking" || sinceSpeakingStart > 140) && rms > 0.052) {
            vadBargeTicksRef.current++;
            if (vadBargeTicksRef.current >= 3) {
              bargeInAndRecord();
            }
          } else {
            vadBargeTicksRef.current = 0;
          }
          return;
        }

        // Listening for speech onset
        if (state === "listening" && !isVadSpeakingRef.current) {
          if (rms > 0.028) {
            vadSpeechTicksRef.current++;
            if (vadSpeechTicksRef.current >= 2) {
              vadSpeechTicksRef.current = 0;
              beginUtteranceCapture();
            }
          } else {
            vadSpeechTicksRef.current = 0;
          }
          return;
        }

        // Recording utterance & waiting for end-of-speech pause
        if (state === "hearing" && isVadSpeakingRef.current) {
          const utteranceAge = Date.now() - vadUtteranceStartRef.current;
          if (rms < 0.02) {
            vadSilenceMsRef.current += 50;
          } else {
            vadSilenceMsRef.current = 0;
          }

          if (vadSilenceMsRef.current >= 550 || utteranceAge >= 14000) {
            finishUtteranceCapture();
          }
        }
      }, 50);

      // Play a quick, friendly warm live greeting so the user knows Sanchita's audio channel is open!
      setSyncedLiveCallState("speaking");
      streamCompletedRef.current = true;
      fetch("/api/assistant/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: "Namaste! I'm listening. Ask me anything about Maghey Mela!",
          language: "en",
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (isLiveCallRef.current && liveCallStateRef.current === "speaking" && d?.data?.audioBase64) {
            enqueueAudioClip(d.data.audioBase64, d.data.format || "audio/wav");
          } else if (isLiveCallRef.current && liveCallStateRef.current === "speaking") {
            setSyncedLiveCallState("listening");
          }
        })
        .catch(() => {
          if (isLiveCallRef.current) setSyncedLiveCallState("listening");
        });
    } catch (err) {
      console.error("Failed to start Live Call:", err);
      stopLiveCall();
      setMessages((prev) => [
        ...prev,
        {
          id: `live-err-${Date.now()}`,
          role: "assistant",
          language: "en",
          content:
            "Microphone access is needed for Live Call mode. Please allow microphone permission in your browser.",
          timestamp: new Date(),
        },
      ]);
    }
  };

  const startLiveCallRef = useRef(startLiveCall);
  startLiveCallRef.current = startLiveCall;

  useEffect(() => {
    const onExternalLiveCall = () => {
      primeAudio();
      setIsOpen(true);
      startLiveCallRef.current();
    };
    window.addEventListener("maghe-ai:start-live-call", onExternalLiveCall);
    return () => {
      window.removeEventListener("maghe-ai:start-live-call", onExternalLiveCall);
    };
  }, [primeAudio]);

  return (
    <>
      {/* 1. Primary Maghe AI Floating Concierge Launcher (No Bot icon) */}
      {!isOpen && (
        <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6 right-3 md:right-6 z-50">
          <div className="relative group">
            <Button
              onPointerDown={() => primeAudio()}
              onClick={() => {
                primeAudio();
                setIsOpen(true);
              }}
              className="rounded-full w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-amber-500 via-orange-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 shadow-[0_12px_32px_-6px_rgba(234,88,12,0.62)] hover:shadow-[0_16px_38px_-6px_rgba(234,88,12,0.78)] transition-all duration-300 relative border-2 border-white/95 transform hover:scale-105 active:scale-95 flex items-center justify-center touch-manipulation"
              size="icon"
              aria-label="Open Maghe AI Concierge"
            >
              <MessagesSquare className="h-5 w-5 md:h-6 md:w-6 text-white relative z-10" />
              {/* Subtle live availability dot */}
              <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 z-20">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white" />
              </span>
            </Button>

            {/* Desktop Hover Tooltip */}
            <div className="hidden md:flex opacity-0 group-hover:opacity-100 pointer-events-none absolute right-16 top-1/2 -translate-y-1/2 bg-gradient-to-r from-[#fffaf0] via-amber-50 to-orange-50 text-[#2a1810] text-xs px-3 py-1.5 rounded-xl shadow-[0_10px_28px_-6px_rgba(217,119,6,0.28)] whitespace-nowrap items-center gap-1.5 border border-amber-300/80 transition-all duration-200">
              <MessageSquare className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span className="font-semibold">Maghe AI · Concierge &amp; Call</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. Executive Mobile-First Maghe AI Drawer */}
      {isOpen && (
        <div
          onTouchStart={() => primeAudio()}
          className="fixed inset-x-2 bottom-2 sm:inset-x-auto sm:bottom-6 sm:right-6 z-50 w-auto sm:w-[430px] h-[min(640px,calc(100dvh-16px))] sm:h-[min(650px,86dvh)] bg-white rounded-3xl shadow-[0_24px_64px_-12px_rgba(0,0,0,0.35)] border border-amber-900/15 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          {/* Radiant Light Glowing Marigold & Ivory Concierge Header */}
          <div className="relative overflow-hidden px-4 py-3.5 bg-gradient-to-r from-[#fff8ec] via-amber-50 to-orange-100/95 text-[#2a1810] flex items-center justify-between shrink-0 border-b border-amber-200/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_20px_-6px_rgba(245,158,11,0.22)]">
            {/* Soft Ambient Sunrise Glow Orbs */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-8 -left-6 h-24 w-32 rounded-full bg-amber-300/35 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-8 right-4 h-24 w-36 rounded-full bg-orange-300/35 blur-2xl"
            />

            <div className="relative z-10 flex items-center gap-3 min-w-0">
              <div className="relative h-10 w-10 rounded-full bg-white p-1 flex items-center justify-center shadow-[0_4px_14px_-2px_rgba(245,158,11,0.3)] border border-amber-200/90 shrink-0">
                <Image
                  src="/assets/logo.png"
                  alt="Maghe AI Concierge"
                  width={36}
                  height={36}
                  className="h-full w-full object-contain"
                />
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-white shadow-2xs" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold tracking-tight leading-tight truncate font-playfair text-[#2a1810]">
                  Maghe AI Concierge
                </h3>
                <p className="text-[11px] font-medium text-amber-800/85 mt-0.5 truncate">
                  Official Festival Guide · EN · हिंदी · Hinglish
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                stopLiveCall();
                setIsOpen(false);
              }}
              className="relative z-10 h-9 w-9 rounded-full bg-white/80 hover:bg-white text-amber-900 border border-amber-200/80 shadow-xs flex items-center justify-center transition-colors touch-manipulation shrink-0"
              aria-label="Close assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* ==================== MODE A: HANDS-FREE LIVE CALL STAGE ==================== */}
          {isLiveCallMode ? (
            <div className="flex-1 min-h-0 flex flex-col justify-between bg-gradient-to-b from-slate-950 via-stone-950 to-amber-950/90 text-white p-3.5 sm:p-4">
              {/* Top Live Status Pill */}
              <div className="flex justify-center shrink-0">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium text-amber-100 text-center">
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${
                      liveCallState === "hearing"
                        ? "bg-orange-400 animate-ping"
                        : liveCallState === "speaking"
                        ? "bg-amber-400 animate-pulse"
                        : liveCallState === "thinking"
                        ? "bg-yellow-300 animate-spin"
                        : liveCallState === "muted"
                        ? "bg-gray-400"
                        : "bg-emerald-400 animate-pulse"
                    }`}
                  />
                  <span>
                    {liveCallState === "listening" && "Listening... Speak naturally"}
                    {liveCallState === "hearing" && "Hearing you... Pause when done"}
                    {liveCallState === "thinking" && "Checking festival info..."}
                    {liveCallState === "speaking" && "Sanchita speaking · Speak or tap orb to barge in"}
                    {liveCallState === "muted" && "Mic paused"}
                  </span>
                </div>
              </div>

              {/* Scrollable Middle Orb + Live Captions Area */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col items-center justify-center py-3">
                <button
                  type="button"
                  onClick={() => {
                    if (liveCallState === "speaking" || liveCallState === "thinking") {
                      interruptAndListen();
                    } else {
                      primeAudio();
                    }
                  }}
                  aria-label="Voice Call Orb"
                  className="relative flex items-center justify-center w-32 h-32 sm:w-36 sm:h-36 rounded-full focus:outline-none group touch-manipulation shrink-0"
                >
                  {/* Dynamic audio/mic reactive outer halo */}
                  <span
                    className={`absolute inset-0 rounded-full transition-transform duration-150 ${
                      liveCallState === "speaking"
                        ? "bg-amber-500/30 animate-ping"
                        : liveCallState === "hearing"
                        ? "bg-orange-500/40"
                        : liveCallState === "thinking"
                        ? "bg-amber-400/20 animate-pulse"
                        : "bg-emerald-500/20"
                    }`}
                    style={{
                      transform:
                        liveCallState === "hearing" || liveCallState === "listening"
                          ? `scale(${1 + micLevel * 0.45})`
                          : undefined,
                    }}
                  />
                  <span
                    className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center shadow-2xl border-2 transition-all duration-300 ${
                      liveCallState === "speaking"
                        ? "bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 border-amber-200 scale-105"
                        : liveCallState === "hearing"
                        ? "bg-gradient-to-br from-orange-500 to-red-500 border-orange-200 scale-110"
                        : liveCallState === "thinking"
                        ? "bg-gradient-to-br from-amber-600 to-stone-700 border-amber-300/60"
                        : liveCallState === "muted"
                        ? "bg-slate-800 border-slate-600"
                        : "bg-gradient-to-br from-emerald-500 via-teal-600 to-amber-600 border-emerald-200/80"
                    }`}
                  >
                    {liveCallState === "thinking" ? (
                      <Loader2 className="h-9 w-9 sm:h-10 sm:w-10 text-white animate-spin" />
                    ) : liveCallState === "speaking" ? (
                      <AudioLines className="h-9 w-9 sm:h-10 sm:w-10 text-white animate-pulse" />
                    ) : liveCallState === "muted" ? (
                      <MicOff className="h-8 w-8 sm:h-9 sm:w-9 text-gray-300" />
                    ) : (
                      <Mic className="h-9 w-9 sm:h-10 sm:w-10 text-white" />
                    )}
                  </span>
                </button>

                {/* Live Subtitles / Captions */}
                <div className="mt-4 w-full space-y-2 text-center px-2">
                  {liveUserCaption && (
                    <p className="text-xs text-amber-200/80 italic line-clamp-2">
                      “{liveUserCaption}”
                    </p>
                  )}
                  {liveAssistantCaption && (
                    <p className="text-xs sm:text-sm text-white/95 font-medium leading-relaxed line-clamp-4">
                      {cleanTextForSpeech(liveAssistantCaption)}
                    </p>
                  )}
                </div>

                {/* Live Contextual Action Pills (Plot on Map / View Event Details) */}
                {liveLatestAssistantMsg &&
                  ((liveLatestAssistantMsg.actions && liveLatestAssistantMsg.actions.length > 0) ||
                    (liveLatestAssistantMsg.relatedEvents &&
                      liveLatestAssistantMsg.relatedEvents.length > 0)) && (
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 px-1">
                      {liveLatestAssistantMsg.actions?.slice(0, 2).map((act, idx) => (
                        <Link
                          key={idx}
                          href={act.route || (act.venueId ? `/map?venue=${act.venueId}` : "/events")}
                          onClick={() => {
                            stopLiveCall();
                            setIsOpen(false);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold bg-amber-500/20 hover:bg-amber-500/35 text-amber-100 border border-amber-400/40 px-2.5 py-1 rounded-full transition-colors"
                        >
                          <span>{act.label}</span>
                          <ChevronRight className="h-3 w-3" />
                        </Link>
                      ))}
                    </div>
                  )}
              </div>

              {/* Full-Width 3-Column Bottom Call Controls Covering Entire Width */}
              <div className="grid grid-cols-3 gap-2.5 w-full pt-3 border-t border-white/10 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    primeAudio();
                    if (liveCallState === "muted") {
                      setSyncedLiveCallState("listening");
                    } else {
                      interruptAndListen();
                      setSyncedLiveCallState("muted");
                    }
                  }}
                  className={`w-full min-h-[48px] flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-2 py-2.5 rounded-xl text-xs font-semibold transition-colors touch-manipulation ${
                    liveCallState === "muted"
                      ? "bg-amber-500 text-slate-950"
                      : "bg-white/10 hover:bg-white/20 active:bg-white/25 text-white"
                  }`}
                >
                  {liveCallState === "muted" ? (
                    <Mic className="h-4 w-4 shrink-0" />
                  ) : (
                    <MicOff className="h-4 w-4 shrink-0" />
                  )}
                  <span>{liveCallState === "muted" ? "Unmute" : "Mute"}</span>
                </button>

                <button
                  type="button"
                  onClick={stopLiveCall}
                  className="w-full min-h-[48px] flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-2 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xs font-bold shadow-lg transition-colors touch-manipulation"
                >
                  <PhoneOff className="h-4 w-4 shrink-0" />
                  <span>End Call</span>
                </button>

                <button
                  type="button"
                  onClick={stopLiveCall}
                  className="w-full min-h-[48px] flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-2 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/25 text-white text-xs font-semibold transition-colors touch-manipulation"
                >
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  <span>Chat</span>
                </button>
              </div>
            </div>
          ) : (
            /* ==================== MODE B: PURE PROFESSIONAL TEXT CHAT + LIVE CALL AT BOTTOM ==================== */
            <>
              {/* Chat Messages Body */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 sm:p-4 space-y-3.5 bg-gradient-to-b from-stone-50 via-amber-50/25 to-white text-sm">
                {messages.map((m) => {
                  const isUser = m.role === "user";
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 leading-relaxed ${
                          isUser
                            ? "bg-gradient-to-br from-amber-600 to-orange-600 text-white rounded-tr-xs shadow-sm"
                            : "bg-white text-stone-800 border border-amber-200/75 rounded-tl-xs shadow-[0_2px_10px_-4px_rgba(180,83,9,0.12)]"
                        }`}
                      >
                        {m.content ? (
                          renderFormattedContent(m.content, isUser)
                        ) : (
                          <div className="flex items-center gap-1.5 text-xs text-amber-700 py-0.5">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Replying...</span>
                          </div>
                        )}

                        {/* Related Event Cards */}
                        {m.relatedEvents && m.relatedEvents.length > 0 && (
                          <div className="mt-3 pt-2 border-t border-amber-200/70 space-y-2">
                            <div className="text-[11px] font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-amber-600" />
                              <span>Festival Highlights &amp; Events</span>
                            </div>
                            <div className="space-y-2">
                              {m.relatedEvents.map((evt) => (
                                <div
                                  key={evt.id}
                                  className="bg-amber-50/70 rounded-xl overflow-hidden border border-amber-200/80 shadow-2xs hover:shadow-xs transition-all text-xs"
                                >
                                  {evt.image && (
                                    <div className="relative w-full h-28 bg-slate-100 overflow-hidden">
                                      <img
                                        src={evt.image}
                                        alt={evt.title}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                        onError={(e) => {
                                          (e.currentTarget as HTMLElement).style.display = "none";
                                        }}
                                      />
                                      {evt.category && (
                                        <span className="absolute top-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                                          {evt.category}
                                        </span>
                                      )}
                                    </div>
                                  )}
                                  <div className="p-2.5">
                                    <div className="font-bold text-gray-900 text-xs sm:text-sm line-clamp-2">
                                      {evt.title}
                                    </div>
                                    <div className="text-[11px] text-gray-600 flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
                                      <span className="inline-flex items-center gap-1 font-medium text-amber-900">
                                        <Calendar className="h-3 w-3 text-amber-600" />
                                        {new Date(evt.date).toLocaleDateString("en-US", {
                                          month: "short",
                                          day: "numeric",
                                        })}
                                      </span>
                                      {evt.time && (
                                        <span className="inline-flex items-center gap-1 text-gray-600">
                                          <Clock className="h-3 w-3 text-gray-400" />
                                          {evt.time}
                                        </span>
                                      )}
                                      {evt.venueName && (
                                        <span className="inline-flex items-center gap-1 text-amber-800 font-medium">
                                          <MapPin className="h-3 w-3 text-amber-600" />
                                          {evt.venueName}
                                        </span>
                                      )}
                                    </div>
                                    <div className="mt-2 pt-1.5 border-t border-amber-200/50 flex items-center justify-between text-[11px]">
                                      <Link
                                        href={`/map?venue=${evt.venueId || "venue-main-stage"}`}
                                        onClick={() => setIsOpen(false)}
                                        className="font-semibold text-amber-700 hover:text-amber-900 inline-flex items-center gap-1 hover:underline"
                                      >
                                        <MapPin className="h-3 w-3" />
                                        <span>Plot on Map</span>
                                      </Link>
                                      <Link
                                        href={evt.id ? `/events/${evt.id}` : "/events"}
                                        onClick={() => setIsOpen(false)}
                                        className="font-semibold text-amber-900 hover:text-amber-700 inline-flex items-center gap-0.5 hover:underline"
                                      >
                                        <span>View Details</span>
                                        <ChevronRight className="h-3 w-3" />
                                      </Link>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Interactive Leaflet Map Preview in Chat */}
                        {(m.showMap || m.venueId) && (
                          <div className="mt-2.5 pt-2 border-t border-amber-200/80 space-y-1.5">
                            <div className="flex items-center justify-between text-[11px] font-bold text-amber-900">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-amber-700" />
                                Jorethang Festival Ground Map
                              </span>
                              <Link
                                href={`/map?venue=${m.venueId || "venue-main-stage"}`}
                                onClick={() => setIsOpen(false)}
                                className="text-amber-700 hover:text-amber-900 flex items-center gap-0.5 underline text-[11px]"
                              >
                                Full Map <ExternalLink className="h-2.5 w-2.5" />
                              </Link>
                            </div>
                            <div className="h-[200px] w-full rounded-xl overflow-hidden border border-amber-300 shadow-sm relative">
                              <DynamicFestivalMap
                                compact={true}
                                height="200px"
                                selectedVenueId={m.venueId || "venue-main-stage"}
                                showControls={true}
                              />
                            </div>
                          </div>
                        )}

                        {/* In-App Action Buttons */}
                        {m.actions && m.actions.length > 0 && (
                          <div className="mt-2.5 pt-2 border-t border-amber-100 flex flex-wrap gap-1.5">
                            {m.actions.map((act, idx) => {
                              const isMapAction =
                                act.type === "view_venue" ||
                                Boolean(act.venueId) ||
                                act.label.toLowerCase().includes("map") ||
                                act.label.includes("नक्शा") ||
                                act.label.toLowerCase().includes("दिशा");

                              let targetRoute = act.route || "/events";
                              if (isMapAction) {
                                if (act.venueId) {
                                  targetRoute = `/map?venue=${act.venueId}`;
                                } else if (!targetRoute.startsWith("/map")) {
                                  targetRoute = "/map";
                                }
                              }

                              return (
                                <Link
                                  key={idx}
                                  href={targetRoute}
                                  onClick={() => setIsOpen(false)}
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold bg-amber-100 hover:bg-amber-200 text-amber-900 px-2.5 py-1 rounded-md transition-colors"
                                >
                                  <span>{act.label}</span>
                                  <ChevronRight className="h-3 w-3" />
                                </Link>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Timestamp on assistant messages (Pure text chat - zero TTS clutter) */}
                      {!isUser && m.content && (
                        <div className="mt-1 ml-1 text-[10px] font-medium text-stone-400">
                          {m.timestamp.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}

                {isLoading && (
                  <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50/90 px-3.5 py-2.5 rounded-xl border border-amber-200 shadow-2xs w-fit">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-600" />
                    <span>Thinking...</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompts Bar */}
              <div className="px-3 py-2 bg-stone-50/90 border-t border-stone-200/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
                {QUICK_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    type="button"
                    disabled={isLoading}
                    onClick={() => sendMessage(prompt)}
                    className="whitespace-nowrap shrink-0 text-[11px] font-medium bg-white hover:bg-amber-50 text-amber-950 px-3 py-1.5 rounded-full border border-amber-200/85 shadow-2xs transition-colors touch-manipulation"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Executive Composer Dock + Bottom Live Call Trigger */}
              <div className="p-2.5 sm:p-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] bg-white border-t border-stone-200 shrink-0">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage(inputText);
                  }}
                  className="flex items-center gap-2"
                >
                  <div className="relative flex-1 min-w-0 flex items-center rounded-2xl bg-stone-100/90 border border-stone-200 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-500/35 focus-within:border-amber-500 transition-all">
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Ask Maghe AI (EN / हिंदी / Hinglish)..."
                      disabled={isLoading}
                      className="w-full min-h-[44px] text-base sm:text-sm pl-3.5 pr-2 py-2 bg-transparent focus:outline-none text-stone-800 placeholder-stone-400"
                    />
                  </div>

                  {inputText.trim().length > 0 && (
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center p-2.5 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-sm transition-all active:scale-95 touch-manipulation shrink-0"
                      title="Send message"
                      aria-label="Send message"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  )}

                  {/* Speech-to-Speech Live Call Button */}
                  <button
                    type="button"
                    onPointerDown={() => primeAudio()}
                    onClick={() => {
                      primeAudio();
                      startLiveCall();
                    }}
                    className="min-h-[44px] group relative flex items-center gap-1.5 px-3 sm:px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs shadow-sm hover:shadow-md transition-all active:scale-95 touch-manipulation shrink-0"
                    title="Start hands-free Speech-to-Speech Live Call"
                    aria-label="Start Live Call"
                  >
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-200 opacity-85" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                    </span>
                    <PhoneCall className="h-3.5 w-3.5 shrink-0" />
                    <span className="whitespace-nowrap">Live Call</span>
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
