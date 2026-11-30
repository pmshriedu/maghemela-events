"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  X,
  Bot,
  Calendar,
  Clock,
  ChevronRight,
  Loader2,
  MapPin,
  ExternalLink,
  Music,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { DynamicFestivalMap } from "@/components/map/dynamic-festival-map";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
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

const QUICK_PROMPTS = {
  en: [
    "Today's main concerts & headliners",
    "How to reach Jorethang Nayabazar?",
    "Triveni Ghat holy dip & Aarti timings",
    "SARAS Rural Artisans & food stalls",
  ],
  hi: [
    "आज के मुख्य कॉन्सर्ट और कलाकार",
    "जोरथांग नयाबाजार कैसे पहुंचे?",
    "त्रिवेणी संगम स्नान और आरती का समय",
    "सरस मेला और स्थानीय खानपान स्टॉल",
  ],
};

// Helper to format inline bold (**text**) with broken-asterisk resilience
function formatInlineText(text: string): React.ReactNode {
  // Normalize broken asterisks like *Word** or **Word* to **Word**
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

// Clean markdown and structured festival response formatter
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

        // Section header lines: e.g. **Greeting**, *Greeting**, **Confirmed Headliner Concerts**, *Confirmed Headliner Concerts**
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

        // Event / Artist Title: e.g. "Artist / Event: CB Gurung" or "• **Artist / Event**: CB Gurung"
        const lower = trimmed.toLowerCase();
        if (
          lower.startsWith("artist / event:") ||
          lower.startsWith("artist:") ||
          lower.startsWith("event:") ||
          lower.startsWith("• artist / event:") ||
          lower.startsWith("• **artist / event**:")
        ) {
          const titleText = trimmed
            .replace(/^[•\-*]\s*/, "")
            .replace(/\*+/g, "");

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

        // Structured key-value lines: e.g. "*Date & Time**: 14 January", "*Venue**: Main Stage", "*Highlights**: ..."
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

        // Bullet point lines starting with •, -, or *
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

        // Standard paragraph line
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
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-1",
      role: "assistant",
      content:
        "Namaste! I am Maghe AI, your voice & festival guide for Maghey Sankranti Mela 2027 in Jorethang, Sikkim (14-22 Jan 2027).\n\n• Tap the microphone to speak in English or Hindi\n• Inquire about artist lineups, stage venues, or river Aarti\n• Get instant driving & walking directions",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);
  const [autoVoiceReply, setAutoVoiceReply] = useState(true);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const currentBlobUrlRef = useRef<string | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chat to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Clean up audio and timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      stopAudio();
      if (audioCtxRef.current) {
        try {
          audioCtxRef.current.close().catch(() => {});
        } catch {}
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Update welcome message when language changes if only welcome is present
  const handleLanguageChange = (newLang: "en" | "hi") => {
    setLanguage(newLang);
    if (messages.length === 1 && messages[0].id === "welcome-1") {
      setMessages([
        {
          id: "welcome-1",
          role: "assistant",
          content:
            newLang === "hi"
              ? "नमस्ते! मैं माघे एआई हूँ, जोरथांग माघे संक्रांति मेला 2027 का आपका डिजिटल गाइड।\n\n• हिंदी या अंग्रेजी में बोलने के लिए माइक दबाएं\n• कॉन्सर्ट, कलाकार, मंच और त्रिवेणी संगम आरती के बारे में पूछें\n• मेले से जुड़ी किसी भी जानकारी के लिए सीधे बात करें"
              : "Namaste! I am Maghe AI, your voice & festival guide for Maghey Sankranti Mela 2027 in Jorethang, Sikkim (14-22 Jan 2027).\n\n• Tap the microphone to speak in English or Hindi\n• Inquire about artist lineups, stage venues, or river Aarti\n• Get instant driving & walking directions",
          timestamp: new Date(),
        },
      ]);
    }
  };

  // Clean raw markdown text for natural speech synthesis
  const cleanTextForSpeech = (rawText: string) => {
    return rawText
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[*#_`]/g, "")
      .replace(/[•\-]/g, " ")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/\s+/g, " ")
      .trim();
  };

  // Helper to convert base64 audio to object URL
  const base64ToBlobUrl = (base64: string): string => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: "audio/wav" });
    return URL.createObjectURL(blob);
  };

  // Unlock and resume AudioContext on user interaction to guarantee zero autoplay blocks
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

  const primeAudio = () => {
    unlockAudioContext();
  };

  // Stop any ongoing audio playback cleanly
  const stopAudio = () => {
    if (currentSourceRef.current) {
      try {
        currentSourceRef.current.stop();
        currentSourceRef.current.disconnect();
      } catch {}
      currentSourceRef.current = null;
    }
    if (currentAudioRef.current) {
      try {
        currentAudioRef.current.pause();
      } catch {}
      currentAudioRef.current = null;
    }
    if (currentBlobUrlRef.current) {
      try {
        URL.revokeObjectURL(currentBlobUrlRef.current);
      } catch {}
      currentBlobUrlRef.current = null;
    }
    setIsPlayingAudio(false);
    setCurrentlySpeakingId(null);
  };

  // Play Sarvam Sanchita Audio via Web Audio API (immune to autoplay timeout)
  const playSarvamAudio = async (base64Wav: string, messageId?: string) => {
    try {
      stopAudio();
      setIsPlayingAudio(true);
      if (messageId) setCurrentlySpeakingId(messageId);

      const ctx = unlockAudioContext();
      if (ctx) {
        if (ctx.state === "suspended") {
          await ctx.resume().catch(() => {});
        }
        const binary = atob(base64Wav);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const bufferCopy = bytes.buffer.slice(0);
        const audioBuffer = await new Promise<AudioBuffer>((resolve, reject) => {
          ctx.decodeAudioData(bufferCopy, resolve, reject);
        });

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        currentSourceRef.current = source;

        source.onended = () => {
          setIsPlayingAudio(false);
          setCurrentlySpeakingId(null);
          currentSourceRef.current = null;
        };

        source.start(0);
        return;
      }

      // Secondary fallback if AudioContext is unsupported: HTML5 Audio
      const blobUrl = base64ToBlobUrl(base64Wav);
      currentBlobUrlRef.current = blobUrl;
      const audio = new Audio();
      currentAudioRef.current = audio;
      audio.src = blobUrl;

      audio.onended = () => {
        setIsPlayingAudio(false);
        setCurrentlySpeakingId(null);
        if (currentBlobUrlRef.current) {
          try {
            URL.revokeObjectURL(currentBlobUrlRef.current);
          } catch {}
          currentBlobUrlRef.current = null;
        }
      };

      await audio.play();
    } catch (err) {
      console.error("Sarvam Sanchita audio playback error:", err);
      setIsPlayingAudio(false);
      setCurrentlySpeakingId(null);
    }
  };

  // Speak text using Sarvam Sanchita Voice TTS endpoint (strict Sarvam Sanchita only)
  const speakText = async (text: string, lang: "en" | "hi", messageId?: string) => {
    const speechText = cleanTextForSpeech(text);
    if (!speechText) return;

    if (isPlayingAudio && currentlySpeakingId === messageId) {
      stopAudio();
      return;
    }

    stopAudio();
    setIsPlayingAudio(true);
    if (messageId) setCurrentlySpeakingId(messageId);

    try {
      const res = await fetch("/api/assistant/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: speechText, language: lang }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data?.data?.audioBase64) {
          await playSarvamAudio(data.data.audioBase64, messageId);
          return;
        }
      }
      console.warn("Sarvam Sanchita TTS unavailable or returned empty");
      setIsPlayingAudio(false);
      setCurrentlySpeakingId(null);
    } catch (err) {
      console.error("speakText failed with Sarvam Sanchita:", err);
      setIsPlayingAudio(false);
      setCurrentlySpeakingId(null);
    }
  };

  // Send message to Chat completion endpoint
  const sendMessage = async (textToSend: string, isVoiceTurn: boolean = false) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          language,
        }),
      });

      if (!res.ok) {
        throw new Error("Chat request failed");
      }

      const resJson = await res.json();
      const replyData = resJson.data;

      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content:
          replyData?.message ||
          "Maghey Sankranti Mela 2027 is taking place at Jorethang Nayabazar, Sikkim from 14 to 22 January 2027.",
        timestamp: new Date(),
        actions: replyData?.actions || [],
        relatedEvents: replyData?.relatedEvents || [],
        showMap:
          Boolean(replyData?.showMap) ||
          replyData?.intent === "app_map" ||
          replyData?.intent === "get_directions_information" ||
          Boolean(replyData?.venueId),
        venueId: replyData?.venueId,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      // Automatically synthesize speech if user is in voice mode or autoVoiceReply is on
      if (assistantMsg.content && (isVoiceTurn || autoVoiceReply)) {
        speakText(assistantMsg.content, language, assistantMsg.id);
      }
    } catch {
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        role: "assistant",
        content:
          language === "hi"
            ? "क्षमा करें, सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।"
            : "Sorry, I could not connect right now. Please check your connection and try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Start microphone recording
  const startRecording = async () => {
    try {
      primeAudio();
      stopAudio();
      audioChunksRef.current = [];
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        await handleAudioUpload(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev >= 25) {
            stopRecording();
            return 25;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      console.error("Mic access error:", err);
      setIsRecording(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `mic-err-${Date.now()}`,
          role: "assistant",
          content:
            language === "hi"
              ? "माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया ब्राउज़र में माइक की अनुमति दें या अपना प्रश्न नीचे लिखें।"
              : "Microphone access was denied or is unavailable. Please grant microphone permissions in your browser or type your question below.",
          timestamp: new Date(),
        },
      ]);
    }
  };

  const stopRecording = () => {
    primeAudio();
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Upload audio to transcribe endpoint
  const handleAudioUpload = async (audioBlob: Blob) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", audioBlob, "user_voice.wav");
      formData.append("language", language);

      const res = await fetch("/api/assistant/transcribe", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        const transcript = data.transcript || data.text;
        if (transcript && transcript.trim()) {
          primeAudio();
          sendMessage(transcript.trim(), true);
          return;
        }
      }
      throw new Error("Empty transcription");
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `voice-err-${Date.now()}`,
          role: "assistant",
          content:
            language === "hi"
              ? "आवाज स्पष्ट नहीं सुनाई दी। कृपया पुनः माइक दबाकर बोलें या नीचे लिखें।"
              : "Could not clearly capture voice audio. Please try speaking again or type your question below.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* 1. Right Floating Trigger Button: Positioned directly above How to Reach on all screen sizes */}
      {!isOpen && (
        <div className="fixed bottom-[140px] sm:bottom-[102px] right-4 sm:right-6 z-50 flex items-center justify-center">
          <Button
            onClick={() => {
              primeAudio();
              setIsOpen(true);
            }}
            className="rounded-full w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 shadow-xl hover:shadow-2xl transition-all duration-300 relative border-2 border-white/80 group transform hover:scale-110 active:scale-95"
            size="icon"
            aria-label="Open Maghe AI"
          >
            <Bot className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
            {/* Small language indicator badge */}
            <span className="absolute -top-1 -right-1 text-[9px] uppercase font-bold px-1.5 py-0.2 rounded-full bg-slate-900 text-amber-200 border border-amber-300/40 shadow-sm">
              {language === "hi" ? "HI" : "EN"}
            </span>

            {/* Tooltip matching How to Reach */}
            <div className="absolute right-14 sm:right-16 top-1/2 -translate-y-1/2 bg-gray-900 text-white text-xs sm:text-sm px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg shadow-xl pointer-events-none whitespace-nowrap opacity-95">
              Maghe AI
              <div className="absolute right-0 top-1/2 translate-x-1 -translate-y-1/2 w-0 h-0 border-l-4 border-l-gray-900 border-t-2 border-t-transparent border-b-2 border-b-transparent"></div>
            </div>
          </Button>
        </div>
      )}

      {/* 2. Floating AI Voice Companion Drawer / Card: Fully Mobile Responsive & Right Anchored */}
      {isOpen && (
        <div className="fixed bottom-2 sm:bottom-6 right-2 sm:right-6 left-2 sm:left-auto z-50 w-auto sm:w-[420px] h-[560px] max-h-[86vh] bg-white rounded-2xl shadow-2xl border border-amber-200/80 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white flex items-center justify-between shrink-0 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight">
                  Maghe AI Voice Agent
                </h3>
                <p className="text-[11px] text-amber-100">
                  Festival 2027 · Indic Voice AI
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Language Selector: English and Hindi ONLY */}
              <div className="flex items-center bg-black/25 rounded-full p-0.5 border border-white/20">
                <button
                  onClick={() => handleLanguageChange("en")}
                  className={`px-2 py-0.5 rounded-full text-xs font-medium transition-colors ${
                    language === "en"
                      ? "bg-white text-amber-900 shadow-sm font-bold"
                      : "text-amber-100 hover:text-white"
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => handleLanguageChange("hi")}
                  className={`px-2 py-0.5 rounded-full text-xs font-medium transition-colors ${
                    language === "hi"
                      ? "bg-white text-amber-900 shadow-sm font-bold"
                      : "text-amber-100 hover:text-white"
                  }`}
                >
                  हिंदी
                </button>
              </div>

              {/* TTS Voice Audio Toggle */}
              <button
                onClick={() => {
                  if (isPlayingAudio) stopAudio();
                  setAutoVoiceReply(!autoVoiceReply);
                }}
                title={autoVoiceReply ? "Mute automatic voice responses" : "Enable voice read-aloud"}
                className={`p-1.5 rounded-full transition-colors ${
                  autoVoiceReply
                    ? "bg-white/20 text-white hover:bg-white/30"
                    : "text-white/60 hover:text-white"
                }`}
              >
                {autoVoiceReply ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>

              {/* Close Button */}
              <button
                onClick={() => {
                  stopAudio();
                  setIsOpen(false);
                }}
                className="p-1.5 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Quick Voice Bar Indicator when Speaking/Listening */}
          {(isRecording || isPlayingAudio) && (
            <div className="bg-amber-50 px-4 py-2 border-b border-amber-200 flex items-center justify-between text-xs text-amber-900 shrink-0">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                </span>
                <span className="font-medium">
                  {isRecording
                    ? `Listening in ${language === "hi" ? "Hindi" : "English"} (${recordingSeconds}s)...`
                    : "Speaking response aloud..."}
                </span>
              </div>
              {isPlayingAudio && (
                <button
                  onClick={stopAudio}
                  className="text-xs font-semibold text-amber-700 hover:text-amber-900 underline"
                >
                  Stop Voice
                </button>
              )}
            </div>
          )}

          {/* Chat Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-gradient-to-b from-amber-50/30 to-white text-sm">
            {messages.map((m) => {
              const isUser = m.role === "user";
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-sm leading-relaxed ${
                      isUser
                        ? "bg-amber-600 text-white rounded-br-none"
                        : "bg-white text-gray-800 border border-amber-200/90 rounded-bl-none"
                    }`}
                  >
                    {renderFormattedContent(m.content, isUser)}

                    {/* Related Event Badges / Cards with Images & Badges */}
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

                  {/* Audio speak icon on assistant messages */}
                  {!isUser && (
                    <div className="flex items-center gap-2 mt-1 ml-1 text-[11px] text-gray-400">
                      <span>
                        {m.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <button
                        onClick={() => {
                          if (isPlayingAudio && currentlySpeakingId === m.id) {
                            stopAudio();
                          } else {
                            primeAudio();
                            speakText(m.content, language, m.id);
                          }
                        }}
                        className={`flex items-center gap-1 px-1.5 py-0.5 rounded transition-colors ${
                          isPlayingAudio && currentlySpeakingId === m.id
                            ? "bg-amber-100 text-amber-900 font-bold"
                            : "hover:text-amber-700"
                        }`}
                        title={
                          isPlayingAudio && currentlySpeakingId === m.id
                            ? "Stop playback"
                            : "Listen to this response aloud"
                        }
                      >
                        {isPlayingAudio && currentlySpeakingId === m.id ? (
                          <>
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-600" />
                            </span>
                            <span className="text-amber-900 font-semibold">Stop</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3 w-3" />
                            <span>Listen</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200 w-fit">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-600" />
                <span>
                  {language === "hi"
                    ? "माघे एआई उत्तर तैयार कर रहा है..."
                    : "Consulting festival schedule & AI..."}
                </span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Chips */}
          <div className="px-3 py-2 bg-amber-50/50 border-t border-amber-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {QUICK_PROMPTS[language].map((prompt, i) => (
              <button
                key={i}
                disabled={isLoading}
                onClick={() => {
                  primeAudio();
                  sendMessage(prompt);
                }}
                className="whitespace-nowrap shrink-0 text-[11px] font-medium bg-white hover:bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full border border-amber-200 shadow-2xs transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Footer Input & Voice Action Dock */}
          <div className="p-3 bg-white border-t border-amber-200 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                primeAudio();
                sendMessage(inputText);
              }}
              className="flex items-center gap-2"
            >
              <div className="relative flex-1">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={
                    language === "hi"
                      ? "हिंदी या अंग्रेजी में पूछें..."
                      : "Ask about artists, stages, dates..."
                  }
                  disabled={isLoading || isRecording}
                  className="w-full text-xs sm:text-sm pl-3 pr-2 py-2 bg-amber-50/40 border border-amber-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-gray-800 placeholder-gray-400"
                />
              </div>

              {/* Push-to-Talk Mic Button */}
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isLoading}
                title={isRecording ? "Stop recording" : "Speak in English or Hindi"}
                className={`p-2.5 rounded-xl text-white transition-all transform active:scale-90 ${
                  isRecording
                    ? "bg-red-600 animate-pulse shadow-md"
                    : "bg-amber-600 hover:bg-amber-700 shadow-sm"
                }`}
              >
                {isRecording ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>

              {/* Text Send Button */}
              <button
                type="submit"
                disabled={!inputText.trim() || isLoading || isRecording}
                className="p-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white disabled:opacity-40 hover:from-amber-700 hover:to-orange-700 shadow-sm transition-all"
                title="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
