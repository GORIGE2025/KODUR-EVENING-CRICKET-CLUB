import { Player, PlayerRole, BattingStyle, BowlingStyle, AvailabilityStatus, Match, MatchStatus } from "./types";

export const INITIAL_PLAYERS: Player[] = [
  {
    id: "p1",
    name: "Kishore Captain",
    role: PlayerRole.ALL_ROUNDER,
    battingStyle: BattingStyle.RIGHT_HAND,
    bowlingStyle: BowlingStyle.RIGHT_ARM_FAST,
    matchesPlayed: 24,
    runsScored: 520,
    wicketsTaken: 18,
    highestScore: 72,
    availability: AvailabilityStatus.AVAILABLE,
    contactNumber: "+91 98765 43210"
  },
  {
    id: "p2",
    name: "Basha Vice-Captain",
    role: PlayerRole.ALL_ROUNDER,
    battingStyle: BattingStyle.LEFT_HAND,
    bowlingStyle: BowlingStyle.RIGHT_ARM_SPIN,
    matchesPlayed: 22,
    runsScored: 410,
    wicketsTaken: 15,
    highestScore: 54,
    availability: AvailabilityStatus.AVAILABLE,
    contactNumber: "+91 98765 43211"
  },
  {
    id: "p3",
    name: "Srinadh Sir",
    role: PlayerRole.WICKETKEEPER,
    battingStyle: BattingStyle.RIGHT_HAND,
    bowlingStyle: BowlingStyle.NONE,
    matchesPlayed: 20,
    runsScored: 310,
    wicketsTaken: 0,
    highestScore: 48,
    availability: AvailabilityStatus.AVAILABLE,
    contactNumber: "+91 98765 43212"
  },
  {
    id: "p4",
    name: "Nagendra B",
    role: PlayerRole.BOWLER,
    battingStyle: BattingStyle.RIGHT_HAND,
    bowlingStyle: BowlingStyle.RIGHT_ARM_FAST,
    matchesPlayed: 18,
    runsScored: 95,
    wicketsTaken: 26,
    highestScore: 21,
    availability: AvailabilityStatus.AVAILABLE,
    contactNumber: "+91 98765 43213"
  },
  {
    id: "p5",
    name: "Siva Amazon",
    role: PlayerRole.BATSMAN,
    battingStyle: BattingStyle.RIGHT_HAND,
    bowlingStyle: BowlingStyle.NONE,
    matchesPlayed: 15,
    runsScored: 380,
    wicketsTaken: 0,
    highestScore: 88,
    availability: AvailabilityStatus.TENTATIVE,
    contactNumber: "+91 98765 43214"
  },
  {
    id: "p6",
    name: "Sunny Kumar",
    role: PlayerRole.BOWLER,
    battingStyle: BattingStyle.RIGHT_HAND,
    bowlingStyle: BowlingStyle.RIGHT_ARM_FAST,
    matchesPlayed: 19,
    runsScored: 110,
    wicketsTaken: 21,
    highestScore: 32,
    availability: AvailabilityStatus.AVAILABLE,
    contactNumber: "+91 98765 43215"
  },
  {
    id: "p7",
    name: "Vijay Raju",
    role: PlayerRole.BATSMAN,
    battingStyle: BattingStyle.RIGHT_HAND,
    bowlingStyle: BowlingStyle.NONE,
    matchesPlayed: 14,
    runsScored: 290,
    wicketsTaken: 1,
    highestScore: 61,
    availability: AvailabilityStatus.AVAILABLE,
    contactNumber: "+91 98765 43216"
  },
  {
    id: "p8",
    name: "Asif Khan",
    role: PlayerRole.BOWLER,
    battingStyle: BattingStyle.RIGHT_HAND,
    bowlingStyle: BowlingStyle.LEFT_ARM_SPIN,
    matchesPlayed: 25,
    runsScored: 140,
    wicketsTaken: 31,
    highestScore: 28,
    availability: AvailabilityStatus.AVAILABLE,
    contactNumber: "+91 98765 43217"
  },
  {
    id: "p9",
    name: "Teja Reddy",
    role: PlayerRole.BOWLER,
    battingStyle: BattingStyle.LEFT_HAND,
    bowlingStyle: BowlingStyle.LEFT_ARM_FAST,
    matchesPlayed: 12,
    runsScored: 82,
    wicketsTaken: 14,
    highestScore: 19,
    availability: AvailabilityStatus.UNAVAILABLE,
    contactNumber: "+91 98765 43218"
  },
  {
    id: "p10",
    name: "Pawan Kalyan",
    role: PlayerRole.BATSMAN,
    battingStyle: BattingStyle.RIGHT_HAND,
    bowlingStyle: BowlingStyle.NONE,
    matchesPlayed: 21,
    runsScored: 460,
    wicketsTaken: 0,
    highestScore: 92,
    availability: AvailabilityStatus.AVAILABLE,
    contactNumber: "+91 98765 43219"
  },
  {
    id: "p11",
    name: "Naveen Prasad",
    role: PlayerRole.BATSMAN,
    battingStyle: BattingStyle.RIGHT_HAND,
    bowlingStyle: BowlingStyle.NONE,
    matchesPlayed: 10,
    runsScored: 180,
    wicketsTaken: 0,
    highestScore: 45,
    availability: AvailabilityStatus.AVAILABLE,
    contactNumber: "+91 98765 43220"
  },
  {
    id: "p12",
    name: "Balaji V",
    role: PlayerRole.ALL_ROUNDER,
    battingStyle: BattingStyle.RIGHT_HAND,
    bowlingStyle: BowlingStyle.RIGHT_ARM_FAST,
    matchesPlayed: 16,
    runsScored: 240,
    wicketsTaken: 11,
    highestScore: 41,
    availability: AvailabilityStatus.AVAILABLE,
    contactNumber: "+91 98765 43221"
  },
  {
    id: "p13",
    name: "Krishna Mohan",
    role: PlayerRole.ALL_ROUNDER,
    battingStyle: BattingStyle.RIGHT_HAND,
    bowlingStyle: BowlingStyle.RIGHT_ARM_SPIN,
    matchesPlayed: 15,
    runsScored: 205,
    wicketsTaken: 9,
    highestScore: 38,
    availability: AvailabilityStatus.UNDECIDED,
    contactNumber: "+91 98765 43222"
  },
  {
    id: "p14",
    name: "Suresh Reddy",
    role: PlayerRole.BATSMAN,
    battingStyle: BattingStyle.RIGHT_HAND,
    bowlingStyle: BowlingStyle.NONE,
    matchesPlayed: 8,
    runsScored: 130,
    wicketsTaken: 0,
    highestScore: 39,
    availability: AvailabilityStatus.AVAILABLE,
    contactNumber: "+91 98765 43223"
  },
  {
    id: "p15",
    name: "Abbas Syed",
    role: PlayerRole.BOWLER,
    battingStyle: BattingStyle.RIGHT_HAND,
    bowlingStyle: BowlingStyle.RIGHT_ARM_FAST,
    matchesPlayed: 17,
    runsScored: 75,
    wicketsTaken: 22,
    highestScore: 18,
    availability: AvailabilityStatus.AVAILABLE,
    contactNumber: "+91 98765 43224"
  }
];

export const INITIAL_MATCHES: Match[] = [
  {
    id: "m1",
    title: "KECC Weekly Derby",
    opponent: "Chitvel Chargers XI",
    date: "2026-07-20",
    time: "17:30",
    venue: "MPPS Ground, Koduru",
    overs: 12,
    status: MatchStatus.SCHEDULED
  },
  {
    id: "m2",
    title: "Saturday Evening Classic",
    opponent: "Railway Colony Royals",
    date: "2026-07-25",
    time: "17:00",
    venue: "Railway Ground, Rajampet",
    overs: 10,
    status: MatchStatus.SCHEDULED
  },
  {
    id: "m3",
    title: "Friendly Night Bash",
    opponent: "Chitvel Turf Titans",
    date: "2026-07-15",
    time: "19:00",
    venue: "Chitvel Turf Arena",
    overs: 8,
    status: MatchStatus.COMPLETED,
    result: "Koduru Evening Club won by 14 runs",
    scorecardId: "sc_demo"
  }
];

// Helper to construct a demo scorecard
export const DEMO_SCORECARD = {
  id: "sc_demo",
  matchId: "m3",
  title: "Friendly Night Bash vs Chitvel Turf Titans",
  venue: "Chitvel Turf Arena",
  date: "2026-07-15",
  overs: 8,
  battingFirst: "Koduru Evening Club",
  bowlingFirst: "Chitvel Turf Titans",
  result: "Koduru Evening Club won by 14 runs",
  inningsCount: 2,
  inn1: {
    battingTeam: "Koduru Evening Club",
    bowlingTeam: "Chitvel Turf Titans",
    score: 84,
    wkts: 3,
    oversDone: 8,
    ballInOver: 0,
    complete: true,
    extras: { wd: 4, nb: 1, b: 2, lb: 1 },
    battingOrder: [
      { name: "Kishore Captain", runs: 32, balls: 18, fours: 3, sixes: 2, out: true, dismissal: "caught boundary off Prasad", batted: true },
      { name: "Basha Vice-Captain", runs: 18, balls: 12, fours: 2, sixes: 0, out: true, dismissal: "bowled by Prasad", batted: true },
      { name: "Siva Amazon", runs: 24, balls: 15, fours: 1, sixes: 2, out: false, dismissal: "", batted: true },
      { name: "Pawan Kalyan", runs: 2, balls: 3, fours: 0, sixes: 0, out: true, dismissal: "run out by Suresh", batted: true },
      { name: "Srinadh Sir", runs: 0, balls: 0, fours: 0, sixes: 0, out: false, dismissal: "", batted: false }
    ],
    bowlers: {
      "Prasad L": { name: "Prasad L", overs: 2, balls: 12, runs: 16, wkts: 2, maidens: 0 },
      "Ravi S": { name: "Ravi S", overs: 2, balls: 12, runs: 24, wkts: 0, maidens: 0 },
      "Suresh K": { name: "Suresh K", overs: 2, balls: 12, runs: 18, wkts: 0, maidens: 0 },
      "Anil M": { name: "Anil M", overs: 2, balls: 12, runs: 20, wkts: 0, maidens: 0 }
    },
    overHistory: [
      { overNum: 1, runs: 12, wkt: false },
      { overNum: 2, runs: 8, wkt: false },
      { overNum: 3, runs: 14, wkt: true },
      { overNum: 4, runs: 10, wkt: false },
      { overNum: 5, runs: 6, wkt: true },
      { overNum: 6, runs: 15, wkt: false },
      { overNum: 7, runs: 7, wkt: true },
      { overNum: 8, runs: 12, wkt: false }
    ],
    thisOverBalls: [],
    fow: [
      { score: 38, wickets: 1, over: "3.2", batter: "Basha Vice-Captain" },
      { score: 54, wickets: 2, over: "4.5", batter: "Kishore Captain" },
      { score: 72, wickets: 3, over: "6.4", batter: "Pawan Kalyan" }
    ],
    commentary: [
      { over: "8.0", text: "End of innings. Koduru Evening Club set a solid target of 85 runs.", tagClass: "" },
      { over: "7.4", text: "SIX! Siva Amazon hammers it clean over deep mid-wicket!", tagClass: "six" },
      { over: "6.4", text: "OUT! Pawan Kalyan run out by a direct hit from Suresh.", tagClass: "wkt" }
    ]
  },
  inn2: {
    battingTeam: "Chitvel Turf Titans",
    bowlingTeam: "Koduru Evening Club",
    score: 70,
    wkts: 5,
    oversDone: 8,
    ballInOver: 0,
    complete: true,
    extras: { wd: 6, nb: 2, b: 0, lb: 1 },
    battingOrder: [
      { name: "Prasad L", runs: 15, balls: 11, fours: 1, sixes: 1, out: true, dismissal: "bowled by Sunny Kumar", batted: true },
      { name: "Ravi S", runs: 22, balls: 16, fours: 2, sixes: 1, out: true, dismissal: "caught by Kishore off Asif", batted: true },
      { name: "Suresh K", runs: 14, balls: 12, fours: 1, sixes: 0, out: true, dismissal: "LBW to Nagendra B", batted: true },
      { name: "Anil M", runs: 8, balls: 6, fours: 0, sixes: 0, out: true, dismissal: "caught behind by Srinadh", batted: true },
      { name: "Vamsi T", runs: 2, balls: 3, fours: 0, sixes: 0, out: false, dismissal: "", batted: true }
    ],
    bowlers: {
      "Nagendra B": { name: "Nagendra B", overs: 2, balls: 12, runs: 14, wkts: 1, maidens: 0 },
      "Sunny Kumar": { name: "Sunny Kumar", overs: 2, balls: 12, runs: 18, wkts: 1, maidens: 0 },
      "Asif Khan": { name: "Asif Khan", overs: 2, balls: 12, runs: 16, wkts: 2, maidens: 0 },
      "Kishore Captain": { name: "Kishore Captain", overs: 2, balls: 12, runs: 15, wkts: 0, maidens: 0 }
    },
    overHistory: [
      { overNum: 1, runs: 8, wkt: false },
      { overNum: 2, runs: 12, wkt: true },
      { overNum: 3, runs: 6, wkt: false },
      { overNum: 4, runs: 11, wkt: true },
      { overNum: 5, runs: 14, wkt: false },
      { overNum: 6, runs: 5, wkt: true },
      { overNum: 7, runs: 9, wkt: true },
      { overNum: 8, runs: 5, wkt: false }
    ],
    thisOverBalls: [],
    fow: [
      { score: 18, wickets: 1, over: "1.5", batter: "Prasad L" },
      { score: 32, wickets: 2, over: "3.4", batter: "Ravi S" },
      { score: 51, wickets: 3, over: "5.2", batter: "Suresh K" },
      { score: 64, wickets: 4, over: "6.3", batter: "Anil M" }
    ],
    commentary: [
      { over: "8.0", text: "Match completed. Koduru Evening Club wins by 14 runs after a disciplined bowling performance.", tagClass: "" },
      { over: "7.1", text: "Great yorker by Kishore, just a single.", tagClass: "" },
      { over: "6.3", text: "OUT! Caught behind! Srinadh Sir takes a sharp edge to dismiss Anil M.", tagClass: "wkt" }
    ]
  }
};
