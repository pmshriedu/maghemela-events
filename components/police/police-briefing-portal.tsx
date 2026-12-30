"use client";

import React, { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Car,
  CheckCircle2,
  Compass,
  Crown,
  Expand,
  Eye,
  HeartHandshake,
  Map as MapIcon,
  MapPin,
  Navigation,
  PhoneCall,
  Radio,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  Siren,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MelaDutyDirectory } from "@/components/duty/mela-duty-directory";
import {
  POLICE_CHAPTERS,
  POLICE_COVER_INFO,
  POLICE_KEY_FACTS,
  TRAFFIC_POINTS,
  type BriefingPoint,
} from "@/lib/police-briefing-data";

type PortalView = "plan" | "map" | "booths";
type TopicFilter = "all" | "deployment" | "traffic" | "security" | "emergency";

interface PillarMeta {
  tag: string;
  topic: Exclude<TopicFilter, "all">;
  accent: string;
  iconBg: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PILLAR_META: Record<number, PillarMeta> = {
  1: {
    tag: "Force Deployment",
    topic: "deployment",
    accent: "from-amber-500 to-orange-600",
    iconBg: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
    icon: Users,
  },
  2: {
    tag: "Public Facilitation",
    topic: "deployment",
    accent: "from-emerald-500 to-teal-600",
    iconBg: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
    icon: ShieldCheck,
  },
  3: {
    tag: "Main Venue Security",
    topic: "security",
    accent: "from-orange-500 to-rose-600",
    iconBg: "bg-orange-500/12 text-orange-700 dark:text-orange-300",
    icon: Crown,
  },
  4: {
    tag: "Traffic & Parking",
    topic: "traffic",
    accent: "from-sky-500 to-blue-600",
    iconBg: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
    icon: Car,
  },
  5: {
    tag: "Highway Patrols",
    topic: "traffic",
    accent: "from-teal-500 to-emerald-600",
    iconBg: "bg-teal-500/12 text-teal-700 dark:text-teal-300",
    icon: Navigation,
  },
  6: {
    tag: "Rapid Response",
    topic: "emergency",
    accent: "from-rose-500 to-red-600",
    iconBg: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
    icon: Siren,
  },
  7: {
    tag: "Surveillance & Intel",
    topic: "security",
    accent: "from-indigo-500 to-slate-600",
    iconBg: "bg-indigo-500/12 text-indigo-700 dark:text-indigo-300",
    icon: Eye,
  },
  8: {
    tag: "Command & Wireless",
    topic: "security",
    accent: "from-amber-600 to-yellow-600",
    iconBg: "bg-amber-500/12 text-amber-800 dark:text-amber-300",
    icon: Radio,
  },
  9: {
    tag: "Civil & Emergency Coordination",
    topic: "emergency",
    accent: "from-emerald-600 to-amber-500",
    iconBg: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
    icon: HeartHandshake,
  },
};

function HighlightText({ text, words }: { text: string; words: string[] }) {
  if (words.length === 0) return <>{text}</>;
  const escaped = words
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|");
  if (!escaped) return <>{text}</>;
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <mark
            key={idx}
            className="rounded px-0.5 bg-amber-300 text-stone-950 font-semibold"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

function OperationalPointList({
  points,
  highlightWords = [],
  twoColumn = false,
}: {
  points: BriefingPoint[];
  highlightWords?: string[];
  twoColumn?: boolean;
}) {
  return (
    <ul
      className={
        twoColumn
          ? "grid grid-cols-1 md:grid-cols-2 gap-3.5"
          : "space-y-3"
      }
    >
      {points.map((pt, idx) => (
        <li
          key={idx}
          className={`flex items-start gap-2.5 text-sm ${
            twoColumn
              ? "rounded-xl bg-muted/35 border border-border/60 p-3.5"
              : ""
          }`}
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1.5 leading-relaxed text-foreground/90 min-w-0">
            <p className="text-xs sm:text-sm leading-relaxed">
              {pt.lead && (
                <strong className="font-bold text-foreground mr-1.5">
                  <HighlightText text={pt.lead} words={highlightWords} />
                </strong>
              )}
              <HighlightText text={pt.text} words={highlightWords} />
            </p>
            {pt.subPoints && pt.subPoints.length > 0 && (
              <ul className="pl-3.5 space-y-1 border-l-2 border-amber-500/40 mt-1.5">
                {pt.subPoints.map((sub, subIdx) => (
                  <li
                    key={subIdx}
                    className="text-xs text-muted-foreground leading-relaxed"
                  >
                    <HighlightText text={sub} words={highlightWords} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function PoliceBriefingPortal() {
  const [activeView, setActiveView] = useState<PortalView>("plan");
  const [topicFilter, setTopicFilter] = useState<TopicFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [mapLightboxOpen, setMapLightboxOpen] = useState(false);
  const [modalZoom, setModalZoom] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const panScrollRef = useRef<HTMLDivElement>(null);
  const panStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });

  const openFullscreenMap = () => {
    setModalZoom(1);
    setMapLightboxOpen(true);
  };

  const handlePanStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || modalZoom <= 1) return;
    const container = panScrollRef.current;
    if (!container) return;
    panStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: container.scrollLeft,
      scrollTop: container.scrollTop,
    };
    setIsPanning(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePanMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panStateRef.current.active) return;
    const container = panScrollRef.current;
    if (!container) return;
    container.scrollLeft =
      panStateRef.current.scrollLeft - (e.clientX - panStateRef.current.startX);
    container.scrollTop =
      panStateRef.current.scrollTop - (e.clientY - panStateRef.current.startY);
  };

  const handlePanEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panStateRef.current.active) return;
    panStateRef.current.active = false;
    setIsPanning(false);
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore if already released
    }
  };

  const searchWords = useMemo(
    () => searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [searchQuery]
  );

  const filteredChapters = useMemo(() => {
    return POLICE_CHAPTERS.filter((ch) => {
      const meta = PILLAR_META[ch.number];
      if (topicFilter !== "all" && meta?.topic !== topicFilter) {
        return false;
      }
      if (searchWords.length === 0) return true;
      const fullText = [
        ch.title,
        ...ch.points.flatMap((pt) => [
          pt.lead || "",
          pt.text,
          ...(pt.subPoints || []),
        ]),
      ]
        .join(" ")
        .toLowerCase();
      return searchWords.every((w) => fullText.includes(w));
    });
  }, [topicFilter, searchWords]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-background via-muted/15 to-background pb-28 md:pb-16 overflow-x-hidden">
      {/* HERO SECTION (Distinct Command Crest + Tactical Backdrop, No Mela Logo) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#161922] via-[#2b1a0e] to-[#0b2720] text-white border-b-4 border-amber-500/80">
        {/* Subtle Tactical Grid & Crest Halo Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/3 h-80 w-80 rounded-full bg-amber-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/6 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl"
        />

        <div className="container relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-8 sm:pt-10 sm:pb-12">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <Link href="/">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full gap-1.5 text-amber-100/90 hover:text-white hover:bg-white/10"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Home</span>
              </Button>
            </Link>

            <span className="text-xs font-medium text-stone-300 tracking-wide">
              24×7 Mela Command · 15–22 Jan 2027
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* Left Copy & Quick Actions */}
            <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
              <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-amber-300">
                Sikkim Police · Namchi District
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-playfair tracking-tight text-white leading-[1.12]">
                {POLICE_COVER_INFO.title}
              </h1>

              <div className="inline-block rounded-2xl bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-emerald-500/15 border border-amber-300/30 px-4 py-3 text-left max-w-2xl">
                <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-amber-300">
                  {POLICE_COVER_INFO.planTitle}
                </p>
                <p className="text-xs sm:text-sm text-stone-100/90 mt-1 leading-relaxed">
                  {POLICE_COVER_INFO.subtitles.join(" · ")}
                </p>
              </div>

              {/* Quick Section Jump Buttons */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveView("booths")}
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs sm:text-sm font-semibold shadow-md transition-all touch-manipulation"
                >
                  <PhoneCall className="h-4 w-4" />
                  <span>Duty Booths &amp; Call Directory</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView("map")}
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full bg-white/12 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-semibold backdrop-blur-xs transition-all touch-manipulation"
                >
                  <MapIcon className="h-4 w-4 text-amber-300" />
                  <span>View Deployment Map</span>
                </button>
              </div>
            </div>

            {/* Right Showcase: Sikkim Police Crest ONLY on Heraldic Radial Pedestal */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              <div className="relative flex items-center justify-center p-6 sm:p-8">
                {/* Outer Atmospheric Glow & Ceremonial Crest Backdrop */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.38)_0%,rgba(16,185,129,0.22)_46%,transparent_72%)] blur-xl"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-2 rounded-full border border-dashed border-amber-300/45 animate-[spin_36s_linear_infinite]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-5 rounded-full border border-amber-200/30 bg-gradient-to-b from-amber-500/15 via-slate-900/55 to-emerald-900/35 backdrop-blur-md shadow-2xl"
                />

                {/* Illuminated Crest Medallion */}
                <div className="relative z-10 h-40 w-40 sm:h-48 sm:w-48 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff_0%,#fff8e6_58%,#fde68a_100%)] p-4 sm:p-5 border-4 border-amber-300/90 ring-4 ring-amber-400/20 shadow-[0_20px_50px_rgba(0,0,0,0.55)] flex items-center justify-center">
                  <Image
                    src={POLICE_COVER_INFO.policeLogo}
                    alt="Sikkim Police Official Crest"
                    width={160}
                    height={191}
                    priority
                    className="h-full w-auto object-contain drop-shadow-sm"
                  />
                </div>
              </div>

              <div className="mt-1 text-center">
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
                  Sikkim Police
                </div>
                <div className="text-[11px] text-stone-300">
                  To Protect &amp; Serve · Central Control: Jorethang PS
                </div>
              </div>
            </div>
          </div>

          {/* 5 Key Deployment Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3 mt-7">
            {POLICE_KEY_FACTS.map((fact) => (
              <div
                key={fact.label}
                className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 px-3.5 py-3 flex items-baseline gap-2.5"
              >
                <span className="text-2xl sm:text-3xl font-extrabold font-playfair text-amber-300 tabular-nums">
                  {fact.value}
                </span>
                <span className="text-xs sm:text-sm font-semibold text-stone-100 leading-tight">
                  {fact.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STICKY PORTAL NAVIGATION TABS */}
      <section className="sticky top-0 z-30 bg-background/95 backdrop-blur-xl border-b border-border/80 py-3 px-4 shadow-2xs">
        <div className="container mx-auto max-w-6xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setActiveView("plan")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap shrink-0 transition-all touch-manipulation ${
                activeView === "plan"
                  ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white border-amber-600 shadow-xs"
                  : "bg-card text-foreground border-border hover:border-amber-500/45"
              }`}
            >
              <Shield className="h-4 w-4 shrink-0" />
              <span>Briefing Action Plan (01–09)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView("map")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap shrink-0 transition-all touch-manipulation ${
                activeView === "map"
                  ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white border-amber-600 shadow-xs"
                  : "bg-card text-foreground border-border hover:border-amber-500/45"
              }`}
            >
              <MapIcon className="h-4 w-4 shrink-0" />
              <span>Deployment Plan – MAP</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView("booths")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap shrink-0 transition-all touch-manipulation ${
                activeView === "booths"
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-600 shadow-xs"
                  : "bg-card text-foreground border-border hover:border-emerald-500/45"
              }`}
            >
              <PhoneCall className="h-4 w-4 shrink-0" />
              <span>Duty Booths &amp; Contacts</span>
            </button>
          </div>

          {activeView === "plan" && (
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search parking, IRBn, rescue, wireless..."
                aria-label="Search police preparedness plan"
                className="w-full h-11 pl-10 pr-9 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* TAB 1: MODERN 9-PILLAR OPERATIONAL GRID */}
      {activeView === "plan" && (
        <section className="py-7 sm:py-10 px-4">
          <div className="container mx-auto max-w-6xl space-y-6">
            {/* Filter Chips */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto pb-0.5">
                {(
                  [
                    { id: "all", label: "All 9 Operations" },
                    { id: "deployment", label: "Deployment & Booths" },
                    { id: "traffic", label: "Traffic & Highways" },
                    { id: "security", label: "Security & Intel" },
                    { id: "emergency", label: "Emergency & Admin" },
                  ] as const
                ).map((chip) => {
                  const active = topicFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setTopicFilter(chip.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors touch-manipulation ${
                        active
                          ? "bg-amber-600 text-white border-amber-600 shadow-2xs"
                          : "bg-card text-muted-foreground border-border hover:text-foreground"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              <span className="text-xs font-medium text-muted-foreground">
                Showing {filteredChapters.length} of 9 operational subjects
              </span>
            </div>

            {filteredChapters.length === 0 ? (
              <div className="text-center py-14 px-4 rounded-2xl border border-dashed border-border bg-card">
                <p className="text-sm font-semibold text-foreground mb-2">
                  No matches found. Try a shorter keyword such as &ldquo;traffic&rdquo; or &ldquo;parking&rdquo;.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setTopicFilter("all");
                  }}
                >
                  Reset Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
                {filteredChapters.map((ch, idx) => {
                  const meta = PILLAR_META[ch.number] || PILLAR_META[1];
                  const Icon = meta.icon;
                  const isFeaturedFullWidth =
                    ch.number === 9 ||
                    (filteredChapters.length % 2 === 1 &&
                      idx === filteredChapters.length - 1);

                  return (
                    <Card
                      key={ch.number}
                      className={`rounded-2xl sm:rounded-3xl bg-card border border-border/85 hover:border-amber-500/40 shadow-xs hover:shadow-md transition-all overflow-hidden p-0 flex flex-col ${
                        isFeaturedFullWidth ? "lg:col-span-2" : ""
                      }`}
                    >
                      <div className={`h-1.5 w-full bg-gradient-to-r ${meta.accent}`} />

                      <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
                        <div className="space-y-4">
                          {/* Card Header */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div
                                className={`h-10 w-10 sm:h-11 sm:w-11 rounded-xl ${meta.iconBg} flex items-center justify-center shrink-0`}
                              >
                                <Icon className="h-5 w-5" />
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                  <span className="text-[11px] font-extrabold tracking-wider uppercase text-amber-700 dark:text-amber-300">
                                    0{ch.number}
                                  </span>
                                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                                    {meta.tag}
                                  </span>
                                </div>
                                <h2 className="text-lg sm:text-xl font-bold font-playfair text-foreground leading-snug">
                                  <HighlightText
                                    text={ch.title}
                                    words={searchWords}
                                  />
                                </h2>
                              </div>
                            </div>
                          </div>

                          {/* Full Checklist Content */}
                          <OperationalPointList
                            points={ch.points}
                            highlightWords={searchWords}
                            twoColumn={isFeaturedFullWidth && ch.points.length >= 4}
                          />
                        </div>

                        {/* Contextual Quick Links */}
                        {(ch.number === 1 || ch.number === 2 || ch.number === 4) && (
                          <div className="pt-3 border-t border-border/60 flex flex-wrap gap-2">
                            {(ch.number === 1 || ch.number === 2) && (
                              <button
                                type="button"
                                onClick={() => setActiveView("booths")}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:underline touch-manipulation"
                              >
                                <span>View Sector Officers &amp; 12 Booth Contacts</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {ch.number === 4 && (
                              <button
                                type="button"
                                onClick={() => setActiveView("map")}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline touch-manipulation"
                              >
                                <span>Inspect Deployment Map &amp; 16 Traffic Points</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 2: DEPLOYMENT MAP & TRAFFIC ARRANGEMENTS */}
      {activeView === "map" && (
        <section className="py-7 sm:py-10 px-4">
          <div className="container mx-auto max-w-6xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold font-playfair text-foreground">
                  Deployment Plan – MAP
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Sectors I–V, 12 Police Assistance Booths, and 16 Identified Traffic Points
                </p>
              </div>

                <Button
                type="button"
                size="sm"
                onClick={openFullscreenMap}
                className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white min-h-[42px] px-4 gap-2 self-start sm:self-auto touch-manipulation"
              >
                <Expand className="h-4 w-4" />
                <span>Full Screen</span>
              </Button>
            </div>

            {/* Responsive Map Display (Tap image or button for Full Screen) */}
            <Card className="rounded-2xl sm:rounded-3xl border border-amber-500/30 bg-card shadow-lg p-2 sm:p-3 overflow-hidden">
              <button
                type="button"
                onClick={openFullscreenMap}
                aria-label="Open Deployment Plan Map in Full Screen"
                className="group relative w-full block rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-900 border border-border/50 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              >
                <Image
                  src={POLICE_COVER_INFO.deploymentMap}
                  alt="Jorethang Maghey Sankranti Mela 2027 Police Deployment Map with Sectors I–V, Booths 01–12 and 16 Traffic Points"
                  width={2272}
                  height={1339}
                  sizes="(max-width: 1024px) 100vw, 1152px"
                  quality={85}
                  className="w-full h-auto block select-none"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/75 text-white text-xs font-semibold px-3 py-1.5 backdrop-blur-xs border border-white/20 opacity-90 group-hover:opacity-100 transition-opacity">
                  <Expand className="h-3.5 w-3.5" />
                  <span>Full Screen</span>
                </span>
              </button>
            </Card>

            {/* Traffic & Parking Quick Brief */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="rounded-2xl bg-gradient-to-br from-amber-500/10 via-card to-card border border-amber-500/25 p-5 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                  <Navigation className="h-4 w-4" />
                  <span>One-Way Traffic Rule</span>
                </div>
                <p className="text-sm font-medium text-foreground leading-relaxed">
                  One-way traffic movement shall be enforced from{" "}
                  <strong>SNT Traffic Point</strong> towards{" "}
                  <strong>Akkar Bridge via Mahjigaon</strong> under PI/Traffic
                  supervision.
                </p>
              </Card>

              <Card className="rounded-2xl bg-gradient-to-br from-emerald-500/10 via-card to-card border border-emerald-500/25 p-5 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  <span>Designated Parking Zones (VIP &amp; Public)</span>
                </div>
                <p className="text-sm font-medium text-foreground leading-relaxed">
                  Separate parking arrangements at{" "}
                  <strong>PM Shri Sr. Sec. School–Jorethang</strong>,{" "}
                  <strong>Mahjigaon Riverbank</strong>, and{" "}
                  <strong>Food Godown area</strong>.
                </p>
              </Card>
            </div>

            {/* 16 Identified Traffic Points Grid */}
            <Card className="rounded-2xl bg-card border border-border/80 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold font-playfair text-foreground">
                    16 Identified Traffic Points
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Junctions, bridges, entry/exit gates, and parking checkpoints
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setActiveView("booths")}
                  className="rounded-xl gap-1.5"
                >
                  <Compass className="h-4 w-4 text-primary" />
                  <span>Open Booth Contacts</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs sm:text-sm">
                {TRAFFIC_POINTS.map((point) => (
                  <div
                    key={point}
                    className="px-3 py-2 rounded-xl bg-muted/40 border border-border/60 font-medium text-foreground"
                  >
                    {point}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </section>
      )}

      {/* TAB 3: SECTOR & DUTY BOOTHS DIRECTORY */}
      {activeView === "booths" && <MelaDutyDirectory embedded />}

      {/* TRUE FULLSCREEN LIGHTBOX DIALOG WITH ZOOM & PAN (Overrides sm:max-w-lg cleanly) */}
      <Dialog open={mapLightboxOpen} onOpenChange={setMapLightboxOpen}>
        <DialogContent
          showCloseButton={false}
          className="w-[96vw] max-w-[96vw] sm:max-w-[96vw] h-[92dvh] flex flex-col gap-3 p-3 sm:p-5 bg-stone-950 border-amber-500/35 text-white overflow-hidden"
        >
          <DialogHeader className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left border-b border-white/10 pb-3">
            <div className="min-w-0">
              <DialogTitle className="text-base sm:text-lg font-playfair text-white truncate">
                Jorethang Maghey Sankranti Mela 2027 — Deployment Plan Map
              </DialogTitle>
              <DialogDescription className="text-xs text-amber-200/80">
                Use Zoom In / Out and drag or swipe to pan across sectors, booths, and traffic points
              </DialogDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  setModalZoom((z) => Math.min(3, Number((z + 0.35).toFixed(2))))
                }
                disabled={modalZoom >= 3}
                aria-label="Zoom in map"
                className="rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold min-h-[38px] gap-1 touch-manipulation"
              >
                <ZoomIn className="h-4 w-4" />
                <span>Zoom In</span>
              </Button>

              <span className="inline-flex items-center justify-center min-w-[52px] h-[38px] px-2 rounded-xl bg-white/10 text-xs font-bold tabular-nums">
                {Math.round(modalZoom * 100)}%
              </span>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setModalZoom((z) => Math.max(0.7, Number((z - 0.35).toFixed(2))))
                }
                disabled={modalZoom <= 0.7}
                aria-label="Zoom out map"
                className="rounded-xl border-white/25 bg-white/10 text-white hover:bg-white/20 min-h-[38px] gap-1 touch-manipulation"
              >
                <ZoomOut className="h-4 w-4" />
                <span>Zoom Out</span>
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setModalZoom(1)}
                aria-label="Reset map zoom"
                className="rounded-xl border-white/25 bg-white/10 text-white hover:bg-white/20 min-h-[38px] gap-1 touch-manipulation"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </Button>

              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => setMapLightboxOpen(false)}
                aria-label="Close fullscreen map"
                className="rounded-xl min-h-[38px] gap-1 touch-manipulation"
              >
                <X className="h-4 w-4" />
                <span>Close</span>
              </Button>
            </div>
          </DialogHeader>

          <div
            ref={panScrollRef}
            onPointerDown={handlePanStart}
            onPointerMove={handlePanMove}
            onPointerUp={handlePanEnd}
            onPointerCancel={handlePanEnd}
            className={`flex-1 min-h-0 w-full overflow-auto rounded-xl bg-black/60 p-2 touch-pan-x touch-pan-y select-none ${
              modalZoom > 1
                ? isPanning
                  ? "cursor-grabbing"
                  : "cursor-grab"
                : ""
            }`}
          >
            <div
              style={{ width: `${Math.round(modalZoom * 100)}%` }}
              className="mx-auto transition-[width] duration-150 ease-out"
            >
              <img
                src={POLICE_COVER_INFO.deploymentMap}
                alt="Fullscreen Police Deployment Map for Maghey Sankranti Mela 2027"
                style={{ width: "100%", height: "auto", maxWidth: "none" }}
                draggable={false}
                className="block rounded-lg select-none pointer-events-none"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
