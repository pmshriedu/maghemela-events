import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  BracketSide,
  FootballMatchData,
  INITIAL_FOOTBALL_MATCHES,
  MatchRound,
  MatchStatus,
  TOURNAMENT_INFO,
  WinnerSlot,
  resolveBracketMatches,
} from "@/lib/football-data";
import { jsonWithCors, handleOptions } from "@/lib/cors";

export const dynamic = "force-dynamic";

export async function OPTIONS() {
  return handleOptions();
}

export async function GET() {
  try {
    const rows = await prisma.footballMatch.findMany({
      orderBy: [{ sortOrder: "asc" }],
    });

    if (rows.length > 0) {
      const mapped: FootballMatchData[] = rows.map((r) => ({
        id: r.id,
        round: (r.round as MatchRound) || "opening",
        roundLabel: r.roundLabel,
        bracket: (r.bracket as BracketSide) || "left",
        matchNumber: r.matchNumber,
        dateLabel: r.dateLabel,
        timeLabel: r.timeLabel,
        matchDate: r.matchDate.toISOString(),
        venue: r.venue,
        teamA: r.teamA,
        teamALoc: r.teamALoc,
        teamB: r.teamB,
        teamBLoc: r.teamBLoc,
        sourceA: r.sourceA,
        sourceB: r.sourceB,
        status: (r.status as MatchStatus) || "upcoming",
        scoreA: r.scoreA,
        scoreB: r.scoreB,
        winnerSlot: (r.winnerSlot as WinnerSlot) || null,
        statusNote: r.statusNote,
        sortOrder: r.sortOrder,
      }));

      return jsonWithCors({
        success: true,
        source: "database",
        tournament: TOURNAMENT_INFO,
        matches: resolveBracketMatches(mapped),
      });
    }
  } catch (err) {
    console.warn("Falling back to static football fixtures:", err);
  }

  return jsonWithCors({
    success: true,
    source: "fallback",
    tournament: TOURNAMENT_INFO,
    matches: resolveBracketMatches(INITIAL_FOOTBALL_MATCHES),
  });
}
