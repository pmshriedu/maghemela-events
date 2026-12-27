"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  Expand,
  ExternalLink,
  Info,
  MapPin,
  MessageCircle,
  Radio,
  Share2,
  Trophy,
  Users,
  X,
} from "lucide-react";
import {
  FootballMatchData,
  MatchRound,
  PARTICIPATING_TEAMS,
  TOURNAMENT_INFO,
} from "@/lib/football-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface FootballPortalProps {
  initialMatches: FootballMatchData[];
}

type RoundFilter = "all" | MatchRound;
type MobileBracketMode = "vertical" | "horizontal";

function getTeamMonogram(name: string): string {
  const words = name
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter((w) => !["fc", "sc", "ac", "xi", "club"].includes(w.toLowerCase()));
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  const clean = name.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return clean.slice(0, 2) || "FC";
}

function getHeaderStatusPill(status: FootballMatchData["status"], isFinal: boolean) {
  if (status === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-rose-600 text-white shadow-xs">
        <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
        <Radio className="h-3 w-3" />
        LIVE
      </span>
    );
  }
  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-600 text-white shadow-xs">
        <Trophy className="h-3 w-3" />
        Final
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
        isFinal
          ? "bg-[#2a1208] text-amber-300"
          : "bg-white/15 text-amber-200 border border-white/20"
      }`}
    >
      <Clock className="h-3 w-3" />
      Upcoming
    </span>
  );
}

function MatchCard({
  match,
  highlightedId,
  onShareFixture,
  copiedMatchId,
}: {
  match: FootballMatchData;
  highlightedId: string | null;
  onShareFixture: (match: FootballMatchData) => void;
  copiedMatchId: string | null;
}) {
  const teamA = match.resolvedTeamA || match.teamA;
  const teamALoc = match.resolvedTeamALoc ?? match.teamALoc;
  const teamB = match.resolvedTeamB || match.teamB;
  const teamBLoc = match.resolvedTeamBLoc ?? match.teamBLoc;
  const isFinal = match.round === "final";
  const hasScore = match.scoreA !== null && match.scoreB !== null;
  const isHighlighted = highlightedId === match.id;
  const isCopied = copiedMatchId === match.id;

  const whatsappMatchUrl = `https://wa.me/?text=${encodeURIComponent(
    `⚽ ${TOURNAMENT_INFO.shortTitle}\n${match.roundLabel}\n${teamA}${
      teamALoc ? ` (${teamALoc})` : ""
    } vs ${teamB}${teamBLoc ? ` (${teamBLoc})` : ""}\n📅 ${match.dateLabel} · ⏰ ${
      match.timeLabel
    }\n🏟️ ${match.venue}\nhttps://www.magheymela.com/football#match-${match.id}`
  )}`;

  return (
    <Card
      id={`match-${match.id}`}
      className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 p-0 flex flex-col bg-white shadow-sm ${
        isFinal
          ? "border-amber-400 shadow-lg ring-1 ring-amber-400/50"
          : "border-emerald-200/90 hover:border-emerald-400 hover:shadow-xl"
      } ${isHighlighted ? "ring-2 ring-emerald-600 shadow-xl" : ""}`}
    >
      {/* Top Broadcast Matchday Strip */}
      <div
        className={`px-4 py-2.5 flex items-center justify-between gap-2 ${
          isFinal
            ? "bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 text-[#052312]"
            : "bg-gradient-to-r from-[#052312] via-[#0d4a25] to-[#115e2f] text-white"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md shrink-0 ${
              isFinal
                ? "bg-[#052312] text-amber-300"
                : "bg-emerald-400/20 text-emerald-200"
            }`}
          >
            {match.id}
          </span>
          <span className="text-xs font-bold truncate">{match.roundLabel}</span>
          {match.bracket !== "center" && (
            <span className="hidden sm:inline text-[10px] font-medium opacity-80 shrink-0">
              · {match.bracket === "left" ? "Left Bracket" : "Right Bracket"}
            </span>
          )}
        </div>
        <div className="shrink-0">{getHeaderStatusPill(match.status, isFinal)}</div>
      </div>

      {/* Matchup Arena Body */}
      <div className="relative p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4 bg-gradient-to-b from-[#f4fbf7] via-white to-[#f6fcf8]">
        {/* Date / Kickoff Ribbon */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-emerald-950/85 bg-emerald-50/90 border border-emerald-200/80 rounded-xl px-3 py-1.5">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>{match.dateLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span>Kick-off {match.timeLabel}</span>
          </span>
        </div>

        {/* Sports Matchup Grid: Club A | Scoreboard / VS | Club B */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3.5 py-1">
          {/* Club A */}
          <div
            className={`rounded-xl p-2.5 sm:p-3.5 border transition-colors flex flex-col items-start gap-2 ${
              match.winnerSlot === "A"
                ? "border-emerald-500 bg-emerald-50/90 shadow-xs"
                : "border-emerald-200/80 bg-white"
            }`}
          >
            <div className="flex items-center justify-between w-full gap-1.5">
              <span className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-gradient-to-br from-emerald-600 to-green-700 text-white font-extrabold text-xs sm:text-sm tracking-tight flex items-center justify-center shadow-sm shrink-0">
                {getTeamMonogram(teamA)}
              </span>
              {match.winnerSlot === "A" && (
                <Badge className="bg-emerald-600 text-white text-[10px] px-1.5 py-0.5">
                  Winner
                </Badge>
              )}
            </div>
            <div className="w-full min-w-0">
              <div className="font-bold text-sm sm:text-base text-[#082414] leading-snug break-words font-playfair">
                {teamA}
              </div>
              {teamALoc ? (
                <div className="inline-block mt-1 text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                  {teamALoc}
                </div>
              ) : (
                <div className="mt-1 text-[10px] font-medium text-emerald-900/55">
                  Tournament Club
                </div>
              )}
            </div>
          </div>

          {/* Center Scoreboard / Match Time Box */}
          <div className="flex flex-col items-center justify-center px-0.5">
            {hasScore ? (
              <div className="px-3 py-2 rounded-xl bg-[#052312] text-amber-300 border border-emerald-400/50 font-extrabold text-lg sm:text-xl tracking-wider shadow-md tabular-nums">
                {match.scoreA} – {match.scoreB}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-emerald-600 to-green-700 text-white shadow-md border-2 border-emerald-200 flex items-center justify-center text-xs font-extrabold tracking-wide">
                  VS
                </div>
                <span className="text-[10px] font-bold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded-full whitespace-nowrap">
                  {match.timeLabel}
                </span>
              </div>
            )}
            {match.statusNote && (
              <span className="text-[10px] font-bold text-emerald-700 mt-1 text-center">
                {match.statusNote}
              </span>
            )}
          </div>

          {/* Club B */}
          <div
            className={`rounded-xl p-2.5 sm:p-3.5 border transition-colors flex flex-col items-end text-right gap-2 ${
              match.winnerSlot === "B"
                ? "border-emerald-500 bg-emerald-50/90 shadow-xs"
                : "border-emerald-200/80 bg-white"
            }`}
          >
            <div className="flex items-center justify-between w-full gap-1.5 flex-row-reverse">
              <span className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-gradient-to-br from-[#063318] to-[#0f5132] text-emerald-100 font-extrabold text-xs sm:text-sm tracking-tight flex items-center justify-center shadow-sm shrink-0">
                {getTeamMonogram(teamB)}
              </span>
              {match.winnerSlot === "B" && (
                <Badge className="bg-emerald-600 text-white text-[10px] px-1.5 py-0.5">
                  Winner
                </Badge>
              )}
            </div>
            <div className="w-full min-w-0">
              <div className="font-bold text-sm sm:text-base text-[#082414] leading-snug break-words font-playfair">
                {teamB}
              </div>
              {teamBLoc ? (
                <div className="inline-block mt-1 text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-950">
                  {teamBLoc}
                </div>
              ) : (
                <div className="mt-1 text-[10px] font-medium text-emerald-900/55">
                  Tournament Club
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Venue & Share Footer Bar */}
        <div className="pt-2.5 border-t border-emerald-200/70 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-900/75 min-w-0 truncate">
            <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">
              {match.winnerName
                ? `Winner: ${match.winnerName}`
                : match.venue}
            </span>
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={whatsappMatchUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Share ${teamA} vs ${teamB} on WhatsApp`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600/12 hover:bg-emerald-600/20 text-emerald-800 text-[11px] font-semibold transition-colors"
            >
              <MessageCircle className="h-3 w-3" />
              <span>WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => onShareFixture(match)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-100/85 hover:bg-emerald-200/80 text-emerald-950 text-[11px] font-semibold transition-colors"
            >
              {isCopied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3 w-3" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}

function BracketNode({
  match,
  onSelect,
}: {
  match: FootballMatchData;
  onSelect: (match: FootballMatchData) => void;
}) {
  const teamA = match.resolvedTeamA || match.teamA;
  const teamALoc = match.resolvedTeamALoc ?? match.teamALoc;
  const teamB = match.resolvedTeamB || match.teamB;
  const teamBLoc = match.resolvedTeamBLoc ?? match.teamBLoc;
  const hasScore = match.scoreA !== null && match.scoreB !== null;
  const isFinal = match.round === "final";

  return (
    <button
      type="button"
      onClick={() => onSelect(match)}
      className={`w-full text-left rounded-xl border p-2.5 transition-all hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 touch-manipulation ${
        isFinal
          ? "bg-gradient-to-br from-amber-400 via-amber-300 to-yellow-400 text-[#1b2a0f] border-amber-200 shadow-xl"
          : "bg-[#051d0f]/90 text-white border-emerald-400/35 hover:border-amber-300 shadow-md"
      }`}
    >
      <div className="flex items-center justify-between gap-1.5 mb-1.5">
        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
            isFinal
              ? "bg-[#052312] text-amber-300"
              : "bg-emerald-500/25 text-emerald-200"
          }`}
        >
          {isFinal ? "GRAND FINAL" : match.id}
        </span>
        <span
          className={`text-[10px] font-semibold ${
            isFinal ? "text-[#2a1208]" : "text-amber-200/90"
          }`}
        >
          {match.dateLabel.replace(" January 2027", " Jan")} · {match.timeLabel}
        </span>
      </div>

      <div className="space-y-1">
        <div
          className={`flex items-center justify-between gap-1.5 rounded-lg px-2 py-1 text-xs ${
            match.winnerSlot === "A"
              ? "bg-emerald-500/30 font-bold"
              : isFinal
              ? "bg-white/75 text-[#2a1208] font-semibold"
              : "bg-white/10"
          }`}
        >
          <span className="truncate">
            {teamA}
            {teamALoc ? (
              <span className="opacity-75 text-[10px]"> ({teamALoc})</span>
            ) : null}
          </span>
          {hasScore && (
            <span className="font-bold tabular-nums shrink-0">{match.scoreA}</span>
          )}
        </div>

        <div
          className={`flex items-center justify-between gap-1.5 rounded-lg px-2 py-1 text-xs ${
            match.winnerSlot === "B"
              ? "bg-emerald-500/30 font-bold"
              : isFinal
              ? "bg-white/75 text-[#2a1208] font-semibold"
              : "bg-white/10"
          }`}
        >
          <span className="truncate">
            {teamB}
            {teamBLoc ? (
              <span className="opacity-75 text-[10px]"> ({teamBLoc})</span>
            ) : null}
          </span>
          {hasScore && (
            <span className="font-bold tabular-nums shrink-0">{match.scoreB}</span>
          )}
        </div>
      </div>
    </button>
  );
}

export function FootballPortal({ initialMatches }: FootballPortalProps) {
  const [roundFilter, setRoundFilter] = useState<RoundFilter>("all");
  const [mobileBracketMode, setMobileBracketMode] =
    useState<MobileBracketMode>("vertical");
  const [posterZoomOpen, setPosterZoomOpen] = useState(false);
  const [selectedBracketMatch, setSelectedBracketMatch] =
    useState<FootballMatchData | null>(null);
  const [highlightedMatchId, setHighlightedMatchId] = useState<string | null>(
    null
  );
  const [copiedTournament, setCopiedTournament] = useState(false);
  const [copiedMatchId, setCopiedMatchId] = useState<string | null>(null);

  const byId = useMemo(() => {
    const map: Record<string, FootballMatchData> = {};
    for (const m of initialMatches) map[m.id] = m;
    return map;
  }, [initialMatches]);

  const filteredMatches = useMemo(() => {
    if (roundFilter === "all") return initialMatches;
    return initialMatches.filter((m) => m.round === roundFilter);
  }, [initialMatches, roundFilter]);

  const counts = useMemo(
    () => ({
      all: initialMatches.length,
      opening: initialMatches.filter((m) => m.round === "opening").length,
      qf: initialMatches.filter((m) => m.round === "qf").length,
      sf: initialMatches.filter((m) => m.round === "sf").length,
      final: initialMatches.filter((m) => m.round === "final").length,
    }),
    [initialMatches]
  );

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCopyTournamentLink = async () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/football`
        : "https://www.magheymela.com/football";
    try {
      await navigator.clipboard.writeText(url);
      setCopiedTournament(true);
      setTimeout(() => setCopiedTournament(false), 2000);
    } catch {
      // Clipboard unsupported
    }
  };

  const handleNativeTournamentShare = async () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/football`
        : "https://www.magheymela.com/football";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: TOURNAMENT_INFO.title,
          text: `${TOURNAMENT_INFO.title} (${TOURNAMENT_INFO.dates}) at ${TOURNAMENT_INFO.fullVenue}`,
          url,
        });
        return;
      } catch {
        // User cancelled or share failed
      }
    }
    handleCopyTournamentLink();
  };

  const handleShareFixture = async (match: FootballMatchData) => {
    const teamA = match.resolvedTeamA || match.teamA;
    const teamB = match.resolvedTeamB || match.teamB;
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/football#match-${match.id}`
        : `https://www.magheymela.com/football#match-${match.id}`;
    const text = `${TOURNAMENT_INFO.shortTitle} · ${match.roundLabel}: ${teamA} vs ${teamB} (${match.dateLabel}, ${match.timeLabel}) at ${match.venue}`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: `${teamA} vs ${teamB}`, text, url });
        return;
      } catch {
        // Fallback to copy
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopiedMatchId(match.id);
      setTimeout(() => setCopiedMatchId(null), 1800);
    } catch {
      // Ignore
    }
  };

  const jumpToFixtureCard = (match: FootballMatchData) => {
    setSelectedBracketMatch(match);
    setHighlightedMatchId(match.id);
  };

  const tournamentWhatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `🏆 ${TOURNAMENT_INFO.title}\n📅 ${TOURNAMENT_INFO.dates}\n🏟️ ${TOURNAMENT_INFO.fullVenue}\n⏰ Opening Matches: ${TOURNAMENT_INFO.openingTime} | Final: ${TOURNAMENT_INFO.finalDate} at ${TOURNAMENT_INFO.finalTime}\nCheck fixtures & bracket: https://www.magheymela.com/football`
  )}`;

  const DesktopBracketTree = () => (
    <div className="relative overflow-hidden min-w-[960px] rounded-3xl bg-gradient-to-br from-[#052312] via-[#0d4a25] to-[#063318] border border-emerald-400/35 p-5 sm:p-7 shadow-2xl">
      <Image
        src="/stadiumbg.jpg"
        alt=""
        aria-hidden="true"
        fill
        sizes="1152px"
        quality={70}
        className="pointer-events-none object-cover object-center opacity-45 blur-[1px] scale-[1.02]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#041f0f]/55 via-emerald-950/35 to-[#062b16]/65"
      />
      <div className="relative z-10 text-center mb-6">
        <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">
          Official Knockout Progression
        </div>
        <h3 className="text-xl font-bold font-playfair text-white mt-1">
          Road to the Championship Final · {TOURNAMENT_INFO.finalDate}
        </h3>
      </div>

      <div className="relative z-10 grid grid-cols-7 gap-3 items-center">
        {/* Col 1: Left Opening */}
        <div className="space-y-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 text-center pb-1 border-b border-white/15">
            Left Opening
          </div>
          {["M1", "M2", "M3", "M4"].map(
            (id) => byId[id] && <BracketNode key={id} match={byId[id]} onSelect={jumpToFixtureCard} />
          )}
        </div>

        {/* Col 2: Left Quarter-Finals */}
        <div className="flex flex-col justify-around h-full py-8 space-y-12">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 text-center pb-1 border-b border-white/15">
            Quarter-Finals
          </div>
          {byId["QF1"] && <BracketNode match={byId["QF1"]} onSelect={jumpToFixtureCard} />}
          {byId["QF2"] && <BracketNode match={byId["QF2"]} onSelect={jumpToFixtureCard} />}
        </div>

        {/* Col 3: Left Semi-Final */}
        <div className="flex flex-col justify-center h-full">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 text-center pb-1 mb-3 border-b border-white/15">
            Semi-Final 1
          </div>
          {byId["SF1"] && <BracketNode match={byId["SF1"]} onSelect={jumpToFixtureCard} />}
        </div>

        {/* Col 4: Center Grand Final */}
        <div className="flex flex-col items-center justify-center px-1 space-y-3">
          <motion.img
            src="/football.png"
            alt="12th CM Gold Cup Football"
            animate={{ rotate: [0, 220, 325, 360] }}
            transition={{
              repeat: Infinity,
              repeatDelay: 1.5,
              duration: 2.6,
              times: [0, 0.35, 0.72, 1],
              ease: "easeOut",
            }}
            className="h-14 w-14 object-contain drop-shadow-[0_6px_16px_rgba(245,158,11,0.4)]"
          />
          {byId["FINAL"] && (
            <BracketNode match={byId["FINAL"]} onSelect={jumpToFixtureCard} />
          )}
          <div className="text-[11px] font-semibold text-amber-200/90 text-center">
            {TOURNAMENT_INFO.venue}
          </div>
        </div>

        {/* Col 5: Right Semi-Final */}
        <div className="flex flex-col justify-center h-full">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 text-center pb-1 mb-3 border-b border-white/15">
            Semi-Final 2
          </div>
          {byId["SF2"] && <BracketNode match={byId["SF2"]} onSelect={jumpToFixtureCard} />}
        </div>

        {/* Col 6: Right Quarter-Finals */}
        <div className="flex flex-col justify-around h-full py-8 space-y-12">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 text-center pb-1 border-b border-white/15">
            Quarter-Finals
          </div>
          {byId["QF3"] && <BracketNode match={byId["QF3"]} onSelect={jumpToFixtureCard} />}
          {byId["QF4"] && <BracketNode match={byId["QF4"]} onSelect={jumpToFixtureCard} />}
        </div>

        {/* Col 7: Right Opening */}
        <div className="space-y-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 text-center pb-1 border-b border-white/15">
            Right Opening
          </div>
          {["M5", "M6", "M7", "M8"].map(
            (id) => byId[id] && <BracketNode key={id} match={byId[id]} onSelect={jumpToFixtureCard} />
          )}
        </div>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#f4fbf7] pb-28 md:pb-16 overflow-x-hidden">
      {/* A. GREEN STADIUM CHAMPIONSHIP HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#052312] via-[#0d4a25] to-[#063318] text-white py-12 sm:py-16 md:py-20 px-4 border-b border-emerald-400/30">
        {/* Crisp Lightly Blurred Green Stadium Turf Backdrop */}
        <Image
          src="/stadiumbg.jpg"
          alt=""
          aria-hidden="true"
          fill
          priority
          sizes="100vw"
          quality={70}
          className="pointer-events-none object-cover object-center opacity-55 blur-[1px] scale-[1.02]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#041f0f]/55 via-emerald-950/35 to-[#062b16]/65"
        />
        {/* Soft Stadium Floodlights */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-lime-300/15 blur-3xl"
        />

        <div className="container relative mx-auto max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5 text-center lg:text-left">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-200">
                12th Edition · 2027
              </p>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-playfair leading-tight tracking-tight text-white drop-shadow-sm">
                12th All India Chief Minister&apos;s Gold Cup Football Tournament – 2027
              </h1>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 backdrop-blur-md border border-white/25 text-white font-medium">
                  <Calendar className="h-4 w-4 text-amber-200 shrink-0" />
                  <span>{TOURNAMENT_INFO.dates}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 backdrop-blur-md border border-white/25 text-white font-medium">
                  <MapPin className="h-4 w-4 text-emerald-300 shrink-0" />
                  <span>{TOURNAMENT_INFO.fullVenue}</span>
                </span>
              </div>

              <p className="text-sm sm:text-base text-amber-50/95 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Sixteen top regional, national, and international football clubs
                compete across 15 knockout fixtures at Jorethang Football
                Stadium—opening rounds kick off at{" "}
                <strong className="text-amber-200">{TOURNAMENT_INFO.openingTime}</strong>,
                culminating in the{" "}
                <strong className="text-amber-200">
                  Grand Final on {TOURNAMENT_INFO.finalDate} at {TOURNAMENT_INFO.finalTime}
                </strong>
                .
              </p>

              {/* Hero CTAs + Share Controls */}
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
                <Button
                  size="lg"
                  onClick={() => scrollToSection("fixtures")}
                  className="rounded-full bg-white text-[#073017] hover:bg-emerald-50 font-bold px-6 shadow-lg"
                >
                  <Calendar className="mr-2 h-4 w-4 text-emerald-700" />
                  View Fixtures
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => scrollToSection("bracket")}
                  className="rounded-full bg-white/12 hover:bg-white/20 border-white/30 text-white font-semibold px-6 backdrop-blur-md"
                >
                  <Trophy className="mr-2 h-4 w-4 text-amber-200" />
                  Knockout Bracket
                </Button>

                <Link href={TOURNAMENT_INFO.mapRoute}>
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto rounded-full bg-white/12 hover:bg-white/20 border-white/30 text-white font-semibold px-5 backdrop-blur-md"
                  >
                    <Compass className="mr-2 h-4 w-4 text-emerald-300" />
                    Stadium Map
                  </Button>
                </Link>
              </div>

              {/* Share Tournament Row */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleNativeTournamentShare}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/22 border border-white/25 text-xs font-semibold text-white transition-colors"
                >
                  <Share2 className="h-3.5 w-3.5 text-amber-200" />
                  <span>Share Tournament</span>
                </button>
                <a
                  href={tournamentWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors shadow-xs"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyTournamentLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/22 border border-white/25 text-xs font-semibold text-white transition-colors"
                >
                  {copiedTournament ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Hero Championship Card */}
            <div className="lg:col-span-4 flex flex-col items-center">
              <div className="w-full max-w-xs rounded-3xl bg-white/12 backdrop-blur-xl border border-amber-200/35 p-6 text-center space-y-4 shadow-2xl">
                <div className="relative h-24 w-24 mx-auto flex items-center justify-center">
                  <motion.div
                    animate={{
                      y: [0, -14, 0, -7, 0],
                      scaleX: [1.05, 0.96, 1.08, 0.98, 1],
                      scaleY: [0.93, 1.04, 0.92, 1.02, 1],
                    }}
                    transition={{
                      repeat: Infinity,
                      repeatDelay: 1.2,
                      duration: 2.2,
                      times: [0, 0.25, 0.5, 0.75, 1],
                      ease: "easeInOut",
                    }}
                    className="h-20 w-20 flex items-center justify-center"
                  >
                    <motion.img
                      src="/football.png"
                      alt="Football icon for 12th All India CM Gold Cup 2027"
                      animate={{ rotate: [0, 210, 320, 360] }}
                      transition={{
                        repeat: Infinity,
                        repeatDelay: 1.2,
                        duration: 2.2,
                        times: [0, 0.35, 0.72, 1],
                        ease: "easeOut",
                      }}
                      className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)]"
                    />
                  </motion.div>
                  <motion.span
                    aria-hidden="true"
                    animate={{
                      scaleX: [1.05, 0.55, 1.1, 0.75, 0.95],
                      opacity: [0.5, 0.2, 0.55, 0.3, 0.4],
                    }}
                    transition={{
                      repeat: Infinity,
                      repeatDelay: 1.2,
                      duration: 2.2,
                      times: [0, 0.25, 0.5, 0.75, 1],
                      ease: "easeInOut",
                    }}
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 h-2.5 w-14 rounded-full bg-black/45 blur-[4px]"
                  />
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-200">
                    Jorethang Stadium
                  </div>
                  <div className="text-lg font-bold font-playfair text-white">
                    16 Teams · 15 Matches
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-white/20">
                  <div className="rounded-xl bg-black/20 p-2.5">
                    <div className="text-amber-100/80 text-[10px] uppercase">
                      Opening Rounds
                    </div>
                    <div className="font-bold text-amber-200 mt-0.5">
                      {TOURNAMENT_INFO.openingTime}
                    </div>
                  </div>
                  <div className="rounded-xl bg-black/20 p-2.5">
                    <div className="text-amber-100/80 text-[10px] uppercase">
                      Grand Final
                    </div>
                    <div className="font-bold text-amber-200 mt-0.5">
                      22 Jan · {TOURNAMENT_INFO.finalTime}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* B. FULL-WIDTH OFFICIAL FIXTURES POSTER (No background card) */}
      <section
        id="poster"
        className="w-full bg-[#f4fbf7] border-b border-emerald-200/70 py-8 sm:py-12"
      >
        <div className="container mx-auto max-w-6xl px-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Official Reference Poster
            </span>
            <h2 className="text-xl sm:text-2xl font-bold font-playfair text-[#082414]">
              Official Tournament Fixtures Bracket Poster
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              type="button"
              size="sm"
              onClick={() => setPosterZoomOpen(true)}
              className="rounded-full bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-700 hover:to-green-800 text-white font-bold gap-1.5 shadow-sm"
            >
              <Expand className="h-3.5 w-3.5" />
              <span>Zoom Poster</span>
            </Button>
            <a
              href={TOURNAMENT_INFO.posterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-emerald-50 border border-emerald-300 text-xs font-semibold text-[#082414] transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5 text-emerald-700" />
              <span>Open Full Poster</span>
            </a>
          </div>
        </div>

        {/* Full-Width Responsive Poster Directly Without Card Container */}
        <div className="w-full">
          <button
            type="button"
            onClick={() => setPosterZoomOpen(true)}
            aria-label="Open full-size tournament fixtures poster"
            className="w-full block cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <Image
              src={TOURNAMENT_INFO.posterUrl}
              alt="Official fixtures bracket poster of the 12th All India Chief Minister's Gold Cup Football Tournament 2027 at Jorethang Football Stadium, Sikkim (5 January to 22 January 2027)"
              width={1170}
              height={828}
              sizes="100vw"
              quality={85}
              className="w-full h-auto object-contain mx-auto block"
            />
          </button>
        </div>
      </section>

      {/* C. INTERACTIVE SPORTS FIXTURES & RESULTS */}
      <section id="fixtures" className="py-12 sm:py-16 px-4">
        <div className="container mx-auto max-w-6xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Complete Match Schedule
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold font-playfair text-[#082414]">
                Tournament Fixtures &amp; Results
              </h2>
              <p className="text-xs sm:text-sm text-emerald-950/70">
                All 15 official fixtures in chronological knockout stages. Scores
                and winners appear automatically once officially confirmed.
              </p>
            </div>

            {/* Round Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-1">
              {(
                [
                  { id: "all", label: `All (${counts.all})` },
                  { id: "opening", label: `Opening (${counts.opening})` },
                  { id: "qf", label: `Quarter-Finals (${counts.qf})` },
                  { id: "sf", label: `Semi-Finals (${counts.sf})` },
                  { id: "final", label: `Final (${counts.final})` },
                ] as const
              ).map((tab) => {
                const active = roundFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRoundFilter(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap shrink-0 transition-all touch-manipulation ${
                      active
                        ? "bg-gradient-to-r from-emerald-600 to-green-700 text-white border-emerald-700 shadow-sm"
                        : "bg-white text-emerald-950/80 border-emerald-200 hover:border-emerald-400"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {filteredMatches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                highlightedId={highlightedMatchId}
                onShareFixture={handleShareFixture}
                copiedMatchId={copiedMatchId}
              />
            ))}
          </div>
        </div>
      </section>

      {/* D. INTERACTIVE KNOCKOUT BRACKET */}
      <section
        id="bracket"
        className="py-12 sm:py-16 px-4 bg-gradient-to-b from-emerald-50/75 via-[#f4fbf7] to-emerald-50/50 border-y border-emerald-200/70"
      >
        <div className="container mx-auto max-w-7xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 mb-1">
                Tournament Tree
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold font-playfair text-[#082414]">
                Interactive Knockout Bracket
              </h2>
              <p className="text-xs sm:text-sm text-emerald-950/70 mt-1">
                Tap any match card in the bracket to view match details or share.
              </p>
            </div>

            {/* Mobile Layout Switcher */}
            <div className="flex lg:hidden bg-emerald-100/80 p-1 rounded-xl border border-emerald-200 self-start">
              <button
                type="button"
                onClick={() => setMobileBracketMode("vertical")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  mobileBracketMode === "vertical"
                    ? "bg-white text-emerald-950 shadow-2xs"
                    : "text-emerald-900/70"
                }`}
              >
                Vertical Rounds
              </button>
              <button
                type="button"
                onClick={() => setMobileBracketMode("horizontal")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  mobileBracketMode === "horizontal"
                    ? "bg-white text-emerald-950 shadow-2xs"
                    : "text-emerald-900/70"
                }`}
              >
                Scrollable Tree
              </button>
            </div>
          </div>

          {/* Desktop Symmetric Bracket */}
          <div className="hidden lg:block overflow-x-auto pb-2">
            <DesktopBracketTree />
          </div>

          {/* Mobile / Tablet Responsive Bracket */}
          <div className="lg:hidden">
            {mobileBracketMode === "horizontal" ? (
              <div className="overflow-x-auto pb-3 -mx-2 px-2">
                <DesktopBracketTree />
              </div>
            ) : (
              <div className="space-y-4">
                {(
                  [
                    {
                      title: "1. Opening Round (Left & Right Brackets)",
                      ids: ["M1", "M5", "M2", "M6", "M3", "M7", "M4", "M8"],
                    },
                    {
                      title: "2. Quarter-Finals (13–17 January 2027)",
                      ids: ["QF1", "QF3", "QF2", "QF4"],
                    },
                    {
                      title: "3. Semi-Finals (19–20 January 2027)",
                      ids: ["SF1", "SF2"],
                    },
                    {
                      title: "4. Grand Final (22 January 2027 · 12:00 PM)",
                      ids: ["FINAL"],
                    },
                  ] as const
                ).map((stage) => (
                  <div
                    key={stage.title}
                    className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#052312] via-[#0d4a25] to-[#063318] border border-emerald-400/35 p-4 space-y-3 shadow-md"
                  >
                    <img
                      src="/stadiumbg.jpg"
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35 blur-[1px] scale-[1.02]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#041f0f]/55 via-emerald-950/35 to-[#062b16]/65"
                    />
                    <h3 className="relative z-10 text-xs font-bold uppercase tracking-wider text-amber-300">
                      {stage.title}
                    </h3>
                    <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {stage.ids.map(
                        (id) =>
                          byId[id] && (
                            <BracketNode
                              key={id}
                              match={byId[id]}
                              onSelect={jumpToFixtureCard}
                            />
                          )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* E. TOURNAMENT INFORMATION & PARTICIPATING TEAMS */}
      <section id="info" className="py-12 sm:py-16 px-4">
        <div className="container mx-auto max-w-6xl space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-5 rounded-2xl border-emerald-200/90 bg-white p-5 sm:p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold uppercase tracking-wider">
                <Info className="h-4 w-4" />
                <span>Tournament Information</span>
              </div>
              <h2 className="text-2xl font-bold font-playfair text-[#082414]">
                12th Edition Overview &amp; Venue
              </h2>
              <p className="text-sm text-emerald-950/75 leading-relaxed">
                Organised alongside Sikkim&apos;s iconic Maghey Sankranti Mela,
                the All India Chief Minister&apos;s Gold Cup brings together 16
                competitive teams from Sikkim, neighbouring Indian states, and
                Bhutan at the Jorethang Football Stadium.
              </p>

              <dl className="space-y-2.5 pt-2 border-t border-emerald-200/70 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-emerald-950/65">Official Title</dt>
                  <dd className="font-semibold text-right text-[#082414]">
                    12th All India CM Gold Cup 2027
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-emerald-950/65">Dates</dt>
                  <dd className="font-semibold text-right text-[#082414]">
                    {TOURNAMENT_INFO.dates}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-emerald-950/65">Venue</dt>
                  <dd className="font-semibold text-right text-[#082414]">
                    {TOURNAMENT_INFO.fullVenue}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-emerald-950/65">Opening Kick-off</dt>
                  <dd className="font-semibold text-right text-[#082414]">
                    {TOURNAMENT_INFO.openingTime}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-emerald-950/65">Grand Final</dt>
                  <dd className="font-bold text-right text-emerald-700">
                    {TOURNAMENT_INFO.finalDate} · {TOURNAMENT_INFO.finalTime}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <Link href={TOURNAMENT_INFO.mapRoute} className="flex-1">
                  <Button className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-700 hover:to-green-800 text-white font-semibold gap-1.5">
                    <Compass className="h-4 w-4" />
                    Directions to Stadium
                  </Button>
                </Link>
                <Link href="/events" className="flex-1">
                  <Button
                    variant="outline"
                    className="w-full rounded-xl border-emerald-300 text-emerald-950 hover:bg-emerald-50 font-semibold gap-1.5"
                  >
                    <span>All Mela Events</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Participating Teams Directory */}
            <Card className="lg:col-span-7 rounded-2xl border-emerald-200/90 bg-white p-5 sm:p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold uppercase tracking-wider">
                    <Users className="h-4 w-4" />
                    <span>16 Competing Clubs</span>
                  </div>
                  <h2 className="text-2xl font-bold font-playfair text-[#082414] mt-1">
                    Participating Teams
                  </h2>
                </div>
                <Badge
                  variant="outline"
                  className="text-xs font-semibold border-emerald-300 bg-emerald-50 text-emerald-900"
                >
                  Left Bracket (8) · Right Bracket (8)
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PARTICIPATING_TEAMS.map((team) => (
                  <a
                    key={team.name}
                    href={`#match-${team.openingMatchId}`}
                    className="flex items-center justify-between gap-2.5 p-3 rounded-xl border border-emerald-200/75 bg-[#f4fbf7] hover:bg-emerald-50 hover:border-emerald-400 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`h-8 w-8 rounded-lg font-extrabold text-[11px] flex items-center justify-center shrink-0 text-white ${
                          team.bracket === "Left Bracket"
                            ? "bg-gradient-to-br from-emerald-600 to-green-700"
                            : "bg-gradient-to-br from-[#063318] to-[#0f5132]"
                        }`}
                      >
                        {getTeamMonogram(team.name)}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#082414] truncate">
                          {team.name}
                        </div>
                        <div className="text-[11px] text-emerald-900/70 truncate">
                          {team.location}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-full shrink-0">
                      {team.openingDate}
                    </span>
                  </a>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Poster Zoom / Lightbox Dialog */}
      <Dialog open={posterZoomOpen} onOpenChange={setPosterZoomOpen}>
        <DialogContent
          showCloseButton={false}
          className="w-[calc(100%-1rem)] sm:max-w-5xl max-h-[92dvh] p-0 gap-0 overflow-hidden bg-[#041b0d] border-emerald-400/40 flex flex-col"
        >
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-3 text-white shrink-0">
            <DialogHeader className="text-left">
              <DialogTitle className="text-sm sm:text-base font-bold font-playfair text-white">
                {TOURNAMENT_INFO.title}
              </DialogTitle>
              <DialogDescription className="text-xs text-amber-200/85">
                {TOURNAMENT_INFO.dates} · {TOURNAMENT_INFO.fullVenue}
              </DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={TOURNAMENT_INFO.posterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Open Original</span>
              </a>
              <button
                type="button"
                onClick={() => setPosterZoomOpen(false)}
                aria-label="Close poster lightbox"
                className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 min-h-0 overflow-auto p-2 sm:p-4 flex items-center justify-center">
            <img
              src={TOURNAMENT_INFO.posterUrl}
              alt="Full view of 12th All India Chief Minister's Gold Cup Football Tournament 2027 fixtures poster"
              className="w-full h-auto max-h-[80dvh] object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Bracket Match Quick-Detail Modal */}
      <Dialog
        open={Boolean(selectedBracketMatch)}
        onOpenChange={(open) => {
          if (!open) setSelectedBracketMatch(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="w-[calc(100%-1rem)] sm:max-w-lg p-0 border-0 bg-transparent shadow-none"
        >
          <DialogTitle className="sr-only">
            {selectedBracketMatch
              ? `${selectedBracketMatch.roundLabel}: ${
                  selectedBracketMatch.resolvedTeamA ||
                  selectedBracketMatch.teamA
                } vs ${
                  selectedBracketMatch.resolvedTeamB ||
                  selectedBracketMatch.teamB
                }`
              : "Match Fixture Details"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {selectedBracketMatch
              ? `${selectedBracketMatch.dateLabel} at ${selectedBracketMatch.timeLabel}, ${selectedBracketMatch.venue}`
              : "Football match fixture details"}
          </DialogDescription>
          {selectedBracketMatch && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setSelectedBracketMatch(null)}
                aria-label="Close match details"
                className="absolute -top-3 right-2 z-20 h-8 w-8 rounded-full bg-white text-stone-900 border border-emerald-300 shadow-md hover:bg-emerald-50 flex items-center justify-center"
              >
                <X className="h-4 w-4" />
              </button>
              <MatchCard
                match={selectedBracketMatch}
                highlightedId={null}
                onShareFixture={handleShareFixture}
                copiedMatchId={copiedMatchId}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
