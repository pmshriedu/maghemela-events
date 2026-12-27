export type MatchRound = "opening" | "qf" | "sf" | "final";
export type BracketSide = "left" | "right" | "center";
export type MatchStatus = "upcoming" | "live" | "completed";
export type WinnerSlot = "A" | "B" | null;

export interface FootballMatchData {
  id: string;
  round: MatchRound;
  roundLabel: string;
  bracket: BracketSide;
  matchNumber: number;
  dateLabel: string;
  timeLabel: string;
  matchDate: string; // ISO string
  venue: string;
  teamA: string;
  teamALoc?: string | null;
  teamB: string;
  teamBLoc?: string | null;
  sourceA?: string | null;
  sourceB?: string | null;
  status: MatchStatus;
  scoreA: number | null;
  scoreB: number | null;
  winnerSlot: WinnerSlot;
  statusNote?: string | null;
  sortOrder: number;
  // Derived fields from resolved bracket progression
  resolvedTeamA?: string;
  resolvedTeamALoc?: string | null;
  resolvedTeamB?: string;
  resolvedTeamBLoc?: string | null;
  winnerName?: string | null;
}

export const TOURNAMENT_INFO = {
  title: "12th All India Chief Minister's Gold Cup Football Tournament – 2027",
  shortTitle: "12th CM Gold Cup 2027",
  edition: "12th Edition · 2027",
  dates: "5 January 2027 – 22 January 2027",
  shortDates: "5–22 January 2027",
  venue: "Jorethang Football Stadium",
  fullVenue: "Jorethang Football Stadium, Sikkim",
  openingTime: "1:30 PM",
  finalDate: "22 January 2027",
  finalTime: "12:00 PM",
  posterUrl: "/footballbanner.jpeg",
  iconUrl: "/football.png",
  mapRoute: "/map?venue=venue-football-stadium",
};

export interface ParticipatingTeam {
  name: string;
  location: string;
  bracket: "Left Bracket" | "Right Bracket";
  openingMatchId: string;
  openingDate: string;
}

export const INITIAL_FOOTBALL_MATCHES: FootballMatchData[] = [
  // LEFT BRACKET - OPENING ROUND
  {
    id: "M1",
    round: "opening",
    roundLabel: "Opening Round · Match 1",
    bracket: "left",
    matchNumber: 1,
    dateLabel: "05 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-05T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Red Panda FC",
    teamALoc: "Sikkim",
    teamB: "GTA XI",
    teamBLoc: null,
    sourceA: null,
    sourceB: null,
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 1,
  },
  {
    id: "M2",
    round: "opening",
    roundLabel: "Opening Round · Match 2",
    bracket: "left",
    matchNumber: 2,
    dateLabel: "07 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-07T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Siniolchu FC",
    teamALoc: "Sikkim",
    teamB: "Kanwal FC",
    teamBLoc: "Jammu & Kashmir",
    sourceA: null,
    sourceB: null,
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 2,
  },
  {
    id: "M3",
    round: "opening",
    roundLabel: "Opening Round · Match 3",
    bracket: "left",
    matchNumber: 3,
    dateLabel: "09 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-09T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Deepak Brother's",
    teamALoc: "Jharkhand",
    teamB: "Sudeva FC",
    teamBLoc: "Delhi",
    sourceA: null,
    sourceB: null,
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 3,
  },
  {
    id: "M4",
    round: "opening",
    roundLabel: "Opening Round · Match 4",
    bracket: "left",
    matchNumber: 4,
    dateLabel: "11 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-11T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Meghalaya FC",
    teamALoc: null,
    teamB: "Kamtapur Warriors FC",
    teamBLoc: "Assam",
    sourceA: null,
    sourceB: null,
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 4,
  },

  // RIGHT BRACKET - OPENING ROUND
  {
    id: "M5",
    round: "opening",
    roundLabel: "Opening Round · Match 5",
    bracket: "right",
    matchNumber: 5,
    dateLabel: "06 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-06T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Singling SC",
    teamALoc: "Sikkim",
    teamB: "Paro FC",
    teamBLoc: "Bhutan",
    sourceA: null,
    sourceB: null,
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 5,
  },
  {
    id: "M6",
    round: "opening",
    roundLabel: "Opening Round · Match 6",
    bracket: "right",
    matchNumber: 6,
    dateLabel: "08 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-08T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Brotherhood FC",
    teamALoc: "Sikkim",
    teamB: "Belgharia AC",
    teamBLoc: "Kolkata",
    sourceA: null,
    sourceB: null,
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 6,
  },
  {
    id: "M7",
    round: "opening",
    roundLabel: "Opening Round · Match 7",
    bracket: "right",
    matchNumber: 7,
    dateLabel: "10 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-10T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Sikkim Police",
    teamALoc: null,
    teamB: "Halisahar Saraswati Club",
    teamBLoc: "Kolkata",
    sourceA: null,
    sourceB: null,
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 7,
  },
  {
    id: "M8",
    round: "opening",
    roundLabel: "Opening Round · Match 8",
    bracket: "right",
    matchNumber: 8,
    dateLabel: "12 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-12T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Friends Union Club",
    teamALoc: "Durgapur",
    teamB: "North East United FC",
    teamBLoc: "Guwahati",
    sourceA: null,
    sourceB: null,
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 8,
  },

  // QUARTER-FINALS
  {
    id: "QF1",
    round: "qf",
    roundLabel: "Quarter-Final 1",
    bracket: "left",
    matchNumber: 9,
    dateLabel: "13 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-13T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Winner Match 1",
    teamALoc: null,
    teamB: "Winner Match 2",
    teamBLoc: null,
    sourceA: "M1",
    sourceB: "M2",
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 9,
  },
  {
    id: "QF2",
    round: "qf",
    roundLabel: "Quarter-Final 2",
    bracket: "left",
    matchNumber: 10,
    dateLabel: "16 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-16T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Winner Match 3",
    teamALoc: null,
    teamB: "Winner Match 4",
    teamBLoc: null,
    sourceA: "M3",
    sourceB: "M4",
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 10,
  },
  {
    id: "QF3",
    round: "qf",
    roundLabel: "Quarter-Final 3",
    bracket: "right",
    matchNumber: 11,
    dateLabel: "15 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-15T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Winner Match 5",
    teamALoc: null,
    teamB: "Winner Match 6",
    teamBLoc: null,
    sourceA: "M5",
    sourceB: "M6",
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 11,
  },
  {
    id: "QF4",
    round: "qf",
    roundLabel: "Quarter-Final 4",
    bracket: "right",
    matchNumber: 12,
    dateLabel: "17 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-17T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Winner Match 7",
    teamALoc: null,
    teamB: "Winner Match 8",
    teamBLoc: null,
    sourceA: "M7",
    sourceB: "M8",
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 12,
  },

  // SEMI-FINALS
  {
    id: "SF1",
    round: "sf",
    roundLabel: "Semi-Final 1",
    bracket: "left",
    matchNumber: 13,
    dateLabel: "19 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-19T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Quarter-final 1 winner",
    teamALoc: null,
    teamB: "Quarter-final 2 winner",
    teamBLoc: null,
    sourceA: "QF1",
    sourceB: "QF2",
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 13,
  },
  {
    id: "SF2",
    round: "sf",
    roundLabel: "Semi-Final 2",
    bracket: "right",
    matchNumber: 14,
    dateLabel: "20 January 2027",
    timeLabel: "1:30 PM",
    matchDate: "2027-01-20T13:30:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Quarter-final 3 winner",
    teamALoc: null,
    teamB: "Quarter-final 4 winner",
    teamBLoc: null,
    sourceA: "QF3",
    sourceB: "QF4",
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 14,
  },

  // GRAND FINAL
  {
    id: "FINAL",
    round: "final",
    roundLabel: "Grand Final",
    bracket: "center",
    matchNumber: 15,
    dateLabel: "22 January 2027",
    timeLabel: "12:00 PM",
    matchDate: "2027-01-22T12:00:00+05:30",
    venue: "Jorethang Football Stadium",
    teamA: "Semi-final 1 winner",
    teamALoc: null,
    teamB: "Semi-final 2 winner",
    teamBLoc: null,
    sourceA: "SF1",
    sourceB: "SF2",
    status: "upcoming",
    scoreA: null,
    scoreB: null,
    winnerSlot: null,
    statusNote: null,
    sortOrder: 15,
  },
];

export const PARTICIPATING_TEAMS: ParticipatingTeam[] = [
  { name: "Red Panda FC", location: "Sikkim", bracket: "Left Bracket", openingMatchId: "M1", openingDate: "05 Jan 2027" },
  { name: "GTA XI", location: "Darjeeling / GTA", bracket: "Left Bracket", openingMatchId: "M1", openingDate: "05 Jan 2027" },
  { name: "Siniolchu FC", location: "Sikkim", bracket: "Left Bracket", openingMatchId: "M2", openingDate: "07 Jan 2027" },
  { name: "Kanwal FC", location: "Jammu & Kashmir", bracket: "Left Bracket", openingMatchId: "M2", openingDate: "07 Jan 2027" },
  { name: "Deepak Brother's", location: "Jharkhand", bracket: "Left Bracket", openingMatchId: "M3", openingDate: "09 Jan 2027" },
  { name: "Sudeva FC", location: "Delhi", bracket: "Left Bracket", openingMatchId: "M3", openingDate: "09 Jan 2027" },
  { name: "Meghalaya FC", location: "Meghalaya", bracket: "Left Bracket", openingMatchId: "M4", openingDate: "11 Jan 2027" },
  { name: "Kamtapur Warriors FC", location: "Assam", bracket: "Left Bracket", openingMatchId: "M4", openingDate: "11 Jan 2027" },
  { name: "Singling SC", location: "Sikkim", bracket: "Right Bracket", openingMatchId: "M5", openingDate: "06 Jan 2027" },
  { name: "Paro FC", location: "Bhutan", bracket: "Right Bracket", openingMatchId: "M5", openingDate: "06 Jan 2027" },
  { name: "Brotherhood FC", location: "Sikkim", bracket: "Right Bracket", openingMatchId: "M6", openingDate: "08 Jan 2027" },
  { name: "Belgharia AC", location: "Kolkata", bracket: "Right Bracket", openingMatchId: "M6", openingDate: "08 Jan 2027" },
  { name: "Sikkim Police", location: "Sikkim", bracket: "Right Bracket", openingMatchId: "M7", openingDate: "10 Jan 2027" },
  { name: "Halisahar Saraswati Club", location: "Kolkata", bracket: "Right Bracket", openingMatchId: "M7", openingDate: "10 Jan 2027" },
  { name: "Friends Union Club", location: "Durgapur", bracket: "Right Bracket", openingMatchId: "M8", openingDate: "12 Jan 2027" },
  { name: "North East United FC", location: "Guwahati", bracket: "Right Bracket", openingMatchId: "M8", openingDate: "12 Jan 2027" },
];

/**
 * Resolves knockout progression dynamically whenever official winners
 * are confirmed in earlier rounds. Unconfirmed slots preserve their
 * official placeholder label and never invent winners.
 */
export function resolveBracketMatches(
  rawMatches: FootballMatchData[]
): FootballMatchData[] {
  const byId = new Map<string, FootballMatchData>();
  const ordered = [...rawMatches].sort((a, b) => a.sortOrder - b.sortOrder);

  for (const m of ordered) {
    byId.set(m.id, { ...m });
  }

  // Resolve in round order: opening -> qf -> sf -> final
  for (const m of ordered) {
    const current = byId.get(m.id)!;

    let resolvedTeamA = current.teamA;
    let resolvedTeamALoc = current.teamALoc ?? null;
    if (current.sourceA) {
      const parentA = byId.get(current.sourceA);
      if (parentA && parentA.status === "completed" && parentA.winnerSlot) {
        resolvedTeamA =
          parentA.winnerSlot === "A"
            ? parentA.resolvedTeamA || parentA.teamA
            : parentA.resolvedTeamB || parentA.teamB;
        resolvedTeamALoc =
          parentA.winnerSlot === "A"
            ? parentA.resolvedTeamALoc ?? parentA.teamALoc ?? null
            : parentA.resolvedTeamBLoc ?? parentA.teamBLoc ?? null;
      }
    }

    let resolvedTeamB = current.teamB;
    let resolvedTeamBLoc = current.teamBLoc ?? null;
    if (current.sourceB) {
      const parentB = byId.get(current.sourceB);
      if (parentB && parentB.status === "completed" && parentB.winnerSlot) {
        resolvedTeamB =
          parentB.winnerSlot === "A"
            ? parentB.resolvedTeamA || parentB.teamA
            : parentB.resolvedTeamB || parentB.teamB;
        resolvedTeamBLoc =
          parentB.winnerSlot === "A"
            ? parentB.resolvedTeamALoc ?? parentB.teamALoc ?? null
            : parentB.resolvedTeamBLoc ?? parentB.teamBLoc ?? null;
      }
    }

    const winnerName =
      current.status === "completed" && current.winnerSlot
        ? current.winnerSlot === "A"
          ? resolvedTeamA
          : resolvedTeamB
        : null;

    current.resolvedTeamA = resolvedTeamA;
    current.resolvedTeamALoc = resolvedTeamALoc;
    current.resolvedTeamB = resolvedTeamB;
    current.resolvedTeamBLoc = resolvedTeamBLoc;
    current.winnerName = winnerName;
  }

  return ordered.map((m) => byId.get(m.id)!);
}
