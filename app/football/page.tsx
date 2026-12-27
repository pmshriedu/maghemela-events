import { Metadata } from "next";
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
import { FootballPortal } from "@/components/football/football-portal";
import { DesktopDock } from "@/components/navigation/desktop-dock";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { Footer } from "@/components/home/footer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute:
      "12th All India Chief Minister's Gold Cup Football Tournament 2027 | Jorethang",
  },
  description:
    "Explore the complete fixtures, participating teams, match schedule and knockout stages of the 12th All India Chief Minister's Gold Cup Football Tournament 2027 at Jorethang Football Stadium, Sikkim.",
  keywords: [
    "12th All India Chief Minister's Gold Cup Football Tournament 2027",
    "CM Gold Cup Jorethang 2027",
    "Jorethang Football Stadium",
    "Sikkim football tournament 2027",
    "Maghey Sankranti Mela football fixtures",
  ],
  openGraph: {
    title:
      "12th All India Chief Minister's Gold Cup Football Tournament 2027 | Jorethang",
    description:
      "Explore the complete fixtures, participating teams, match schedule and knockout stages of the 12th All India Chief Minister's Gold Cup Football Tournament 2027 at Jorethang Football Stadium, Sikkim.",
    url: "/football",
    images: [
      {
        url: "/footballbanner.jpeg",
        width: 1600,
        height: 1131,
        alt: "Official fixtures poster of the 12th All India Chief Minister's Gold Cup Football Tournament 2027 at Jorethang Football Stadium",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "12th All India Chief Minister's Gold Cup Football Tournament 2027 | Jorethang",
    description:
      "Complete fixtures, teams, knockout bracket and schedule for 5 January – 22 January 2027 at Jorethang Football Stadium, Sikkim.",
    images: ["/footballbanner.jpeg"],
  },
};

async function getTournamentMatches(): Promise<FootballMatchData[]> {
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
      return resolveBracketMatches(mapped);
    }
  } catch (err) {
    console.warn("Using static football fixtures fallback:", err);
  }

  return resolveBracketMatches(INITIAL_FOOTBALL_MATCHES);
}

export default async function FootballPage() {
  const matches = await getTournamentMatches();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: TOURNAMENT_INFO.title,
    description:
      "12th All India Chief Minister's Gold Cup Football Tournament 2027 featuring 16 teams across 15 knockout fixtures at Jorethang Football Stadium, Sikkim.",
    startDate: "2027-01-05T13:30:00+05:30",
    endDate: "2027-01-22T15:00:00+05:30",
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "StadiumOrArena",
      name: TOURNAMENT_INFO.venue,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Jorethang",
        addressRegion: "Sikkim",
        postalCode: "737121",
        addressCountry: "IN",
      },
    },
    image: ["https://www.magheymela.com/footballbanner.jpeg"],
    url: "https://www.magheymela.com/football",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FootballPortal initialMatches={matches} />
      <Footer />
      <DesktopDock />
      <MobileNav />
    </>
  );
}
