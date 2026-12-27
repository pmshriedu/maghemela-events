import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import {
  BracketSide,
  FootballMatchData,
  INITIAL_FOOTBALL_MATCHES,
  MatchRound,
  MatchStatus,
  WinnerSlot,
  resolveBracketMatches,
} from "@/lib/football-data";

async function ensureAdmin() {
  const session = await getServerSession(authOptions);
  if (
    !session ||
    !(session as any).user ||
    (session as any).user.role !== "ADMIN"
  ) {
    return false;
  }
  return true;
}

export async function GET() {
  try {
    if (!(await ensureAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let rows = await prisma.footballMatch.findMany({
      orderBy: [{ sortOrder: "asc" }],
    });

    if (rows.length === 0) {
      for (const m of INITIAL_FOOTBALL_MATCHES) {
        await prisma.footballMatch.upsert({
          where: { id: m.id },
          update: {},
          create: {
            id: m.id,
            round: m.round,
            roundLabel: m.roundLabel,
            bracket: m.bracket,
            matchNumber: m.matchNumber,
            dateLabel: m.dateLabel,
            timeLabel: m.timeLabel,
            matchDate: new Date(m.matchDate),
            venue: m.venue,
            teamA: m.teamA,
            teamALoc: m.teamALoc ?? null,
            teamB: m.teamB,
            teamBLoc: m.teamBLoc ?? null,
            sourceA: m.sourceA ?? null,
            sourceB: m.sourceB ?? null,
            status: m.status,
            scoreA: m.scoreA,
            scoreB: m.scoreB,
            winnerSlot: m.winnerSlot,
            statusNote: m.statusNote ?? null,
            sortOrder: m.sortOrder,
          },
        });
      }
      rows = await prisma.footballMatch.findMany({
        orderBy: [{ sortOrder: "asc" }],
      });
    }

    const mapped: FootballMatchData[] = rows.map((r) => ({
      id: r.id,
      round: r.round as MatchRound,
      roundLabel: r.roundLabel,
      bracket: r.bracket as BracketSide,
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
      status: r.status as MatchStatus,
      scoreA: r.scoreA,
      scoreB: r.scoreB,
      winnerSlot: (r.winnerSlot as WinnerSlot) || null,
      statusNote: r.statusNote,
      sortOrder: r.sortOrder,
    }));

    return NextResponse.json(resolveBracketMatches(mapped));
  } catch (error) {
    console.error("Error fetching admin football matches:", error);
    return NextResponse.json(
      { error: "Failed to fetch football fixtures" },
      { status: 500 }
    );
  }
}
